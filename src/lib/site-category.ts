import { platformOf } from "./platforms";
import type { SiteStatus } from "./types";

/**
 * Les deux familles de prospection : commerces sans site internet à eux, et commerces qui en ont un.
 * Une page Facebook, Instagram, un annuaire ou une plateforme de réservation n'est pas un site à soi.
 */
export type SiteCategory = "sans" | "avec";

/** Réseaux sociaux, annuaires et plateformes : une adresse chez eux n'est pas un site propre au commerce. */
export const NOT_OWN_SITE = /(^|\.)(facebook|fb|instagram|linktr|tiktok|x|twitter|linkedin|youtube|pagesjaunes|tripadvisor|thefork|lafourchette|planity|booking)\.[a-z.]+$/i;

/** L'adresse est-elle un site propre au commerce (et non une page sur un réseau, un annuaire ou une plateforme) ? */
export function ownSite(raw: string | null | undefined): boolean {
  if (!raw) return false;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return !NOT_OWN_SITE.test(url.hostname) && !platformOf(url.href);
  } catch {
    return false;
  }
}

/** Famille d'un commerce : « sans » quand aucun site propre n'est connu, « avec » sinon. */
export function siteCategory(b: { website?: string | null; siteStatus?: SiteStatus }): SiteCategory {
  return b.siteStatus === "aucun" || !ownSite(b.website) ? "sans" : "avec";
}

/** État du site pour l'affichage : un commerce sans site propre est traité comme « aucun site ». */
export const effectiveStatus = (b: { website?: string | null; siteStatus: SiteStatus }): SiteStatus => (siteCategory(b) === "sans" ? "aucun" : b.siteStatus);

export const CATEGORY_LABEL: Record<SiteCategory, string> = { sans: "Sans site internet", avec: "Avec site internet" };
