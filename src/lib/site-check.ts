import type { Prospect } from "./types";

/** Le site d'un prospect reste à rechercher : aucun site connu, aucune recherche faite, et de quoi vérifier (numéro ou adresse). */
export const needsSiteCheck = (p: Prospect) => !p.fictitious && !p.website && !p.presence.siteCheck && Boolean(p.phone || (p.address && p.postalCode));

/** Libellé court de l'absence de site : établie par une recherche, ou pas encore vérifiée. */
export const noSiteLabel = (p: Prospect) => (p.fictitious || p.presence.siteCheck ? "Aucun site trouvé" : "Site à vérifier");
