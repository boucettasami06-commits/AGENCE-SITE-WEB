import { socialPresence, webState, WEB_LABEL } from "./prospect-scope";
import type { Prospect } from "./types";

/** Le site d'un prospect reste à rechercher : aucun site connu, aucune recherche faite, et de quoi vérifier (numéro ou adresse). */
export const needsSiteCheck = (p: Prospect, google = false) =>
  !p.fictitious && !p.website && Boolean(p.phone || (p.address && p.postalCode)) && (!p.presence.siteCheck || (google && !p.presence.siteCheck.google));

/**
 * Libellé de l'absence de site : « Aucun site officiel trouvé » seulement après une recherche aboutie,
 * sinon « Site à vérifier » (pas encore recherché, recherche interrompue ou erreur du fournisseur).
 * Une page Instagram ou Facebook est signalée comme présence sociale, pas comme site.
 */
export const noSiteLabel = (p: Prospect) => {
  const base = webState(p) === "aucun" ? "Aucun site officiel trouvé" : WEB_LABEL.a_verifier;
  const social = socialPresence(p);
  return social.length ? `${base} · présence sociale (${social.join(", ")})` : base;
};
