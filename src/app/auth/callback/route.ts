import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { AFTER_LINK_COOKIE, NEW_PASSWORD_PATH } from "@/lib/account";
import { supabaseEnabled } from "@/lib/config";
import { claimReferral } from "@/lib/referral/server";
import { supabaseServer } from "@/lib/supabase/server";

/**
 * Retour d'un lien d'authentification : confirmation d'adresse e-mail (lien reçu par e-mail)
 * ou retour de Google. On ouvre la session, puis on envoie la personne dans l'outil.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const fail = (why: string) => NextResponse.redirect(new URL(`/connexion?erreur=${why}`, url.origin));
  if (!supabaseEnabled()) return fail("lien");
  // Destination : uniquement une page de l'outil, jamais une adresse extérieure.
  const wanted = url.searchParams.get("next") ?? "";
  let next = /^\/app\/[a-z0-9/_?=&-]*$/i.test(wanted) ? wanted : "/app";
  // Lien « mot de passe oublié » : la destination a été notée dans un témoin au moment de la demande.
  const noted = request.cookies.get(AFTER_LINK_COOKIE)?.value;
  if (!wanted && noted === NEW_PASSWORD_PATH) next = NEW_PASSWORD_PATH;
  const done = (to: string) => {
    const res = NextResponse.redirect(new URL(to, url.origin));
    if (noted) res.cookies.delete(AFTER_LINK_COOKIE);
    return res;
  };
  const db = await supabaseServer();

  const code = url.searchParams.get("code");
  if (code) {
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (error) return fail("lien");
    // Nouveau compte arrivé par un lien de parrainage (Google) : rattachement décidé par la base.
    await claimReferral(db);
    return done(next);
  }
  const token = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  if (token && type) {
    const { error } = await db.auth.verifyOtp({ token_hash: token, type });
    if (error) return fail("lien");
    if (type !== "recovery") await claimReferral(db);
    return done(next);
  }
  // Refus de la personne (« access_denied ») ou échec côté fournisseur (réglage à revoir) : deux messages différents.
  const error = url.searchParams.get("error");
  if (error) console.warn(`[auth] retour en erreur : ${error} — ${(url.searchParams.get("error_description") ?? "").slice(0, 200)}`);
  return fail(error === "access_denied" ? "refus" : error ? "fournisseur" : "lien");
}
