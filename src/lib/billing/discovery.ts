/**
 * Accès découverte (compte inscrit sans abonnement) : pages ouvertes. L'explorateur, la fiche du commerce et la création
 * de son site, les offres et le paiement, le compte. Toute autre page de l'outil s'affiche floutée.
 */
const OPEN = [
  /^\/app\/explorer(\/|$)/,
  /^\/app\/prospects\/[^/]+(\/demo)?\/?$/,
  /^\/app\/modeles(\/|$)/,
  /^\/app\/sites\/[^/]+/,
  /^\/app\/abonnement/,
  /^\/app\/offres(\/|$)/,
  /^\/app\/credits\/acheter/,
  /^\/app\/entreprise/,
  // Panneau de l'environnement bêta (la page vérifie elle-même qui peut l'ouvrir).
  /^\/app\/beta(\/|$)/,
];
export const discoveryOpen = (path: string) => OPEN.some((r) => r.test(path));
