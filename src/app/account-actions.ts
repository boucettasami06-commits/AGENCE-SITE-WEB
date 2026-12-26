"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { AFTER_LINK_COOKIE, hasPassword, NEW_PASSWORD_PATH, passwordProblem, recentRecovery } from "@/lib/account";
import { supabaseEnabled } from "@/lib/config";
import { allow, clientIp, ipMark } from "@/lib/rate-limit";
import { appUrl } from "@/lib/site-url";
import { supabasePublic, supabaseServer } from "@/lib/supabase/server";

export interface AccountState {
  error?: string;
  info?: string;
}

/** Adresse de retour du lien reçu par e-mail : la même que pour Google (adresse déclarée auprès du service d'authentification). */
async function linkReturnUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const origin = host ? `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}` : appUrl();
  const relay = (process.env.AUTH_RELAY_URL ?? "").replace(/\/+$/, "");
  return relay && relay !== origin ? `${relay}/auth/relais` : `${origin}/auth/callback`;
}

/**
 * « Mot de passe oublié » : envoie le lien de récupération. La réponse est la même que l'adresse ait un compte ou non,
 * pour ne pas révéler qui est inscrit.
 */
export async function requestPasswordReset(_: AccountState, form: FormData): Promise<AccountState> {
  if (!supabaseEnabled()) return { error: "Les comptes ne sont pas activés sur ce serveur." };
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Indiquez une adresse e-mail valide." };
  if (!(await allow("motDePasse", ipMark(clientIp(await headers()))))) return { error: "Trop de demandes : patientez une heure avant de réessayer." };
  const db = await supabaseServer();
  const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: await linkReturnUrl() });
  if (error) {
    const m = error.message;
    console.warn(`[mot de passe oublié] ${error.status ?? ""} ${m.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[adresse]")}`);
    if (/rate limit|too many|seconds/i.test(m)) return { error: "Trop de demandes : patientez quelques minutes avant de réessayer." };
    if (/is invalid/i.test(m)) return { error: "Cette adresse e-mail n'est pas acceptée." };
    // Tant qu'aucun service d'envoi n'est relié à l'authentification, seules les adresses de l'équipe du projet reçoivent un e-mail.
    return { error: "L'e-mail n'a pas pu être envoyé pour le moment. Réessayez plus tard, ou connectez-vous avec Google si votre compte y est relié." };
  }
  // Au retour du lien, on ouvre la page du nouveau mot de passe.
  (await cookies()).set(AFTER_LINK_COOKIE, NEW_PASSWORD_PATH, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 3600 });
  return { info: "Si un compte existe avec cette adresse, un e-mail vient de partir. Ouvrez-le sur cet appareil et suivez le lien pour choisir un nouveau mot de passe (valable une heure)." };
}

/**
 * Nouveau mot de passe. Après un lien de récupération récent, l'ancien n'est pas demandé ; sinon il est vérifié.
 * Un compte ouvert uniquement avec Google n'a pas de mot de passe à changer.
 */
export async function changePassword(_: AccountState, form: FormData): Promise<AccountState> {
  if (!supabaseEnabled()) return { error: "Les comptes ne sont pas activés sur ce serveur." };
  const db = await supabaseServer();
  const { data } = await db.auth.getUser();
  const user = data.user;
  if (!user || user.is_anonymous || !user.email) return { error: "Connectez-vous pour changer votre mot de passe." };
  if (user.app_metadata?.demo === true) return { error: "Le mot de passe d'un espace de démonstration ne se change pas." };
  const next = String(form.get("password") ?? "");
  const problem = passwordProblem(next, String(form.get("again") ?? ""));
  if (problem) return { error: problem };
  const recovered = await recentRecovery(db);
  if (!recovered) {
    if (!hasPassword(user)) return { error: "Vous vous connectez avec Google : ce compte n'a pas de mot de passe." };
    const current = String(form.get("current") ?? "");
    if (!current) return { error: "Indiquez votre mot de passe actuel." };
    // Vérification sur un client à part : la session en cours n'est pas touchée.
    const check = await supabasePublic().auth.signInWithPassword({ email: user.email, password: current });
    if (check.error) return { error: /rate limit|too many/i.test(check.error.message) ? "Trop de tentatives : réessayez dans quelques minutes." : "Le mot de passe actuel n'est pas le bon." };
    if (current === next) return { error: "Le nouveau mot de passe est identique à l'ancien." };
  }
  const { error } = await db.auth.updateUser({ password: next });
  if (error) {
    const m = error.message;
    if (/different from the old|same/i.test(m)) return { error: "Le nouveau mot de passe est identique à l'ancien." };
    if (/weak|pwned|leaked|at least/i.test(m)) return { error: "Ce mot de passe est trop simple ou déjà compromis : choisissez-en un autre." };
    if (/reauth|nonce/i.test(m)) return { error: "Pour votre sécurité, repassez par « Mot de passe oublié » depuis la page de connexion." };
    console.warn(`[changement de mot de passe] ${m}`);
    return { error: "Le mot de passe n'a pas pu être changé. Réessayez dans un instant." };
  }
  // Les autres appareils sont déconnectés : l'ancien mot de passe ne donne plus accès nulle part.
  await db.auth.signOut({ scope: "others" }).catch(() => undefined);
  if (form.get("then") === "app") redirect("/app");
  return { info: "Mot de passe changé. Vos autres appareils ont été déconnectés." };
}
