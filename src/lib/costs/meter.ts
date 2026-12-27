import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SETTINGS, parseSettings, type CostSettings } from "./settings";

export { DEFAULT_SETTINGS, parseSettings, type CostSettings, type GoogleSettings } from "./settings";

/**
 * Compteurs de coûts et réglages lus par le serveur.
 * Tout passe par des fonctions de la base protégées par la clé des tâches de fond : rien n'est lisible ni modifiable
 * depuis un navigateur, et un compte ne peut pas remettre son propre compteur à zéro.
 */

let client: SupabaseClient | null = null;

/** Accès serveur à la base (clé des tâches de fond). Absent en développement sans clé : rien n'est compté ni activé. */
export function costDb(): { db: SupabaseClient; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const key = process.env.DOMAIN_SWEEP_KEY;
  if (!url || !anon || !key) return null;
  client ??= createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  return { db: client, key };
}

let cached: { at: number; value: CostSettings } | null = null;

/** Réglages des coûts, gardés une minute en mémoire du serveur. Sans base : tout est éteint. */
export async function costSettings(fresh = false): Promise<CostSettings> {
  if (!fresh && cached && Date.now() - cached.at < 60_000) return cached.value;
  const c = costDb();
  if (!c) return DEFAULT_SETTINGS;
  const { data, error } = await c.db.rpc("cost_server_config", { p_key: c.key }).then((r) => r, () => ({ data: null, error: true }));
  // Base injoignable : on garde le dernier réglage connu, sinon tout reste éteint (jamais d'appel payant dans le doute).
  if (error || !data) return cached?.value ?? DEFAULT_SETTINGS;
  cached = { at: Date.now(), value: parseSettings(data) };
  return cached.value;
}

/** À appeler après une modification par l'administrateur : le réglage suivant est relu en base. */
export const forgetCostSettings = () => {
  cached = null;
};

export interface Usage {
  calls?: number;
  hits?: number;
  errors?: number;
  cached?: number;
  unitsIn?: number;
  unitsOut?: number;
}

/**
 * Compte un usage (appels, réussites, erreurs, réponses servies par la mémoire, tokens).
 * Ne fait jamais échouer l'action de l'utilisateur : une panne du compteur est ignorée.
 */
export async function meter(ownerId: string | null, provider: string, sku: string, feature: string, u: Usage): Promise<void> {
  const c = costDb();
  if (!c) return;
  const n = (v: number | undefined) => Math.max(0, Math.round(v ?? 0));
  if (!n(u.calls) && !n(u.hits) && !n(u.errors) && !n(u.cached) && !n(u.unitsIn) && !n(u.unitsOut)) return;
  await c.db
    .rpc("cost_usage_add", { p_key: c.key, p_owner: ownerId, p_provider: provider, p_sku: sku, p_feature: feature, p_calls: n(u.calls), p_hits: n(u.hits), p_errors: n(u.errors), p_cached: n(u.cached), p_in: n(u.unitsIn), p_out: n(u.unitsOut) })
    .then(() => undefined, () => undefined);
}

/** Tokens d'un appel à l'IA (texte envoyé, texte produit), comptés pour le compte qui l'a déclenché. */
export function meterAi(ownerId: string | null, feature: string, model: string, usage: { input_tokens?: number | null; output_tokens?: number | null; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null } | null | undefined) {
  if (!usage) return Promise.resolve();
  const input = (usage.input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
  return meter(ownerId, "anthropic", model, feature, { calls: 1, unitsIn: input, unitsOut: usage.output_tokens ?? 0 });
}
