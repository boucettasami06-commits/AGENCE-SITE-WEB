import type { Plan, Wallet } from "./plans";

/** Lot de crédits : une attribution (mois d'abonnement, report, achat, ajustement, découverte, bonus de parrainage). */
export interface CreditLot {
  id: string;
  wallet: Wallet;
  origin: "monthly" | "rollover" | "purchase" | "adjustment" | "discovery" | "bonus";
  quantity: number;
  remaining: number;
  grantedAt: string;
  expiresAt: string | null;
  ref: string;
}

/** Mouvement de crédits (historique définitif). */
export interface LedgerEntry {
  id: string;
  wallet: Wallet;
  lotId: string | null;
  delta: number;
  reason: string;
  ref: string;
  note: string | null;
  createdAt: string;
}

export interface Subscription {
  planId: string;
  status: "active" | "trialing" | "past_due" | "canceled" | "expired";
  periodStart: string | null;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  /** Rendu choisi par une offre « un modèle au choix » (Starter) ; enregistré par le serveur uniquement. */
  modelChoice: string | null;
}

export interface Pack {
  id: string;
  name: string;
  wallet: Wallet;
  quantity: number;
  priceCents: number;
  currency: string;
  validityMonths: number;
  whopPlanId: string | null;
}

/** Une opération : un import de prospects ou un site généré, avec ce qu'il a coûté. */
export interface CreditOperation {
  id: string;
  wallet: Wallet;
  label: string;
  charged: number;
  detail: { added?: number; known?: number };
  createdAt: string;
}

/** Packs de référence (mode local, ou base non lue) ; la base fait foi. */
export const DEFAULT_PACKS: Pack[] = (
  [
    ["generations-5", "generation", 5, 990], ["generations-15", "generation", 15, 2490], ["generations-30", "generation", 30, 3990], ["generations-75", "generation", 75, 7990],
    ["crm-250", "prospect", 250, 690], ["crm-1000", "prospect", 1000, 1990], ["crm-3000", "prospect", 3000, 4990],
  ] as const
).map(([id, wallet, quantity, priceCents]) => ({ id, wallet, quantity, priceCents, name: `${quantity.toLocaleString("fr-FR")} ${wallet === "generation" ? "jetons" : "crédits CRM"}`, currency: "EUR", validityMonths: 12, whopPlanId: null }));

export interface BillingData {
  plans: Plan[];
  packs: Pack[];
  subscription: Subscription | null;
  lots: CreditLot[];
  /** Mouvements autres que les débits : attributions, achats, expirations, ajustements. */
  ledger: LedgerEntry[];
  /** Imports et sites, du plus récent au plus ancien. */
  operations: CreditOperation[];
  /** Consommation depuis le début de la période. */
  usage: Record<Wallet, number>;
  /** Compte de l'abonné dont les soldes s'appliquent (celui de l'équipe pour un membre). */
  payer: string | null;
}

const live = (l: CreditLot, now: Date) => l.remaining > 0 && (!l.expiresAt || new Date(l.expiresAt) > now);

/** Ordre de consommation : crédits inclus, puis reportés, puis bonus de parrainage, puis achetés ; à rang égal, ceux qui expirent le plus tôt. */
const RANK: Record<CreditLot["origin"], number> = { monthly: 0, discovery: 0, adjustment: 0, rollover: 1, bonus: 2, purchase: 3 };
export function consumptionOrder(lots: CreditLot[], wallet: Wallet, now = new Date()) {
  const t = (x: string | null) => (x ? new Date(x).getTime() : Number.POSITIVE_INFINITY);
  return lots
    .filter((l) => l.wallet === wallet && live(l, now))
    .sort((a, b) => RANK[a.origin] - RANK[b.origin] || t(a.expiresAt) - t(b.expiresAt) || a.grantedAt.localeCompare(b.grantedAt));
}

export interface WalletBalance {
  total: number;
  /** Crédits du mois en cours (ou de découverte). */
  included: number;
  rollover: number;
  purchased: number;
  adjustment: number;
  /** Bonus de parrainage, distincts du solde mensuel et des packs. */
  bonus: number;
}

export function walletBalance(lots: CreditLot[], wallet: Wallet, now = new Date()): WalletBalance {
  const b: WalletBalance = { total: 0, included: 0, rollover: 0, purchased: 0, adjustment: 0, bonus: 0 };
  for (const l of lots) {
    if (l.wallet !== wallet || !live(l, now)) continue;
    b.total += l.remaining;
    if (l.origin === "rollover") b.rollover += l.remaining;
    else if (l.origin === "purchase") b.purchased += l.remaining;
    else if (l.origin === "adjustment") b.adjustment += l.remaining;
    else if (l.origin === "bonus") b.bonus += l.remaining;
    else b.included += l.remaining;
  }
  return b;
}

/** Crédits qui expirent dans les N prochains jours, par date. */
export function expiringSoon(lots: CreditLot[], days = 14, now = new Date()) {
  const limit = now.getTime() + days * 86_400_000;
  return lots
    .filter((l) => live(l, now) && l.expiresAt && new Date(l.expiresAt).getTime() <= limit)
    .map((l) => ({ wallet: l.wallet, n: l.remaining, at: l.expiresAt!, origin: l.origin }))
    .sort((a, b) => a.at.localeCompare(b.at));
}

/** Consommation du mois : crédits débités depuis le début de la période. */
export function usedSince(ledger: LedgerEntry[], wallet: Wallet, since: string | null) {
  return ledger.filter((e) => e.wallet === wallet && e.delta < 0 && (e.reason === "prospect" || e.reason === "generation") && (!since || e.createdAt >= since)).reduce((n, e) => n - e.delta, 0);
}

/** Alerte discrète quand il reste 20 % ou moins du quota mensuel. */
export const lowCredits = (balance: number, quota: number) => quota > 0 && balance <= Math.ceil(quota * 0.2);

/**
 * Débit en mémoire (mode local, et tests) : même règle que la base. Renvoie les lots et
 * l'historique mis à jour, ou null si le solde est insuffisant. Une référence déjà débitée ne coûte rien.
 */
export function consumeLocal(data: { lots: CreditLot[]; ledger: LedgerEntry[] }, wallet: Wallet, reason: string, refs: string[], newId: () => string, now = new Date()) {
  const fresh = [...new Set(refs)].filter((r) => !data.ledger.some((e) => e.reason === reason && e.ref === r && e.delta < 0));
  if (walletBalance(data.lots, wallet, now).total < fresh.length) return null;
  const lots = data.lots.map((l) => ({ ...l }));
  const ledger = [...data.ledger];
  for (const ref of fresh) {
    const lot = consumptionOrder(lots, wallet, now)[0];
    lot.remaining -= 1;
    ledger.push({ id: newId(), wallet, lotId: lot.id, delta: -1, reason, ref, note: null, createdAt: now.toISOString() });
  }
  return { lots, ledger, charged: fresh.length };
}
