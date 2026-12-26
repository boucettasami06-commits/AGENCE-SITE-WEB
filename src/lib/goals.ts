import { totals } from "./documents";
import type { Doc, GoalRates, Prospect, SalesGoals } from "./types";

/** Taux de départ, remplacés par les vrais taux de l'utilisateur dès qu'il y a assez de résultats. */
export const DEFAULT_RATES: GoalRates = { contactToRdv: 15, rdvToQuote: 60, quoteToSale: 40 };
export const MAX_CITIES = 10;
export const MAX_TRADES = 10;

/** Métiers proposés dans le questionnaire (texte libre accepté). */
export const GOAL_TRADE_IDEAS = ["Restaurant", "Pizzeria", "Boulangerie", "Barbier", "Salon de coiffure", "Onglerie", "Institut de beauté", "Plombier", "Électricien", "Menuisier", "Garage", "Fleuriste", "Coach sportif", "Ostéopathe"];

/** Valide et nettoie un objectif reçu du navigateur. Renvoie un message d'erreur ou l'objectif propre. */
export function cleanGoals(input: Partial<SalesGoals>): SalesGoals | string {
  const num = (v: unknown, min: number, max: number) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : NaN;
  };
  const monthly = num(input.monthly, 100, 1_000_000);
  const avgPrice = num(input.avgPrice, 50, 100_000);
  if (Number.isNaN(monthly)) return "Indiquez le chiffre d'affaires mensuel que vous visez.";
  if (Number.isNaN(avgPrice)) return "Indiquez le prix moyen d'un site vendu.";
  const list = (v: unknown, max: number) => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const raw of Array.isArray(v) ? v : []) {
      const t = String(raw ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (t && !seen.has(norm(t))) {
        seen.add(norm(t));
        out.push(t);
      }
    }
    return out.slice(0, max);
  };
  const r = input.rates ?? DEFAULT_RATES;
  const rate = (v: unknown, d: number) => {
    const n = num(v, 1, 100);
    return Number.isNaN(n) ? d : n;
  };
  return {
    monthly,
    avgPrice,
    currency: input.currency === "CHF" ? "CHF" : "EUR",
    cities: list(input.cities, MAX_CITIES),
    trades: list(input.trades, MAX_TRADES),
    daysPerWeek: Number.isNaN(num(input.daysPerWeek, 1, 7)) ? 5 : num(input.daysPerWeek, 1, 7),
    rates: { contactToRdv: rate(r.contactToRdv, DEFAULT_RATES.contactToRdv), rdvToQuote: rate(r.rdvToQuote, DEFAULT_RATES.rdvToQuote), quoteToSale: rate(r.quoteToSale, DEFAULT_RATES.quoteToSale) },
    setAt: new Date().toISOString(),
  };
}

/** Ce qu'il faut faire en un mois pour atteindre l'objectif, avec ces taux (estimation). */
export function goalPlan(g: Pick<SalesGoals, "monthly" | "avgPrice" | "daysPerWeek">, rates: GoalRates) {
  const sales = Math.max(1, Math.ceil(g.monthly / g.avgPrice));
  const quotes = Math.ceil(sales / (rates.quoteToSale / 100));
  const rdv = Math.ceil(quotes / (rates.rdvToQuote / 100));
  const contacts = Math.ceil(rdv / (rates.contactToRdv / 100));
  const workDays = Math.max(1, Math.round((g.daysPerWeek * 52) / 12));
  const week = (n: number) => Math.ceil((n * 12) / 52);
  return { sales, quotes, rdv, contacts, workDays, perDay: Math.ceil(contacts / workDays), week: { contacts: week(contacts), rdv: week(rdv), quotes: week(quotes), sales: week(sales) } };
}

/** Minuscules, sans accents ni ponctuation : pour comparer des villes ou des métiers. */
export function norm(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\b(st|ste)\b/g, (m) => (m === "st" ? "saint" : "sainte")).replace(/[^a-z0-9]+/g, " ").trim();
}

export const sameCity = (a: string, b: string) => Boolean(a && b) && norm(a).replace(/^\d+ /, "") === norm(b).replace(/^\d+ /, "");

/** Le métier d'un prospect correspond-il à un des métiers visés ? */
export function tradeMatches(p: Pick<Prospect, "activity" | "trade">, trades: string[]) {
  const act = norm(p.activity ?? "");
  return trades.some((t) => {
    const n = norm(t);
    return Boolean(n) && (act.includes(n) || n.includes(act) || n.split(" ").some((w) => w.length > 4 && act.includes(w.replace(/s$/, ""))));
  });
}

export function formatMoney(n: number, currency: SalesGoals["currency"]) {
  return new Intl.NumberFormat(currency === "CHF" ? "fr-CH" : "fr-FR", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
}

/** Date de paiement d'une facture (ou, pour les anciennes, sa dernière modification). */
export const paidOn = (d: Doc) => d.data.paidAt ?? d.updatedAt;
/** Date d'envoi d'un document (ou, pour les anciens, sa date d'émission). */
export const sentOn = (d: Doc) => d.data.sentAt ?? d.data.issuedAt ?? d.createdAt;

/**
 * Taux réellement obtenus sur les 90 derniers jours. Un taux n'est retenu que s'il repose sur assez de cas,
 * sinon le taux indiqué dans l'objectif est gardé.
 */
export function realRates(calls: { at: string; result: string }[], docs: Doc[], configured: GoalRates, since: string) {
  const recent = calls.filter((c) => c.at >= since);
  const rdv = recent.filter((c) => c.result === "RDV fixé").length;
  const quotes = docs.filter((d) => d.kind === "devis" && d.status !== "brouillon" && sentOn(d) >= since);
  const decided = quotes.filter((d) => d.status === "accepte" || d.status === "refuse");
  const won = decided.filter((d) => d.status === "accepte").length;
  const clamp = (n: number) => Math.min(95, Math.max(2, Math.round(n)));
  const pick = (enough: boolean, value: number, fallback: number) => (enough ? { value: clamp(value), real: true } : { value: fallback, real: false });
  return {
    contactToRdv: pick(recent.length >= 40 && rdv > 0, (rdv / recent.length) * 100, configured.contactToRdv),
    rdvToQuote: pick(rdv >= 6 && quotes.length > 0, (quotes.length / rdv) * 100, configured.rdvToQuote),
    quoteToSale: pick(decided.length >= 5, (won / decided.length) * 100, configured.quoteToSale),
  };
}

/** Pourquoi un prospect est recommandé, et son score (plus haut = à appeler d'abord). */
export function recommend(p: Prospect, g: SalesGoals | null) {
  const why: string[] = [];
  let score = 0;
  const add = (points: number, reason?: string) => {
    score += points;
    if (reason) why.push(reason);
  };
  // Les commerces enregistrés depuis l'explorateur n'ont pas de site, ou un site à refaire.
  if (!p.website) add(5, "Pas de site");
  else add(3, "Site à moderniser");
  if (p.phone) add(2);
  if (p.priority === "haute") add(2, "Priorité haute");
  else if (p.priority === "moyenne") add(1);
  if (g?.cities.some((c) => sameCity(c, p.city))) add(2, p.city);
  if (g?.trades.length && tradeMatches(p, g.trades)) add(2, p.activity);
  return { score, why };
}

/** Où en est le mois : encaissé (factures payées, hors taxes) et montant attendu à cette date pour tenir le rythme. */
export function monthProgress(docs: Doc[], monthly: number, today: string) {
  const month = today.slice(0, 7);
  const paidMonth = docs.filter((d) => d.kind === "facture" && d.status === "paye" && paidOn(d).slice(0, 7) === month);
  const cash = paidMonth.reduce((s, d) => s + totals(d.data).ht, 0);
  const days = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  return { paidMonth, cash, expected: Math.round((monthly * Number(today.slice(8, 10))) / days) };
}
