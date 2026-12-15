import { NextResponse, type NextRequest } from "next/server";
import { realProviderEnabled } from "@/lib/config";
import { COUNTRY_NAMES } from "@/lib/demo-data";
import { searchBusinesses } from "@/lib/providers";
import { getSession } from "@/lib/session";
import type { DataSource } from "@/lib/types";

export const maxDuration = 120;

const RADII = [2, 5, 10, 20, 50];

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Session expirée, reconnectez-vous." }, { status: 401 });

  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim().slice(0, 60);
  const pays = (sp.get("pays") ?? "").trim().slice(0, 40);
  const radius = RADII.includes(Number(sp.get("rayon"))) ? Number(sp.get("rayon")) : 5;
  const trade = (sp.get("metier") ?? "").trim().slice(0, 40);
  // Données réelles par défaut : Google Places si une clé est configurée, sinon OpenStreetMap.
  let source: DataSource = sp.get("source") === "demo" ? "demo" : sp.get("source") === "google" ? "google" : "osm";
  if (source === "google" && ((session.demo && session.backend === "supabase") || !realProviderEnabled())) source = "osm";

  if (!q && !pays) return NextResponse.json({ error: "Indiquez un pays ou une ville." }, { status: 400 });
  try {
    const result = await searchBusinesses(source, q, pays, radius, trade, sp.get("rapide") !== "1");
    if (!result) {
      const hint =
        source !== "google"
          ? q
            ? `Ville introuvable${pays ? ` (${pays})` : ""}. Vérifiez l'orthographe ou le pays.`
            : `Pays non couvert. Pays disponibles : ${COUNTRY_NAMES.join(", ")}.`
          : "Aucun commerce trouvé pour ce lieu.";
      return NextResponse.json({ error: hint }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Recherche impossible" }, { status: 502 });
  }
}
