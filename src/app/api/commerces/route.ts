import { NextResponse, type NextRequest } from "next/server";
import { realProviderEnabled } from "@/lib/config";
import { COUNTRY_NAMES } from "@/lib/demo-data";
import { searchBusinesses } from "@/lib/providers";
import { googleOn } from "@/lib/providers/google-phones";
import { activityLabelsFor } from "@/lib/providers/sirene";
import { allow, clientIp, ipMark, TOO_MANY } from "@/lib/rate-limit";
import { getRepo, sandbox } from "@/lib/session";
import type { DataSource } from "@/lib/types";

export const maxDuration = 120;

const RADII = [2, 5, 10, 20, 50];
/** Commerces de l'index renvoyés par page (pays entier). */
const INDEX_PAGE = 1000;

export async function GET(request: NextRequest) {
  const { session, repo } = await getRepo().catch(() => ({ session: null, repo: null }));
  if (!session || !repo) return NextResponse.json({ error: "Session expirée, reconnectez-vous." }, { status: 401 });

  // Chaque recherche interroge plusieurs services extérieurs : plafond par compte, plus large par adresse.
  const [byAccount, byIp] = await Promise.all([allow(session.demo ? "rechercheDemo" : "recherche", session.ownerId), allow("rechercheIp", ipMark(clientIp(request.headers)))]);
  if (!byAccount || !byIp) return NextResponse.json({ error: TOO_MANY }, { status: 429, headers: { "Retry-After": "600" } });

  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim().slice(0, 60);
  const pays = (sp.get("pays") ?? "").trim().slice(0, 40);
  const radius = RADII.includes(Number(sp.get("rayon"))) ? Number(sp.get("rayon")) : 5;
  const trade = (sp.get("metier") ?? "").trim().slice(0, 40);
  const lot = Math.min(400, Math.max(1, Math.floor(Number(sp.get("lot")) || 1)));
  // Données réelles par défaut : Google Places si une clé est configurée, sinon OpenStreetMap.
  // Les commerces fictifs de démonstration ne sont proposés que dans un espace de démonstration.
  let source: DataSource = sp.get("source") === "demo" && sandbox(session) ? "demo" : sp.get("source") === "google" ? "google" : "osm";
  // Google Places (payant) : jamais en démonstration ni en test, et seulement s'il est activé par un administrateur.
  if (source === "google" && (sandbox(session) || !realProviderEnabled() || !(await googleOn()))) source = "osm";

  if (!q && !pays) return NextResponse.json({ error: "Indiquez un pays ou une ville." }, { status: 400 });
  try {
    const result = await searchBusinesses(source, q, pays, radius, trade, sp.get("rapide") !== "1", lot, source === "google" ? session.ownerId : null);
    if (!result) {
      const hint =
        source !== "google"
          ? q
            ? `Ville introuvable${pays ? ` (${pays})` : ""}. Vérifiez l'orthographe ou le pays.`
            : `Pays non couvert. Pays disponibles : ${COUNTRY_NAMES.join(", ")}.`
          : "Aucun commerce trouvé pour ce lieu.";
      return NextResponse.json({ error: hint }, { status: 404 });
    }
    // Commerces réels repérés : ajoutés à l'index du compte, sans doublon (rien n'est ajouté au CRM).
    const real = result.results.filter((b) => !b.fictitious && b.source !== "demo");
    let indexed: { added: number; total: number } | null = null;
    if (real.length) indexed = await repo.upsertDiscoveries(real, result.scope === "ville" ? result.center.label : pays || "France").catch(() => null);

    // France entière : on parcourt l'index (tous les lots déjà lus), le plus récent d'abord.
    const activities = activityLabelsFor(trade);
    if (result.scope === "pays" && result.coverage && activities) {
      const page = await repo.listDiscoveries({ country: "fr", activities, offset: 0, limit: INDEX_PAGE }).catch(() => null);
      if (page) {
        const seen = new Set(page.items.map((b) => b.externalId));
        const fresh = real.filter((b) => !seen.has(b.externalId));
        return NextResponse.json({ ...result, results: [...fresh, ...page.items], indexTotal: Math.max(page.total, fresh.length), indexLoaded: page.items.length, addedThisLot: indexed?.added ?? 0 });
      }
    }
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Recherche impossible" }, { status: 502 });
  }
}
