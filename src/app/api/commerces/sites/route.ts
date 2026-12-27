import { NextResponse, type NextRequest } from "next/server";
import { lookupSites, parseLookupInput } from "@/lib/providers/site-lookup";
import { allow, TOO_MANY } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";
import type { LookupInput } from "@/lib/site-lookup";

export const maxDuration = 60;

/** Commerces vérifiés par appel : la recherche interroge plusieurs dizaines d'adresses par commerce. */
const PER_CALL = 6;

/**
 * Explorateur : cherche le site des commerces affichés « sans site » (ou dont l'adresse enregistrée ne répond plus),
 * pour ne pas présenter comme « sans site » un commerce qui en a un. Aucun crédit ni jeton n'est consommé.
 */
export async function POST(request: NextRequest) {
  const session = await getSession().catch(() => null);
  if (!session) return NextResponse.json({ error: "Session expirée, reconnectez-vous." }, { status: 401 });
  // Espace de démonstration anonyme : commerces fictifs, rien à vérifier.
  if (session.demo) return NextResponse.json({ results: {} });
  if (!(await allow("sites", session.ownerId))) return NextResponse.json({ error: TOO_MANY }, { status: 429, headers: { "Retry-After": "600" } });
  const body = (await request.json().catch(() => null)) as { items?: unknown[] } | null;
  const items = (Array.isArray(body?.items) ? body.items : []).slice(0, PER_CALL).map(parseLookupInput).filter((b): b is LookupInput => Boolean(b));
  if (!items.length) return NextResponse.json({ results: {} });
  return NextResponse.json({ results: await lookupSites(items) });
}
