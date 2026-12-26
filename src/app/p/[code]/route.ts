import { NextResponse, type NextRequest } from "next/server";
import { allow, clientIp, ipMark } from "@/lib/rate-limit";
import { referralClick, referralPublic } from "@/lib/referral/server";
import { REFERRAL_COOKIE, REFERRAL_COOKIE_DAYS, validCode } from "@/lib/referral/view";

/**
 * Lien de parrainage : /p/<code>. On vérifie que le lien existe, on le note dans le navigateur (témoin de 30 jours,
 * lu une seule fois à la création du compte), puis on montre le cadeau de bienvenue. Un lien inconnu, ou un
 * programme fermé, mène simplement à la page de démarrage : aucune récompense n'est promise.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/p/[code]">) {
  const code = (await ctx.params).code.toUpperCase();
  const to = (path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin));
  if (!validCode(code)) return to("/demarrer");
  const info = await referralPublic(code);
  if (!info?.valid || !info.enabled) return to("/demarrer");
  const res = to("/invitation");
  res.cookies.set(REFERRAL_COOKIE, code, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/", maxAge: REFERRAL_COOKIE_DAYS * 86400 });
  if (await allow("parrainage", ipMark(clientIp(request.headers)))) await referralClick(code).catch(() => {});
  return res;
}
