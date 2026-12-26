import { NextResponse, type NextRequest } from "next/server";
import { checkProspectSite, refreshPublicData, requalifyProspects, verifySites } from "@/app/actions";

export const maxDuration = 60;

const ID = /^[0-9a-zA-Z_-]{1,64}$/;

/**
 * Vérifications de fond lancées par le navigateur (recherche des sites, données ouvertes, communes).
 * Elles passent par cette route et non par des actions serveur : le navigateur exécute les actions serveur
 * une à une, et une vérification lente retardait alors les vraies modifications (changement de statut,
 * appel enregistré), perdues si l'on quittait la page entre-temps.
 */
export async function POST(request: NextRequest) {
  // Même origine uniquement : ces appels utilisent la session et des quotas de services externes.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return NextResponse.json({ error: "Origine refusée." }, { status: 403 });
  const body = (await request.json().catch(() => null)) as { op?: string; id?: string; ids?: string[]; force?: boolean } | null;
  const id = typeof body?.id === "string" && ID.test(body.id) ? body.id : null;
  const ids = Array.isArray(body?.ids) ? body.ids.filter((x): x is string => typeof x === "string" && ID.test(x)).slice(0, 10) : [];
  try {
    switch (body?.op) {
      case "site":
        if (!id) break;
        return NextResponse.json(await checkProspectSite(id, body.force === true));
      case "donnees":
        if (!id) break;
        return NextResponse.json(await refreshPublicData(id));
      case "sites":
        return NextResponse.json(await verifySites(ids));
      case "communes":
        return NextResponse.json(await requalifyProspects());
    }
  } catch (e) {
    // Une redirection (session expirée) ou une erreur : le navigateur réessaiera plus tard.
    if (e && typeof e === "object" && "digest" in e && String((e as { digest?: string }).digest).startsWith("NEXT_REDIRECT")) {
      return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    }
    return NextResponse.json({ error: "Indisponible." }, { status: 503 });
  }
  return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
}
