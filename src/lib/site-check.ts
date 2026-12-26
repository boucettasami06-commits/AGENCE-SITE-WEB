import { socialPresence, webState, WEB_LABEL } from "./prospect-scope";
import type { Prospect } from "./types";

/**
 * Version de la méthode de vérification des sites. L'augmenter fait repasser toutes les fiches du CRM, en arrière-plan :
 * 2 = recherche élargie (nom raccourci, enseigne, e-mail), réparation des adresses mortes, seconds essais.
 * 3 = site possible à confirmer (nom proche, même ville, sans preuve), page de l'établissement pour les enseignes.
 */
export const SITE_CHECK_VERSION = 3;

const reachable = (p: Prospect) => Boolean(p.phone || (p.address && p.postalCode));

/**
 * La vérification du site d'un prospect reste à faire : fiche jamais passée par la méthode actuelle (avec ou sans site),
 * ou sans site connu et jamais recherché. Il faut de quoi vérifier : une adresse de site, un numéro ou une adresse postale.
 */
export const needsSiteCheck = (p: Prospect, google = false) =>
  !p.fictitious &&
  ((p.presence.siteV ?? 1) < SITE_CHECK_VERSION
    ? Boolean(p.website) || reachable(p)
    : !p.website && reachable(p) && (!p.presence.siteCheck || (google && !p.presence.siteCheck.google && !p.presence.siteCheck.manual)));

/**
 * Libellé de l'absence de site : « Aucun site officiel trouvé » seulement après une recherche aboutie,
 * sinon « Site à vérifier » (pas encore recherché, recherche interrompue ou erreur du fournisseur).
 * Une page Instagram ou Facebook est signalée comme présence sociale, pas comme site.
 */
export const noSiteLabel = (p: Prospect) => {
  const base = p.presence.siteCheck?.maybe ? "Site possible, à confirmer" : webState(p) === "aucun" ? "Aucun site officiel trouvé" : WEB_LABEL.a_verifier;
  const social = socialPresence(p);
  return social.length ? `${base} · présence sociale (${social.join(", ")})` : base;
};
