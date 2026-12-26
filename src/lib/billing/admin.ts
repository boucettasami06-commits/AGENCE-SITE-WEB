import "server-only";
import { supabaseEnabled } from "../config";
import { supabaseServer } from "../supabase/server";
import { getSession } from "../session";
import { toPlan } from "../store/supabase";
import type { Plan } from "./plans";
import type { Pack } from "./engine";

/**
 * Administration des offres : lectures et écritures avec la session de l'administrateur.
 * La base vérifie elle-même les droits (politiques « *_admin » et is_billing_admin) : ce module ne fait qu'interroger.
 */
export async function billingAdmin() {
  if (!supabaseEnabled()) return null;
  const session = await getSession();
  if (!session || session.demo) return null;
  const db = await supabaseServer();
  const { data } = await db.from("billing_admins").select("user_id").eq("user_id", session.ownerId).maybeSingle();
  return data ? { db, ownerId: session.ownerId } : null;
}

export interface AdminStats {
  plans: Plan[];
  packs: Pack[];
  subscribers: Record<string, number>;
  /** Revenu mensuel récurrent estimé : abonnés actifs × prix de l'offre (TTC). */
  mrrCents: Record<string, number>;
  purchases: { count: number; amountCents: number; refunded: number };
  month: { prospectUsed: number; generationUsed: number; prospectBought: number; generationBought: number };
  atLimit: { ownerId: string; plan: string; wallet: string }[];
}

const monthStart = () => {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();
};

export async function adminStats(db: Awaited<ReturnType<typeof supabaseServer>>): Promise<AdminStats> {
  const since = monthStart();
  const [plans, packs, subs, purchases, ledger, lots, beta] = await Promise.all([
    db.from("billing_plans").select("*").order("sort"),
    db.from("billing_packs").select("*").order("sort"),
    db.from("subscriptions").select("owner_id, plan_id, status, period_end"),
    db.from("purchases").select("owner_id, amount_cents, status"),
    db.from("credit_ledger").select("owner_id, wallet, delta, reason").gte("created_at", since).limit(100000),
    db.from("credit_lots").select("owner_id, wallet, remaining, expires_at").gt("remaining", 0).limit(100000),
    // Comptes de test de l'environnement bêta : jamais comptés dans les chiffres (table absente : aucun compte de test).
    db.from("beta_accounts").select("owner_id"),
  ]);
  const test = new Set((beta.data ?? []).map((r) => r.owner_id as string));
  const real = <T extends { owner_id: string }>(rows: T[] | null) => (rows ?? []).filter((r) => !test.has(r.owner_id));
  const planList = (plans.data ?? []).map(toPlan);
  const now = new Date();
  const active = real(subs.data).filter((s) => (s.status === "active" || s.status === "trialing") && (!s.period_end || new Date(s.period_end) > now));
  const subscribers: Record<string, number> = {};
  for (const s of active) subscribers[s.plan_id] = (subscribers[s.plan_id] ?? 0) + 1;
  const mrrCents = Object.fromEntries(Object.entries(subscribers).map(([id, n]) => [id, n * (planList.find((p) => p.id === id)?.priceCents ?? 0)]));
  const month = { prospectUsed: 0, generationUsed: 0, prospectBought: 0, generationBought: 0 };
  for (const e of real(ledger.data)) {
    if (e.delta < 0 && (e.reason === "prospect" || e.reason === "generation")) month[e.wallet === "prospect" ? "prospectUsed" : "generationUsed"] -= e.delta;
    if (e.delta > 0 && e.reason === "achat") month[e.wallet === "prospect" ? "prospectBought" : "generationBought"] += e.delta;
  }
  const live = new Map<string, number>();
  for (const l of real(lots.data)) if (!l.expires_at || new Date(l.expires_at) > now) live.set(`${l.owner_id}:${l.wallet}`, (live.get(`${l.owner_id}:${l.wallet}`) ?? 0) + l.remaining);
  const atLimit = active.flatMap((s) => (["prospect", "generation"] as const).filter((w) => !live.get(`${s.owner_id}:${w}`)).map((w) => ({ ownerId: s.owner_id, plan: s.plan_id, wallet: w })));
  const pur = real(purchases.data);
  return {
    plans: planList,
    packs: (packs.data ?? []).map((r) => ({ id: r.id, name: r.name, wallet: r.wallet, quantity: r.quantity, priceCents: r.price_cents, currency: r.currency, validityMonths: r.validity_months, whopPlanId: r.whop_plan_id ?? null, active: Boolean(r.active) })) as (Pack & { active: boolean })[],
    subscribers,
    mrrCents,
    purchases: { count: pur.filter((p) => p.status === "paid").length, amountCents: pur.filter((p) => p.status === "paid").reduce((n, p) => n + p.amount_cents, 0), refunded: pur.filter((p) => p.status === "refunded").length },
    month,
    atLimit,
  };
}

export interface AppErrorRow {
  id: number;
  kind: "serveur" | "navigateur";
  route: string;
  message: string;
  digest: string | null;
  count: number;
  firstSeen: string;
  lastSeen: string;
}

/** Journal des pannes : les plus récentes d'abord. Vide si la table n'existe pas encore. */
export async function adminErrors(db: Awaited<ReturnType<typeof supabaseServer>>): Promise<AppErrorRow[]> {
  const { data, error } = await db.from("app_errors").select("id, kind, route, message, digest, count, first_seen, last_seen").order("last_seen", { ascending: false }).limit(40);
  if (error || !data) return [];
  return data.map((r) => ({ id: Number(r.id), kind: r.kind, route: r.route, message: r.message, digest: r.digest, count: r.count, firstSeen: r.first_seen, lastSeen: r.last_seen }));
}
