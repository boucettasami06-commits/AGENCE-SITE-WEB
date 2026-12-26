/**
 * Offre de lancement sur le premier mois : une seule source pour le taux et les bornes de campagne.
 *
 * Pro uniquement : 49 € le premier mois au lieu de 59 € (−17 %, arrondi à l'euro). Starter et Business gardent leur prix.
 *
 * Active par défaut. Bornes facultatives, en variables d'environnement Vercel (puis redéploiement) :
 *   PROMO_DEBUT / PROMO_FIN au format AAAA-MM-JJ (jours inclus, heure de Paris) ou en date ISO complète ;
 *   PROMO_ACTIVE=0 pour la couper. Hors période, les tarifs habituels reviennent d'eux-mêmes.
 */
export const LAUNCH_OFFER = {
  label: "Offre de lancement",
  /** Réduction sur le premier mois de l'abonnement, en pourcentage. */
  percent: 17,
  /** Offres concernées : Pro uniquement. */
  plans: ["pro"],
} as const;

export interface Promo {
  label: string;
  percent: number;
  /** Bornes de la campagne (ISO), si elles sont fixées. */
  start: string | null;
  end: string | null;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Date de campagne : un jour seul est compris en heure de Paris. */
function parse(value: string | undefined, edge: "start" | "end"): Date | null | "invalid" {
  const v = value?.trim();
  if (!v) return null;
  const d = new Date(DAY.test(v) ? `${v}T${edge === "start" ? "00:00:00" : "23:59:59"}+01:00` : v);
  return Number.isNaN(d.getTime()) ? "invalid" : d;
}

/** Offre en cours, ou null (coupée, date invalide, ou en dehors de la période). Côté serveur uniquement. */
export function activePromo(now = new Date(), env: Record<string, string | undefined> = process.env): Promo | null {
  if (env.PROMO_ACTIVE === "0") return null;
  const start = parse(env.PROMO_DEBUT, "start");
  const end = parse(env.PROMO_FIN, "end");
  if (start === "invalid" || end === "invalid") return null;
  if ((start && now < start) || (end && now > end)) return null;
  return { label: LAUNCH_OFFER.label, percent: LAUNCH_OFFER.percent, start: start?.toISOString() ?? null, end: end?.toISOString() ?? null };
}

/** L'offre de lancement si elle concerne cette offre, sinon null. */
export const promoFor = <T extends Pick<Promo, "percent">>(promo: T | null, planId: string): T | null => (promo && (LAUNCH_OFFER.plans as readonly string[]).includes(planId) ? promo : null);

/** Prix du premier mois (centimes), arrondi à l'euro : 5900 → 4900 pour 17 %. */
export const firstMonthCents = (cents: number, promo: Pick<Promo, "percent"> | null) =>
  promo ? Math.round((cents * (100 - promo.percent)) / 10000) * 100 : cents;

/** Dernier jour de la campagne, en clair (« 31 janvier »), si une fin est fixée. */
export const promoEndLabel = (promo: Promo) =>
  promo.end ? new Date(promo.end).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" }) : null;
