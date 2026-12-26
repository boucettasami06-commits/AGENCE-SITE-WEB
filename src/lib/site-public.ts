import "server-only";
import { supabaseEnabled } from "./config";
import { localCountView, localSiteLegal, localSubmitRequest } from "./store/local";
import { supabaseCountView, supabaseSiteLegal, supabaseSubmitRequest } from "./store/supabase";
import { supabasePublic } from "./supabase/server";
import type { RequestInput } from "./site-request";
import type { SiteLegal } from "./types";

/**
 * Ce qu'un site public écrit ou lit sans compte : la demande d'un visiteur, les mentions légales, le compteur d'ouvertures.
 * Les écritures passent par le serveur avec la clé des tâches de fond : rien n'est ouvert directement au navigateur.
 */
const KEY = () => process.env.DOMAIN_SWEEP_KEY ?? "";

/** Enregistre la demande pour le compte qui gère le site ; faux si le site n'est pas en ligne ou si l'enregistrement échoue. */
export async function storeSiteRequest(slug: string, input: RequestInput, mailed: boolean): Promise<boolean> {
  try {
    if (!supabaseEnabled()) return await localSubmitRequest(slug, input, mailed);
    if (!KEY()) return false;
    return await supabaseSubmitRequest(supabasePublic(), KEY(), slug, input, mailed);
  } catch {
    return false;
  }
}

/** Mentions légales d'un site en ligne ; null si le site n'est pas en ligne. */
export async function siteLegalFor(slug: string): Promise<SiteLegal | null> {
  try {
    return supabaseEnabled() ? await supabaseSiteLegal(supabasePublic(), slug) : await localSiteLegal(slug);
  } catch {
    return null;
  }
}

/** Compte une ouverture ; ne lève jamais. */
export async function countSiteView(slug: string): Promise<void> {
  try {
    if (!supabaseEnabled()) return await localCountView(slug);
    if (KEY()) await supabaseCountView(supabasePublic(), KEY(), slug);
  } catch {
    /* un compteur manqué ne doit jamais gêner la page */
  }
}
