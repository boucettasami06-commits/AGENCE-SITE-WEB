import { ownSite } from "./site-category";
import type { Business, Presence, SiteStatus } from "./types";

/**
 * Recherche du site d'un commerce affiché dans l'explorateur, avant de le dire « sans site ».
 * - « trouve » : un site à lui, prouvé (son numéro ou son adresse figurent sur la page) ;
 * - « aucun » : aucune des adresses plausibles n'est son site ;
 * - « possible » : un site au nom proche dans la même ville, sans preuve — à confirmer ;
 * - « incertain » : la recherche n'a pas pu aboutir (réseau), rien n'est conclu.
 */
export type SiteLookup =
  | { state: "trouve"; website: string; siteStatus: SiteStatus; siteIssues: string[]; evidence: string; replaced?: string; /** Numéro affiché sur son site (lien d'appel). */ phone?: string }
  | { state: "aucun"; tried: number; dead?: string }
  | { state: "possible"; url: string; note: string; tried: number }
  | { state: "incertain" };

/** Ce que le serveur a besoin de savoir d'un commerce pour chercher son site. */
export interface LookupInput {
  id: string;
  name: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string | null;
  /** Adresse enregistrée qui ne répond plus (null : aucun site connu). */
  website: string | null;
  country: string;
}

/** Début du message de l'analyse rapide quand le nom de domaine enregistré n'existe pas. */
export const DEAD_DOMAIN = "L'adresse enregistrée ne mène à aucun site";

const host = (url: string) => {
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/**
 * Pourquoi ce commerce doit être vérifié : « sans » (aucun site à lui connu), « morte » (son adresse enregistrée
 * ne mène nulle part) ; null s'il n'y a rien à vérifier (site en place, commerce fictif, ou rien pour le reconnaître).
 */
export function lookupReason(b: Business): "sans" | "morte" | null {
  if (b.fictitious || b.source === "demo") return null;
  if (!b.phone && !(b.address && (b.postalCode || b.city))) return null;
  if (!b.website || !ownSite(b.website)) return "sans";
  return b.siteIssues.some((s) => s.startsWith(DEAD_DOMAIN)) ? "morte" : null;
}

export function lookupInput(b: Business): LookupInput {
  return {
    id: b.externalId,
    name: b.name,
    address: b.address,
    postalCode: b.postalCode,
    city: b.city,
    phone: b.phone,
    website: lookupReason(b) === "morte" ? b.website : null,
    country: b.countryCode ?? "fr",
  };
}

/** Le commerce tel qu'il doit être affiché une fois la recherche terminée. */
export function applyLookup(b: Business, r: SiteLookup, at = new Date().toISOString()): Business {
  if (r.state === "incertain") return b;
  const presence: Presence = { ...b.presence };
  // Une page Facebook ou Instagram enregistrée comme « site » reste connue comme présence sociale.
  if (b.website && !ownSite(b.website)) {
    const h = host(b.website);
    if (/(^|\.)(facebook|fb)\.com$/.test(h)) presence.facebook ??= b.website;
    else if (/(^|\.)instagram\.com$/.test(h)) presence.instagram ??= b.website;
  }
  if (r.state === "trouve") {
    presence.siteCheck = { at, found: r.website, evidence: r.evidence };
    // Commerce sans numéro connu : celui que son propre site affiche est repris, avec son origine.
    const phone = b.phone ?? r.phone ?? null;
    presence.origins = { ...presence.origins, website: "recherche", ...(!b.phone && r.phone && { phone: "site" as const }) };
    return { ...b, phone, website: r.website, siteStatus: r.siteStatus, siteIssues: r.siteIssues, presence };
  }
  presence.siteCheck = { at, found: null, tried: r.tried, ...(r.state === "possible" && { maybe: { url: r.url, note: r.note } }) };
  // « aucun » après une adresse morte : l'ancienne adresse n'est plus présentée comme son site.
  const keepSocial = b.website && !ownSite(b.website);
  return { ...b, website: keepSocial ? b.website : null, siteStatus: "aucun", siteIssues: [], presence };
}

/** Texte court sous la fiche, selon le résultat. */
export function lookupNote(r: SiteLookup | undefined): string | null {
  if (!r) return null;
  if (r.state === "trouve") {
    const phone = r.phone ? ` Numéro relevé sur son site : ${r.phone}.` : "";
    return (r.replaced ? `Son ancienne adresse (${r.replaced}) ne fonctionne plus ; son site est maintenant à cette adresse. ${r.evidence}` : `Site trouvé par Websolt. ${r.evidence}`) + phone;
  }
  if (r.state === "aucun") return r.dead ? `Son ancienne adresse (${r.dead}) ne mène plus à aucun site, et aucun autre site à son nom n'a été trouvé.` : r.tried ? `Aucun site trouvé : ${r.tried} adresses plausibles essayées, aucune ne montre son numéro ou son adresse.` : null;
  if (r.state === "possible") return `Site possible : ${host(r.url)}. ${r.note}`;
  return "La vérification de son site n'a pas pu aboutir (réseau). Elle sera refaite à la prochaine recherche.";
}
