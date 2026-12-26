import "server-only";
import type { supabaseServer } from "./supabase/server";

type Db = Awaited<ReturnType<typeof supabaseServer>>;

/** Page où l'on choisit un nouveau mot de passe après le lien reçu par e-mail. */
export const NEW_PASSWORD_PATH = "/connexion/nouveau-mot-de-passe";
/** Témoin court : destination à ouvrir au retour d'un lien reçu par e-mail (le lien lui-même ne la transporte pas). */
export const AFTER_LINK_COOKIE = "ws-apres-lien";

/** Durée pendant laquelle un lien de récupération autorise à changer le mot de passe sans donner l'ancien. */
const RECOVERY_MINUTES = 30;

/**
 * La session vient d'être ouverte par un lien « mot de passe oublié » : information signée par le service
 * d'authentification (méthodes d'authentification de la session), pas un témoin que le navigateur pourrait fabriquer.
 */
export async function recentRecovery(db: Db): Promise<boolean> {
  const { data } = await db.auth.getClaims();
  const amr = (data?.claims as { amr?: unknown } | undefined)?.amr;
  if (!Array.isArray(amr)) return false;
  const limit = Date.now() / 1000 - RECOVERY_MINUTES * 60;
  return amr.some((m) => typeof m === "object" && m !== null && (m as { method?: string }).method === "recovery" && Number((m as { timestamp?: number }).timestamp) > limit);
}

/** Le compte a un mot de passe (inscription par e-mail) : un compte ouvert seulement avec Google n'en a pas. */
export function hasPassword(user: { app_metadata?: { providers?: unknown; provider?: unknown } } | null): boolean {
  const list = user?.app_metadata?.providers;
  return Array.isArray(list) ? list.includes("email") : user?.app_metadata?.provider === "email";
}

/** Règles du mot de passe, identiques partout. Renvoie le message d'erreur, ou null. */
export function passwordProblem(password: string, again?: string): string | null {
  if (password.length < 8) return "Choisissez un mot de passe d'au moins 8 caractères.";
  if (password.length > 200) return "Ce mot de passe est trop long.";
  if (again !== undefined && password !== again) return "Les deux mots de passe ne sont pas identiques.";
  return null;
}
