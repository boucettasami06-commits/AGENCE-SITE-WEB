import { socialPresence, webState, WEB_LABEL } from "./prospect-scope";
import type { Prospect } from "./types";

/**
 * Version de la méthode de vérification des sites. L'augmenter fait repasser toutes les fiches du CRM, en arrière-plan :
 * 2 = recherche élargie (nom raccourci, enseigne, e-mail), réparation des adresses mortes, seconds essais.
 * 3 = site possible à confirmer (nom proche, même ville, sans preuve), page de l'établissement pour les enseignes.
 */
export const SITE_CHECK_VERSION = 3;

const reachable = (p: Prospect) => Boolean(p.phone || (p.address && p.postalCode));

/** Sans numéro, et sa fiche Google n'a pas encore été consultée : une recherche Google est utile (si elle est activée). */
export const needsGooglePhone = (p: Prospect) => !p.fictitious && !p.phone && !p.presence.phoneCheck && Boolean(p.name && p.city);

/** La vérification du site lui-même reste à faire (sources gratuites). */
export const needsSiteOnly = (p: Prospect) =>
  !p.fictitious &&
  ((p.presence.siteV ?? 1) < SITE_CHECK_VERSION ? Boolean(p.website) || reachable(p) : !p.website && reachable(p) && !p.presence.siteCheck);

/**
 * Une vérification reste à faire pour ce prospect : son site (fiche jamais passée par la méthode actuelle, ou sans site
 * connu et jamais recherché), ou, quand Google est activé, son numéro s'il n'en a toujours pas après les sources gratuites.
 */
export const needsSiteCheck = (p: Prospect, google = false) => needsSiteOnly(p) || (google && needsGooglePhone(p));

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
