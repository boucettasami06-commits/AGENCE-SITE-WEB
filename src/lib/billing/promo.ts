/**
 * Offre de Noël : une seule source pour le taux et les dates de campagne.
 *
 * Dates : variables d'environnement PROMO_NOEL_DEBUT et PROMO_NOEL_FIN (Vercel → Settings → Environment Variables,
 * puis redéploiement), au format AAAA-MM-JJ (jours inclus, heure de Paris) ou en date ISO complète.
 * Tant que l'une des deux manque ou est invalide, la promotion est inactive et les tarifs habituels s'affichent.
 * Hors période (avant le début, après la fin), les tarifs habituels reviennent d'eux-mêmes.
 */
export const CHRISTMAS_OFFER = {
  label: "Offre de Noël",
  /** Réduction sur le premier mois de l'abonnement, en pourcentage. */
  percent: 20,
} as const;

export interface Promo {
  label: string;
  percent: number;
  /** Bornes de la campagne (ISO). */
  start: string;
  end: string;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Date de campagne : un jour seul est compris en heure de Paris (heure d'hiver, période de Noël). */
function parse(value: string | undefined, edge: "start" | "end"): Date | null {
  const v = value?.trim();
  if (!v) return null;
  const d = new Date(DAY.test(v) ? `${v}T${edge === "start" ? "00:00:00" : "23:59:59"}+01:00` : v);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Promotion en cours, ou null (dates absentes, invalides, ou en dehors de la période). Côté serveur uniquement. */
export function activePromo(now = new Date(), env: Record<string, string | undefined> = process.env): Promo | null {
  const start = parse(env.PROMO_NOEL_DEBUT, "start");
  const end = parse(env.PROMO_NOEL_FIN, "end");
  if (!start || !end || end <= start || now < start || now > end) return null;
  return { label: CHRISTMAS_OFFER.label, percent: CHRISTMAS_OFFER.percent, start: start.toISOString(), end: end.toISOString() };
}

/** Prix du premier mois (centimes), arrondi au centime : 2900 → 2320, 5900 → 4720, 9900 → 7920 pour 20 %. */
export const firstMonthCents = (cents: number, promo: Pick<Promo, "percent"> | null) =>
  promo ? Math.round((cents * (100 - promo.percent)) / 100) : cents;

/** Dernier jour de la campagne, en clair (« 31 décembre »). */
export const promoEndLabel = (promo: Promo) =>
  new Date(promo.end).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });
