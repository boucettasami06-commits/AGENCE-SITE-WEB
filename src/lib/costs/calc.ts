import { parseSettings, type CostSettings } from "./settings";

/**
 * Calculs du module « Coûts et rentabilité ». Aucun accès à la base ni au réseau : tout part du relevé (`Snapshot`)
 * fourni par la base, ce qui rend chaque règle vérifiable par un test.
 *
 * Règle d'or : un montant affiché dit toujours d'où il vient.
 * - « api »        : relevé par l'API de facturation du fournisseur (réel) ;
 * - « facture »    : facture saisie par l'administrateur (réel, saisi) ;
 * - « estimation » : usages comptés par Websolt × tarifs de référence (jamais présenté comme une dépense certaine) ;
 * - « aucune »     : rien de connu, donc rien d'affiché comme une dépense.
 */

export type Currency = "EUR" | "USD";
export type Basis = "api" | "facture" | "estimation" | "aucune";

export interface ProviderRow {
  id: string;
  name: string;
  mode: "api" | "interne" | "manuel";
  currency: Currency;
  monthly_cap: number | null;
  balance: number | null;
  balance_at: string | null;
  low_balance: number | null;
  note: string | null;
  sort: number;
  active: boolean;
  sync_at: string | null;
  sync_ok_at: string | null;
  sync_error: string | null;
}

export interface RateRow {
  provider: string;
  sku: string;
  label: string;
  unit: string;
  /** Prix en millionièmes de la devise, par unité (appel, ou million de tokens). null : tarif non saisi. */
  price_micros: number | null;
  free_monthly: number;
  currency: Currency;
  verified: boolean;
}

export interface EntryRow {
  id: string;
  provider_id: string;
  kind: "consommation" | "facture";
  label: string | null;
  period_start: string;
  period_end: string;
  amount: number;
  currency: Currency;
  source: "api" | "manuel";
  status: "payee" | "a_payer";
  due_date: string | null;
  paid_at: string | null;
  reference: string | null;
}

export interface UsageRow {
  month?: string;
  owner_id?: string | null;
  provider: string;
  sku: string;
  feature: string;
  calls: number;
  hits: number;
  errors: number;
  cached: number;
  units_in: number;
  units_out: number;
  est_micros: number;
}

export interface Snapshot {
  month: string;
  settings: unknown;
  providers: ProviderRow[];
  rates: RateRow[];
  entries: EntryRow[];
  consumption: { month: string; provider: string; currency: Currency; amount: number; days: number; last_day: string }[];
  usage: UsageRow[];
  usageByOwner: UsageRow[];
  plans: { id: string; name: string; priceCents: number }[];
  subscriptions: { ownerId: string; planId: string; status: string; periodEnd: string | null }[];
  beta: string[];
  revenue: { month: string; kind: "abonnement" | "pack"; cents: number; n: number }[];
  revenueByOwner: { owner_id: string; cents: number }[];
  activity: { owner_id: string; sites: number; prospects: number; generations: number; credits: number }[];
  sitesByMonth: { month: string; n: number }[];
  accounts: { ownerId: string; email?: string | null; createdAt: string }[];
}

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Les `n` mois qui finissent à `month` (« 2026-12 »), du plus ancien au plus récent. */
export function monthsBack(month: string, n: number): string[] {
  const [y, m] = month.split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (n - 1 - i), 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

export const isMonth = (v: string | undefined | null): v is string => typeof v === "string" && /^20\d{2}-(0[1-9]|1[0-2])$/.test(v);

/** Montant converti en euros ; null si le taux manque (on n'invente pas de taux). */
export function toEur(amount: number, currency: Currency, fx: CostSettings["fx"]): number | null {
  if (currency === "EUR") return amount;
  return fx.usdEur ? amount * fx.usdEur : null;
}

/** Dépense d'un fournisseur sur un mois, avec son origine. Les montants restent dans leur devise ; `eur` est null si un taux manque. */
export interface Spend {
  basis: Basis;
  /** Somme des montants libellés en euros. */
  eurNative: number;
  /** Somme des montants libellés en dollars. */
  usd: number;
  /** Total en euros, ou null si des dollars ne peuvent pas être convertis (taux absent). */
  eur: number | null;
  /** Estimation incomplète : des usages existent mais leur tarif n'est pas saisi. */
  incomplete?: boolean;
  /** Dernier jour couvert par le relevé de l'API. */
  through?: string;
}

const spendOf = (basis: Basis, parts: { amount: number; currency: Currency }[], fx: CostSettings["fx"], extra: Partial<Spend> = {}): Spend => {
  const eurNative = parts.filter((p) => p.currency === "EUR").reduce((n, p) => n + num(p.amount), 0);
  const usd = parts.filter((p) => p.currency === "USD").reduce((n, p) => n + num(p.amount), 0);
  const conv = toEur(usd, "USD", fx);
  return { basis, eurNative: round2(eurNative), usd: round2(usd), eur: usd && conv === null ? null : round2(eurNative + (conv ?? 0)), ...extra };
};

export interface EstimateLine {
  sku: string;
  label: string;
  /** Unités comptées : appels facturables (Google) ou tokens (IA). */
  units: number;
  /** Unités offertes chaque mois par le fournisseur (quota gratuit), déduites. */
  free: number;
  /** Montant estimé dans la devise du tarif ; null si le tarif n'est pas saisi. */
  amount: number | null;
  currency: Currency;
  verified: boolean;
}

/**
 * Estimation interne d'un fournisseur pour un mois : usages comptés × tarifs de référence.
 * Google : appels aboutis (les erreurs ne sont pas facturées), moins le quota gratuit mensuel de chaque tarif.
 * IA : tokens envoyés et produits × prix par million. Un tarif non saisi donne une ligne sans montant.
 */
export function estimateLines(snap: Snapshot, provider: string, month: string, rows: UsageRow[] = snap.usage.filter((u) => u.month === month)): EstimateLine[] {
  const rate = (sku: string) => snap.rates.find((r) => r.provider === provider && r.sku === sku);
  const by = new Map<string, { calls: number; errors: number; in: number; out: number }>();
  for (const u of rows) {
    if (u.provider !== provider) continue;
    const t = by.get(u.sku) ?? { calls: 0, errors: 0, in: 0, out: 0 };
    t.calls += num(u.calls);
    t.errors += num(u.errors);
    t.in += num(u.units_in);
    t.out += num(u.units_out);
    by.set(u.sku, t);
  }
  const lines: EstimateLine[] = [];
  for (const [sku, t] of by) {
    const call = rate(sku);
    const billable = Math.max(0, t.calls - t.errors);
    if (call || (!t.in && !t.out)) {
      const free = Math.min(billable, call?.free_monthly ?? 0);
      lines.push({ sku, label: call?.label ?? sku, units: billable, free, amount: call?.price_micros == null ? null : round2(((billable - free) * call.price_micros) / 1e6), currency: call?.currency ?? "USD", verified: Boolean(call?.verified) });
    }
    for (const [suffix, units, word] of [["entree", t.in, "texte envoyé"], ["sortie", t.out, "texte produit"]] as const) {
      if (!units) continue;
      const r = rate(`${sku}:${suffix}`);
      lines.push({ sku: `${sku}:${suffix}`, label: r?.label ?? `${sku} : ${word}`, units, free: 0, amount: r?.price_micros == null ? null : round2(((units / 1e6) * r.price_micros) / 1e6), currency: r?.currency ?? "USD", verified: Boolean(r?.verified) });
    }
  }
  return lines.sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0));
}

/**
 * Dépense retenue pour un fournisseur et un mois, par ordre de fiabilité :
 * relevé de l'API, sinon factures saisies, sinon estimation interne, sinon rien.
 * Une facture saisie pour un fournisseur déjà relevé par API n'est pas ajoutée (elle sert au suivi des paiements).
 */
export function providerSpend(snap: Snapshot, providerId: string, month: string, fx: CostSettings["fx"] = parseSettings(snap.settings).fx): Spend {
  const api = snap.consumption.filter((c) => c.provider === providerId && c.month === month);
  if (api.length) return spendOf("api", api, fx, { through: api.map((c) => c.last_day).sort().at(-1) });
  const bills = snap.entries.filter((e) => e.provider_id === providerId && e.kind === "facture" && e.period_start.slice(0, 7) === month);
  if (bills.length) return spendOf("facture", bills, fx);
  const lines = estimateLines(snap, providerId, month);
  if (lines.length) return spendOf("estimation", lines.filter((l) => l.amount !== null).map((l) => ({ amount: l.amount!, currency: l.currency })), fx, { incomplete: lines.some((l) => l.amount === null && l.units > 0) });
  return spendOf("aucune", [], fx);
}

export interface MonthView {
  month: string;
  rows: { provider: ProviderRow; spend: Spend }[];
  /** Total en euros des montants convertibles. */
  totalEur: number;
  /** Part du total qui vient de relevés d'API ou de factures saisies. */
  realEur: number;
  /** Part du total qui n'est qu'une estimation interne. */
  estimatedEur: number;
  /** Dollars laissés hors du total faute de taux de change. */
  usdUnconverted: number;
  /** Revenus réellement encaissés (factures d'abonnement et packs payés), hors comptes de test. */
  revenueEur: number;
  /** Sites créés dans le mois, hors comptes de test. */
  sites: number;
}

export function monthView(snap: Snapshot, month: string = snap.month): MonthView {
  const fx = parseSettings(snap.settings).fx;
  const rows = snap.providers.filter((p) => p.active).map((provider) => ({ provider, spend: providerSpend(snap, provider.id, month, fx) }));
  let totalEur = 0;
  let realEur = 0;
  let estimatedEur = 0;
  let usdUnconverted = 0;
  for (const { spend } of rows) {
    if (spend.basis === "aucune") continue;
    const eur = spend.eur ?? spend.eurNative;
    if (spend.eur === null) usdUnconverted += spend.usd;
    totalEur += eur;
    if (spend.basis === "estimation") estimatedEur += eur;
    else realEur += eur;
  }
  const revenueEur = snap.revenue.filter((r) => r.month === month).reduce((n, r) => n + num(r.cents), 0) / 100;
  return { month, rows, totalEur: round2(totalEur), realEur: round2(realEur), estimatedEur: round2(estimatedEur), usdUnconverted: round2(usdUnconverted), revenueEur: round2(revenueEur), sites: num(snap.sitesByMonth.find((s) => s.month === month)?.n) };
}

/** Douze mois glissants : dépenses, revenus encaissés et marge. */
export function evolution(snap: Snapshot, months = 12) {
  return monthsBack(snap.month, months).map((m) => {
    const v = monthView(snap, m);
    return { month: m, spendEur: v.totalEur, realEur: v.realEur, estimatedEur: v.estimatedEur, revenueEur: v.revenueEur, marginEur: round2(v.revenueEur - v.totalEur), usdUnconverted: v.usdUnconverted };
  });
}

/** Abonnement en cours (payant ou à l'essai, non échu) à la date donnée. */
const live = (s: Snapshot["subscriptions"][number], now: Date) => (s.status === "active" || s.status === "trialing") && (!s.periodEnd || new Date(s.periodEnd) > now);

export interface UserCost {
  ownerId: string;
  email: string | null;
  beta: boolean;
  planId: string | null;
  planName: string | null;
  /** Encaissé ce mois-ci pour ce compte (abonnement et packs). */
  revenueEur: number;
  /** Part de la dépense IA du mois, au prorata de ses tokens. */
  aiEur: number;
  /** Part de la dépense Google Places du mois, au prorata de ses recherches. */
  googleEur: number;
  /** Part des dépenses communes (hébergement, base, etc.), répartie à parts égales entre les comptes actifs. */
  sharedEur: number;
  costEur: number;
  marginEur: number;
  sites: number;
  prospects: number;
  generations: number;
  credits: number;
  googleCalls: number;
  googleCached: number;
  aiCalls: number;
  tokens: number;
}

/**
 * Coût réel de chaque compte sur le mois. Les dépenses IA et Google (réelles si elles sont connues, estimées sinon)
 * sont réparties au prorata des usages comptés ; le reste (dépenses communes) à parts égales entre les comptes actifs.
 * Les comptes de test apparaissent avec leur coût direct mais ne portent ni revenu ni part commune.
 */
export function userCosts(snap: Snapshot, now: Date = new Date()): { users: UserCost[]; sharedEur: number; activeAccounts: number; unattributedEur: number } {
  const view = monthView(snap);
  const beta = new Set(snap.beta);
  const eurOf = (id: string) => {
    const s = view.rows.find((r) => r.provider.id === id)?.spend;
    return s && s.basis !== "aucune" ? (s.eur ?? s.eurNative) : 0;
  };
  const aiTotal = eurOf("anthropic");
  const googleTotal = eurOf("google_places");
  // Poids de chaque compte : coût estimé si les tarifs sont saisis, sinon volume brut (tokens, appels aboutis).
  const weights = (provider: string) => {
    const per = new Map<string, number>();
    const owners = new Set(snap.usageByOwner.filter((u) => u.provider === provider).map((u) => u.owner_id ?? ""));
    let priced = true;
    const raw = new Map<string, number>();
    for (const o of owners) {
      const rows = snap.usageByOwner.filter((u) => u.provider === provider && (u.owner_id ?? "") === o);
      const lines = estimateLines({ ...snap, rates: snap.rates.map((r) => ({ ...r, free_monthly: 0 })) }, provider, snap.month, rows);
      if (lines.some((l) => l.amount === null)) priced = false;
      per.set(o, lines.reduce((n, l) => n + (l.amount ?? 0), 0));
      raw.set(o, rows.reduce((n, u) => n + Math.max(0, num(u.calls) - num(u.errors)) + num(u.units_in) + num(u.units_out), 0));
    }
    const use = priced && [...per.values()].some((v) => v > 0) ? per : raw;
    const total = [...use.values()].reduce((a, b) => a + b, 0);
    return (owner: string) => (total > 0 ? (use.get(owner) ?? 0) / total : 0);
  };
  const aiShare = weights("anthropic");
  const googleShare = weights("google_places");
  const subs = new Map(snap.subscriptions.filter((s) => live(s, now)).map((s) => [s.ownerId, s.planId]));
  const paid = new Set(snap.plans.filter((p) => p.priceCents > 0).map((p) => p.id));
  const act = new Map(snap.activity.map((a) => [a.owner_id, a]));
  const rev = new Map(snap.revenueByOwner.map((r) => [r.owner_id, num(r.cents) / 100]));
  const metered = new Set(snap.usageByOwner.map((u) => u.owner_id).filter((o): o is string => Boolean(o)));
  const ids = new Set<string>([...act.keys(), ...rev.keys(), ...metered, ...[...subs].filter(([, plan]) => paid.has(plan)).map(([o]) => o)]);
  const accounts = new Map(snap.accounts.map((a) => [a.ownerId, a]));
  const active = [...ids].filter((o) => !beta.has(o));
  const direct = (o: string) => aiTotal * aiShare(o) + googleTotal * googleShare(o);
  const directAll = [...ids].reduce((n, o) => n + direct(o), 0);
  // Usages sans compte (photos vues par les visiteurs des sites) : ils restent dans les dépenses communes.
  const unattributed = aiTotal * aiShare("") + googleTotal * googleShare("");
  const shared = Math.max(0, view.totalEur - directAll);
  const part = active.length ? shared / active.length : 0;
  const sum = (o: string, provider: string, pick: (u: UsageRow) => number) => snap.usageByOwner.filter((u) => u.owner_id === o && u.provider === provider).reduce((n, u) => n + pick(u), 0);
  const users = [...ids].map((o): UserCost => {
    const a = act.get(o);
    const isBeta = beta.has(o);
    const planId = subs.get(o) ?? null;
    const aiEur = round2(aiTotal * aiShare(o));
    const googleEur = round2(googleTotal * googleShare(o));
    const sharedEur = isBeta ? 0 : round2(part);
    const revenueEur = isBeta ? 0 : round2(rev.get(o) ?? 0);
    const costEur = round2(aiEur + googleEur + sharedEur);
    return {
      ownerId: o,
      email: accounts.get(o)?.email ?? null,
      beta: isBeta,
      planId,
      planName: snap.plans.find((p) => p.id === planId)?.name ?? null,
      revenueEur,
      aiEur,
      googleEur,
      sharedEur,
      costEur,
      marginEur: round2(revenueEur - costEur),
      sites: num(a?.sites),
      prospects: num(a?.prospects),
      generations: num(a?.generations),
      credits: num(a?.credits),
      googleCalls: sum(o, "google_places", (u) => num(u.calls)),
      googleCached: sum(o, "google_places", (u) => num(u.cached)),
      aiCalls: sum(o, "anthropic", (u) => num(u.calls)),
      tokens: sum(o, "anthropic", (u) => num(u.units_in) + num(u.units_out)),
    };
  });
  users.sort((a, b) => b.costEur - a.costEur || b.revenueEur - a.revenueEur || a.ownerId.localeCompare(b.ownerId));
  return { users, sharedEur: round2(shared), activeAccounts: active.length, unattributedEur: round2(unattributed) };
}

export interface FeatureCost {
  provider: string;
  feature: string;
  calls: number;
  hits: number;
  errors: number;
  cached: number;
  tokens: number;
  /** Estimation interne (usages × tarifs de référence, avant quota gratuit) ; null si un tarif manque. */
  estimate: number | null;
  currency: Currency;
}

/** Usages et coût estimé par fonctionnalité (recherche de numéros, fiche Google, conception par IA…), pour le mois. */
export function featureCosts(snap: Snapshot): FeatureCost[] {
  const noFree = { ...snap, rates: snap.rates.map((r) => ({ ...r, free_monthly: 0 })) };
  const rows = snap.usage.filter((u) => u.month === snap.month);
  const keys = [...new Set(rows.map((u) => `${u.provider}|${u.feature}`))];
  return keys
    .map((k) => {
      const [provider, feature] = k.split("|");
      const mine = rows.filter((u) => u.provider === provider && u.feature === feature);
      const lines = estimateLines(noFree, provider, snap.month, mine);
      const t = (pick: (u: UsageRow) => number) => mine.reduce((n, u) => n + pick(u), 0);
      return {
        provider,
        feature,
        calls: t((u) => num(u.calls)),
        hits: t((u) => num(u.hits)),
        errors: t((u) => num(u.errors)),
        cached: t((u) => num(u.cached)),
        tokens: t((u) => num(u.units_in) + num(u.units_out)),
        estimate: lines.some((l) => l.amount === null && l.units > 0) ? null : round2(lines.reduce((n, l) => n + (l.amount ?? 0), 0)),
        currency: lines[0]?.currency ?? ("USD" as Currency),
      };
    })
    .sort((a, b) => (b.estimate ?? 0) - (a.estimate ?? 0) || b.calls - a.calls);
}

export interface PlanMargin {
  planId: string;
  name: string;
  priceEur: number;
  subscribers: number;
  /** Coût moyen d'un abonné de cette offre ce mois-ci ; sans abonné, coût moyen d'un compte actif (estimation). */
  costPerSubscriber: number;
  /** Vrai quand aucun abonné réel ne permet de mesurer : la marge est alors une projection. */
  projected: boolean;
  marginPerSubscriber: number;
  marginPct: number | null;
  /** Revenu théorique du mois : abonnés × prix. */
  mrrEur: number;
}

export interface Profitability {
  plans: PlanMargin[];
  /** Encaissé − dépenses du mois. */
  marginEur: number;
  marginPct: number | null;
  /** Abonnés actifs × prix (théorique). */
  mrrEur: number;
  /** MRR théorique − dépenses du mois. */
  mrrMarginEur: number;
  costPerActiveAccount: number | null;
  costPerSite: number | null;
}

export function profitability(snap: Snapshot, now: Date = new Date()): Profitability {
  const view = monthView(snap);
  const { users, activeAccounts } = userCosts(snap, now);
  const real = users.filter((u) => !u.beta);
  const avgAll = real.length ? real.reduce((n, u) => n + u.costEur, 0) / real.length : null;
  const plans = snap.plans
    .filter((p) => p.priceCents > 0)
    .map((p): PlanMargin => {
      const mine = real.filter((u) => u.planId === p.id);
      const price = p.priceCents / 100;
      const cost = mine.length ? mine.reduce((n, u) => n + u.costEur, 0) / mine.length : (avgAll ?? 0);
      return { planId: p.id, name: p.name, priceEur: price, subscribers: mine.length, costPerSubscriber: round2(cost), projected: !mine.length, marginPerSubscriber: round2(price - cost), marginPct: price ? Math.round(((price - cost) / price) * 1000) / 10 : null, mrrEur: round2(price * mine.length) };
    });
  const mrr = plans.reduce((n, p) => n + p.mrrEur, 0);
  return {
    plans,
    marginEur: round2(view.revenueEur - view.totalEur),
    marginPct: view.revenueEur ? Math.round(((view.revenueEur - view.totalEur) / view.revenueEur) * 1000) / 10 : null,
    mrrEur: round2(mrr),
    mrrMarginEur: round2(mrr - view.totalEur),
    costPerActiveAccount: activeAccounts ? round2(view.totalEur / activeAccounts) : null,
    costPerSite: view.sites ? round2(view.totalEur / view.sites) : null,
  };
}

export interface CostAlert {
  /** Identifiant stable : une même alerte n'est notifiée qu'une fois. */
  key: string;
  level: "info" | "attention" | "critique";
  title: string;
  body: string;
}

const money = (n: number, c: Currency) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${c === "EUR" ? "€" : "$"}`;

/** Recherches Google payantes du mois, tous comptes confondus (celles que comptent les plafonds). */
export const googleCalls = (snap: Snapshot, month: string = snap.month) => snap.usage.filter((u) => u.month === month && u.provider === "google_places").reduce((n, u) => n + num(u.calls), 0);

/**
 * Alertes du mois du relevé : plafond d'un fournisseur ou budget global approché ou dépassé, solde bas,
 * facture à échéance ou en retard, plafond Google presque atteint, synchronisation en échec, taux de change manquant.
 */
export function alerts(snap: Snapshot, today: string): CostAlert[] {
  const cfg = parseSettings(snap.settings);
  const view = monthView(snap);
  const out: CostAlert[] = [];
  const pct = cfg.alerts.budgetPct;
  for (const { provider: p, spend } of view.rows) {
    if (p.monthly_cap && p.monthly_cap > 0 && spend.basis !== "aucune") {
      // Comparaison dans la devise du fournisseur ; un montant d'une autre devise n'est compté que si le taux est connu.
      const used = p.currency === "USD" ? spend.usd + (cfg.fx.usdEur ? spend.eurNative / cfg.fx.usdEur : 0) : spend.eurNative + (cfg.fx.usdEur ? spend.usd * cfg.fx.usdEur : 0);
      const ratio = (used / p.monthly_cap) * 100;
      const est = spend.basis === "estimation" ? " (estimation)" : "";
      if (ratio >= 100) out.push({ key: `plafond:${p.id}:${snap.month}:100`, level: "critique", title: `${p.name} : plafond mensuel dépassé`, body: `${money(used, p.currency)}${est} pour un plafond de ${money(p.monthly_cap, p.currency)}.` });
      else if (ratio >= pct) out.push({ key: `plafond:${p.id}:${snap.month}:${pct}`, level: "attention", title: `${p.name} : ${Math.round(ratio)} % du plafond mensuel`, body: `${money(used, p.currency)}${est} sur ${money(p.monthly_cap, p.currency)}.` });
    }
    if (p.balance != null && p.low_balance != null && p.balance <= p.low_balance) {
      out.push({ key: `solde:${p.id}:${p.balance_at?.slice(0, 10) ?? "x"}`, level: p.balance <= 0 ? "critique" : "attention", title: `${p.name} : solde bas`, body: `Solde saisi : ${money(p.balance, p.currency)} (seuil d'alerte : ${money(p.low_balance, p.currency)}).` });
    }
    if (p.sync_error) out.push({ key: `sync:${p.id}:${today}`, level: "attention", title: `${p.name} : synchronisation en échec`, body: p.sync_error });
  }
  if (cfg.alerts.monthlyBudget) {
    const ratio = (view.totalEur / cfg.alerts.monthlyBudget) * 100;
    if (ratio >= 100) out.push({ key: `budget:${snap.month}:100`, level: "critique", title: "Budget mensuel dépassé", body: `${money(view.totalEur, "EUR")} dépensés pour un budget de ${money(cfg.alerts.monthlyBudget, "EUR")}.` });
    else if (ratio >= pct) out.push({ key: `budget:${snap.month}:${pct}`, level: "attention", title: `Budget mensuel utilisé à ${Math.round(ratio)} %`, body: `${money(view.totalEur, "EUR")} sur ${money(cfg.alerts.monthlyBudget, "EUR")}.` });
  }
  const soon = new Date(`${today}T00:00:00Z`);
  soon.setUTCDate(soon.getUTCDate() + cfg.alerts.dueDays);
  const limit = soon.toISOString().slice(0, 10);
  for (const e of snap.entries) {
    if (e.kind !== "facture" || e.status !== "a_payer" || !e.due_date) continue;
    const name = snap.providers.find((p) => p.id === e.provider_id)?.name ?? e.provider_id;
    const what = `${name}${e.reference ? ` (${e.reference})` : ""} : ${money(num(e.amount), e.currency)}`;
    const day = new Date(`${e.due_date}T00:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    if (e.due_date < today) out.push({ key: `facture:${e.id}:retard`, level: "critique", title: "Facture en retard de paiement", body: `${what}, échue le ${day}.` });
    else if (e.due_date <= limit) out.push({ key: `facture:${e.id}:echeance`, level: "attention", title: "Facture bientôt à échéance", body: `${what}, à régler avant le ${day}.` });
  }
  if (cfg.google.enabled && cfg.google.globalMonthlyCap > 0) {
    const used = googleCalls(snap);
    const ratio = (used / cfg.google.globalMonthlyCap) * 100;
    if (ratio >= 100) out.push({ key: `google:${snap.month}:100`, level: "critique", title: "Google Places : plafond mensuel atteint", body: `${used.toLocaleString("fr-FR")} recherches sur ${cfg.google.globalMonthlyCap.toLocaleString("fr-FR")}. Les recherches payantes sont suspendues jusqu'au 1er du mois ; la prospection gratuite continue.` });
    else if (ratio >= pct) out.push({ key: `google:${snap.month}:${pct}`, level: "attention", title: `Google Places : ${Math.round(ratio)} % du plafond mensuel`, body: `${used.toLocaleString("fr-FR")} recherches sur ${cfg.google.globalMonthlyCap.toLocaleString("fr-FR")}.` });
  }
  if (view.usdUnconverted > 0) out.push({ key: `taux:${snap.month}`, level: "info", title: "Taux de change manquant", body: `${money(view.usdUnconverted, "USD")} ne sont pas convertis en euros : saisissez un taux dollar → euro.` });
  const order = { critique: 0, attention: 1, info: 2 } as const;
  return out.sort((a, b) => order[a.level] - order[b.level]);
}
