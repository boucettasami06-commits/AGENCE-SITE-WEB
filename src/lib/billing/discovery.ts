/**
 * Accès découverte (compte inscrit sans abonnement) : pages ouvertes. L'explorateur, la fiche du commerce et la création
 * de son site, les offres et le paiement, le compte, l'aide. Toute autre page de l'outil s'affiche floutée.
 */
const OPEN = [
  /^\/app\/explorer(\/|$)/,
  /^\/app\/prospects\/[^/]+(\/demo)?\/?$/,
  /^\/app\/modeles(\/|$)/,
  /^\/app\/sites\/[^/]+/,
  /^\/app\/abonnement/,
  /^\/app\/credits\/acheter/,
  /^\/app\/entreprise/,
  // Centre d'aide : toujours ouvert, abonnement ou non.
  /^\/app\/aide(\/|$)/,
  // Panneau de l'environnement bêta (la page vérifie elle-même qui peut l'ouvrir).
  /^\/app\/beta(\/|$)/,
];
export const discoveryOpen = (path: string) => OPEN.some((r) => r.test(path));
