import { NextResponse, type NextRequest } from "next/server";
import { config, supabaseEnabled } from "@/lib/config";
import { supabaseServer } from "@/lib/supabase/server";

/** Départ vers Google : inscription et connexion passent par le même bouton. */
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const back = (why: string) => NextResponse.redirect(new URL(`/connexion?erreur=${why}`, origin));
  if (!supabaseEnabled()) return back("google");
  // Si Google n'est pas activé côté Supabase, on le dit clairement plutôt que d'afficher une page d'erreur brute.
  try {
    const res = await fetch(`${config.supabaseUrl}/auth/v1/settings`, { headers: { apikey: config.supabaseKey }, next: { revalidate: 60 } });
    const settings = (await res.json()) as { external?: Record<string, boolean> };
    if (!settings.external?.google) return back("google");
  } catch {
    return back("google");
  }
  const db = await supabaseServer();
  const { data, error } = await db.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: returnUrl(origin), queryParams: { prompt: "select_account" } },
  });
  if (error || !data.url) return back("google");
  return NextResponse.redirect(data.url);
}

/**
 * Adresse de retour après Google. Si AUTH_RELAY_URL désigne une adresse déjà déclarée auprès du service
 * d'authentification et que la connexion part d'une autre adresse, le retour passe par le relais de celle-là.
 */
function returnUrl(origin: string) {
  const relay = (process.env.AUTH_RELAY_URL ?? "").replace(/\/+$/, "");
  return relay && relay !== origin ? `${relay}/auth/relais` : `${origin}/auth/callback`;
}
