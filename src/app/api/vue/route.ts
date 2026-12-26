import { NextResponse, type NextRequest } from "next/server";
import { allow, clientIp, ipMark } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";
import { countSiteView } from "@/lib/site-public";

/**
 * Compte l'ouverture d'une démo ou d'un site. Appelé par la page une fois affichée dans un vrai navigateur :
 * les aperçus de lien des messageries et les robots sans JavaScript ne comptent pas. Aucun cookie, aucun identifiant ;
 * une même connexion ne compte qu'une fois par demi-heure, et les visites d'une personne connectée à l'outil sont ignorées.
 */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return new NextResponse(null, { status: 403 });
  const body = (await request.json().catch(() => null)) as { slug?: unknown } | null;
  const slug = typeof body?.slug === "string" && /^[a-z0-9-]{3,80}$/.test(body.slug) ? body.slug : "";
  if (!slug) return new NextResponse(null, { status: 400 });
  // L'utilisateur de l'outil qui relit sa propre démo n'est pas un prospect.
  const session = await getSession().catch(() => null);
  if (session && !session.demo) return new NextResponse(null, { status: 204 });
  if (!(await allow("vue", ipMark(`${clientIp(request.headers)}|${slug}`)))) return new NextResponse(null, { status: 204 });
  await countSiteView(slug);
  return new NextResponse(null, { status: 204 });
}
