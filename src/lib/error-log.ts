import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Message d'erreur nettoyé : une ligne, sans adresse e-mail, sans numéro, sans identifiant de compte. */
export function cleanErrorMessage(raw: unknown): string {
  return String(raw ?? "")
    .replace(/\s+/g, " ")
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[adresse]")
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "[id]")
    .replace(/\+?\d[\d .-]{8,}\d/g, "[numéro]")
    .trim()
    .slice(0, 400);
}

/** Page concernée, sans paramètres ni identifiants : « /app/prospects/[id] » plutôt que l'adresse exacte. */
export function cleanRoute(raw: unknown): string {
  return String(raw ?? "")
    .split("?")[0]
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "[id]")
    .slice(0, 160);
}

/**
 * Inscrit une panne au journal (table app_errors, lue dans l'administration). Ne lève jamais : un journal en panne
 * ne doit pas aggraver l'erreur d'origine. Sans base ou sans clé des tâches de fond, la panne reste dans les journaux de l'hébergeur.
 */
export async function logAppError(kind: "serveur" | "navigateur", route: string, message: string, digest?: string | null): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const key = process.env.DOMAIN_SWEEP_KEY;
  const text = cleanErrorMessage(message);
  if (!url || !anon || !key || !text) return;
  try {
    const db = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
    await db.rpc("log_app_error", { p_key: key, p_kind: kind, p_route: cleanRoute(route), p_message: text, p_digest: digest ? String(digest).slice(0, 80) : null });
  } catch {
    // Volontairement silencieux.
  }
}
