import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { alerts, type Snapshot } from "./calc";
import { costDb, costSettings, forgetCostSettings } from "./meter";
import { parseCharges, parseEcb, websoltShare } from "./parse";

/**
 * Synchronisation des dépenses avec les fournisseurs qui ont une API officielle de facturation.
 * - Anthropic : API d'analyse des coûts de l'organisation, avec une clé d'administration (ANTHROPIC_ADMIN_KEY).
 * - Vercel : relevé de facturation de l'équipe (VERCEL_API_TOKEN), dont on ne retient que la part de Websolt.
 * - Taux dollar → euro : taux de référence quotidien de la Banque centrale européenne (gratuit, sans clé).
 * Sans clé, rien n'est appelé et rien n'est inventé : le fournisseur reste en saisie manuelle.
 * Les clés ne quittent jamais le serveur.
 */

export type SyncState = "ok" | "non_configure" | "echec";
export interface SyncReport {
  anthropic: { state: SyncState; days: number; error?: string };
  vercel: { state: SyncState; days: number; error?: string };
  fx: { state: SyncState | "manuel"; rate?: number; at?: string };
  alerts: number;
}

const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const utcDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

async function put(provider: string, rows: { key: string; day: string; amount: number; currency: string; label: string }[], error: string | null) {
  const c = costDb();
  if (!c) return;
  await c.db.rpc("cost_sync_put", { p_key: c.key, p_provider: provider, p_rows: rows, p_error: error });
}

/** Message d'erreur sans détail sensible : le code HTTP et une indication de ce qu'il faut vérifier. */
const reason = (status: number | undefined, what: string) =>
  status === 401 || status === 403 ? `${what} : clé refusée (${status}). Vérifiez la clé et ses droits de lecture de la facturation.` : status === 429 ? `${what} : trop de demandes (429), nouvel essai au prochain passage.` : `${what} : pas de réponse exploitable${status ? ` (${status})` : ""}.`;

/** Dépenses Anthropic par jour (UTC), depuis `from` jusqu'à la veille. Une journée n'est disponible qu'une fois terminée. */
async function syncAnthropic(from: Date, now: Date): Promise<SyncReport["anthropic"]> {
  const key = process.env.ANTHROPIC_ADMIN_KEY;
  if (!key) return { state: "non_configure", days: 0 };
  const client = new Anthropic({ apiKey: key, maxRetries: 1, timeout: 20_000 });
  const end = utcDay(now);
  const byDay = new Map<string, number>();
  try {
    // L'API accepte 31 jours au plus par demande.
    for (let start = from; start < end; start = new Date(start.getTime() + 31 * DAY)) {
      const stop = new Date(Math.min(end.getTime(), start.getTime() + 31 * DAY));
      for await (const item of client.beta.organization.analytics.cost.list({ starting_at: start.toISOString(), ending_at: stop.toISOString(), time_bucket_width: "1d", order_by: "time", order: "asc", limit: 1000 })) {
        // Montant en centimes de dollar (avec décimales), après remises.
        const cents = Number(item.cost.amount);
        if (!Number.isFinite(cents) || item.cost.currency !== "USD") continue;
        const day = item.starting_at.slice(0, 10);
        byDay.set(day, (byDay.get(day) ?? 0) + cents / 100);
      }
    }
  } catch (e) {
    const status = e instanceof Anthropic.APIError ? e.status : undefined;
    const error = reason(status, "Anthropic");
    await put("anthropic", [], error);
    return { state: "echec", days: 0, error };
  }
  await put("anthropic", [...byDay].map(([day, amount]) => ({ key: day, day, amount: Math.round(amount * 10000) / 10000, currency: "USD", label: "Consommation API (relevé Anthropic)" })), null);
  return { state: "ok", days: byDay.size };
}

/** Charges Vercel de Websolt par jour : le projet en entier, plus la part réglée des frais d'équipe. */
async function syncVercel(from: Date, now: Date, teamShare: number): Promise<SyncReport["vercel"]> {
  const token = process.env.VERCEL_API_TOKEN;
  const team = process.env.VERCEL_TEAM_ID;
  const project = process.env.VERCEL_PROJECT_ID;
  if (!token || !team || !project) return { state: "non_configure", days: 0 };
  const days: Date[] = [];
  for (let d = from; d <= utcDay(now); d = new Date(d.getTime() + DAY)) days.push(d);
  const rows: { key: string; day: string; amount: number; currency: string; label: string }[] = [];
  let failed: number | undefined | null = null;
  // Un jour par demande (le relevé d'un mois entier est trop volumineux), six demandes à la fois.
  for (let i = 0; i < days.length && failed === null; i += 6) {
    await Promise.all(
      days.slice(i, i + 6).map(async (d) => {
        const url = `https://api.vercel.com/v1/billing/charges?teamId=${encodeURIComponent(team)}&from=${d.toISOString()}&to=${new Date(d.getTime() + DAY).toISOString()}`;
        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20_000), cache: "no-store" }).catch(() => null);
        if (!res?.ok) {
          failed = res?.status;
          return;
        }
        const share = websoltShare(parseCharges(await res.text()), project, teamShare);
        if (share.currency) rows.push({ key: iso(d), day: iso(d), amount: share.total, currency: share.currency, label: `Projet ${share.project.toFixed(2)} + ${teamShare} % des frais d'équipe ${share.team.toFixed(2)}` });
      }),
    );
  }
  if (failed !== null) {
    const error = reason(failed, "Vercel");
    await put("vercel", [], error);
    return { state: "echec", days: 0, error };
  }
  await put("vercel", rows, null);
  return { state: "ok", days: rows.length };
}

/** Taux dollar → euro de la BCE. Un taux saisi à la main n'est jamais remplacé. */
async function syncFx(): Promise<SyncReport["fx"]> {
  const cfg = await costSettings(true);
  if (cfg.fx.source === "manuel") return { state: "manuel", rate: cfg.fx.usdEur ?? undefined, at: cfg.fx.at ?? undefined };
  const c = costDb();
  if (!c) return { state: "non_configure" };
  const res = await fetch("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", { signal: AbortSignal.timeout(10_000), cache: "no-store" }).catch(() => null);
  const fx = res?.ok ? parseEcb(await res.text()) : null;
  if (!fx) return { state: "echec" };
  const { error } = await c.db.rpc("cost_fx_put", { p_key: c.key, p_rate: fx.usdEur, p_at: fx.at });
  if (error) return { state: "echec" };
  forgetCostSettings();
  return { state: "ok", rate: fx.usdEur, at: fx.at };
}

/** Prévient les administrateurs (notification dans l'application) des alertes du mois ; une même alerte n'est envoyée qu'une fois. */
async function notifyAlerts(now: Date): Promise<number> {
  const c = costDb();
  if (!c) return 0;
  const { data } = await c.db.rpc("cost_snapshot_server", { p_key: c.key, p_month: now.toISOString().slice(0, 7) });
  if (!data) return 0;
  const rows = alerts(data as Snapshot, iso(now)).filter((a) => a.level !== "info").map((a) => ({ key: a.key, title: a.title, body: a.body }));
  if (!rows.length) return 0;
  const { data: sent } = await c.db.rpc("cost_alerts_notify", { p_key: c.key, p_rows: rows });
  return Number(sent) || 0;
}

/**
 * Passage complet. `full` : depuis le 1er du mois précédent (premier passage, ou bouton « Synchroniser ») ;
 * sinon les cinq derniers jours, ce qui suffit au passage quotidien et rattrape un jour manqué.
 */
export async function syncCosts(opts: { full?: boolean } = {}): Promise<SyncReport> {
  const now = new Date();
  const from = opts.full ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)) : new Date(utcDay(now).getTime() - 5 * DAY);
  const cfg = await costSettings(true);
  const [anthropic, vercel, fx] = await Promise.all([
    syncAnthropic(from, now).catch((): SyncReport["anthropic"] => ({ state: "echec", days: 0 })),
    syncVercel(from, now, cfg.vercel.teamShare).catch((): SyncReport["vercel"] => ({ state: "echec", days: 0 })),
    syncFx().catch((): SyncReport["fx"] => ({ state: "echec" })),
  ]);
  const sent = await notifyAlerts(now).catch(() => 0);
  return { anthropic, vercel, fx, alerts: sent };
}

/** Ce qui est configuré côté serveur (présence des clés, jamais leur valeur). */
export const syncKeys = () => ({
  anthropicAdmin: Boolean(process.env.ANTHROPIC_ADMIN_KEY),
  anthropicApi: Boolean(process.env.ANTHROPIC_API_KEY),
  vercel: Boolean(process.env.VERCEL_API_TOKEN && process.env.VERCEL_TEAM_ID && process.env.VERCEL_PROJECT_ID),
  google: Boolean(process.env.GOOGLE_PLACES_API_KEY),
  server: Boolean(costDb()),
});
