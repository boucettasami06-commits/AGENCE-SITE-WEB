import type { SiteStatus, Trade } from "./types";

/**
 * Fourchette indicative du prix de vente d'un site vitrine, par famille de métiers.
 * Ce sont des repères de départ pour chiffrer une proposition, pas des prix constatés :
 * ajustez-les à votre marché dans ce fichier.
 */
const RANGES: Record<Trade, [number, number]> = {
  coiffure: [750, 1550],
  restaurant: [900, 1800],
  artisan: [1000, 2000],
};

export function estimatePrice(trade: Trade, status: SiteStatus): [number, number] | null {
  if (status === "correct") return null;
  const [min, max] = RANGES[trade];
  // Une refonte part d'un contenu existant : fourchette un peu plus basse.
  return status === "faible" ? [Math.round((min * 0.8) / 50) * 50, Math.round((max * 0.8) / 50) * 50] : [min, max];
}

export const euros = (n: number) => `${n.toLocaleString("fr-FR")} €`;
