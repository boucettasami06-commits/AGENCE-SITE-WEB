import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseEnabled } from "@/lib/config";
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
  const next = /^\/app\/[a-z0-9/_?=&-]*$/i.test(wanted) ? wanted : "/app/explorer";
  const db = await supabaseServer();

  const code = url.searchParams.get("code");
  if (code) {
    const { error } = await db.auth.exchangeCodeForSession(code);
    return error ? fail("lien") : NextResponse.redirect(new URL(next, url.origin));
  }
  const token = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  if (token && type) {
    const { error } = await db.auth.verifyOtp({ token_hash: token, type });
    return error ? fail("lien") : NextResponse.redirect(new URL(next, url.origin));
  }
  return fail(url.searchParams.get("error") ? "refus" : "lien");
}
