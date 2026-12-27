import "server-only";
import { businessPhotos } from "../providers/google-photos";
import { pexelsPhotos } from "../providers/pexels";
import { platformPhotos, scanWebsite } from "../providers/presence";
import type { Repo } from "../store/types";
import type { Prospect, SiteContent, SiteFont, TemplateId } from "../types";
import { modelFor, starterContent } from "./content";
import { fourFormats, hashSeed } from "./style";

/**
 * Photos d'un site, de la plus personnelle à la plus générale : la fiche Google du commerce,
 * les photos de ses pages de réservation, les images de son propre site, puis une banque d'images triée selon son métier.
 * (La bibliothèque interne ne sert plus que s'il n'y a rien d'autre.)
 */
/** `googleFor` : compte au nom duquel les photos Google peuvent être demandées (jamais un compte de démonstration ou de test). */
export async function sitePhotos(repo: Repo, prospect: Prospect, seed: number, withStock = true, googleFor?: string | null): Promise<string[]> {
  let presence = prospect.presence ?? {};
  let own = presence.photos ?? [];
  if (!prospect.fictitious) {
    let changed = false;
    // Site jamais analysé : on le lit maintenant (liens vers ses réseaux et plateformes, grandes images).
    if (prospect.website && !presence.checkedAt) {
      const found = await scanWebsite(prospect.website).catch(() => ({}) as Awaited<ReturnType<typeof scanWebsite>>);
      const known = presence.platforms ?? [];
      presence = { ...found, ...presence, platforms: [...known, ...(found.platforms ?? []).filter((x) => !known.some((y) => y.name === x.name))], photos: found.photos ?? [] };
      own = presence.photos ?? [];
      changed = true;
    }
    // Ses pages de réservation : les photos qu'il y a publiées passent avant celles de son site.
    if (!presence.platformsChecked && presence.platforms?.length) {
      const lists = await Promise.all(presence.platforms.slice(0, 3).map((x) => platformPhotos(x.url).catch(() => [] as string[])));
      own = [...new Set([...lists.flat(), ...own])].slice(0, 12);
      presence = { ...presence, photos: own, platformsChecked: true };
      changed = true;
    }
    if (changed) await repo.updateProspect(prospect.id, { presence: { ...presence, checkedAt: new Date().toISOString() } }).catch(() => undefined);
  }
  // Pour un site issu d'un modèle, la banque d'images générale est inutile : le modèle apporte ses propres visuels.
  const [google, stock] = await Promise.all([googleFor ? businessPhotos(prospect, googleFor) : Promise.resolve([] as string[]), withStock ? pexelsPhotos(prospect.activity, prospect.trade, seed) : Promise.resolve([] as string[])]);
  return [...new Set([...google, ...own, ...stock])].slice(0, 12);
}

/** Les quatre formats d'un commerce, avec les photos données. Calcul stable : la page de choix et la création retrouvent les mêmes. */
async function buildFormats(repo: Repo, prospect: Prospect, photos: (seed: number) => Promise<string[]>): Promise<{ template: TemplateId; contents: SiteContent[] }> {
  // Le modèle suit le vrai métier du commerce (un fleuriste n'est pas un artisan du bâtiment, une boulangerie n'est pas un restaurant).
  const { template, kind } = modelFor(prospect);
  const seed = hashSeed(`${prospect.name}|${prospect.address}|${prospect.city}|${prospect.id}`);
  const [others, list] = await Promise.all([repo.listSites().catch(() => []), photos(seed)]);
  // Jamais le même habillage que les sites déjà créés dans cet espace.
  const taken = others.flatMap((x) => (x.content.style ? [x.content.style] : []));
  const titles = new Set<string>();
  const contents = fourFormats(template, seed, taken).map((style) => {
    // Chaque format a sa propre accroche : on avance la graine tant qu'elle répète une accroche déjà proposée.
    let c = starterContent(template, prospect, { seed: style.seed, style, photos: list, kind });
    for (let k = 1; k < 12 && titles.has(c.title); k++) c = starterContent(template, prospect, { seed: (style.seed + k * 7919) >>> 0, style, photos: list, kind });
    titles.add(c.title);
    return c;
  });
  return { template, contents };
}

/** Les quatre formats proposés pour un commerce, avec ses photos. */
export async function siteFormats(repo: Repo, prospect: Prospect, googleFor?: string | null): Promise<{ template: TemplateId; contents: SiteContent[] }> {
  return buildFormats(repo, prospect, (seed) => sitePhotos(repo, prospect, seed, true, googleFor));
}

/** Habillage d'un format : sa couleur, sa typographie et son accroche (sans chercher les photos). */
export interface FormatLook { index: number; color: string; font: SiteFont; title: string; intro: string }

export async function formatLook(repo: Repo, prospect: Prospect, index: number): Promise<FormatLook | null> {
  if (!Number.isInteger(index) || index < 0 || index > 3) return null;
  const { contents } = await buildFormats(repo, prospect, async () => []);
  const c = contents[index];
  return c?.style ? { index, color: c.style.color, font: c.style.font, title: c.title, intro: c.intro } : null;
}
