import "server-only";
import { businessPhotos } from "../providers/google-photos";
import { pexelsPhotos } from "../providers/pexels";
import { scanWebsite } from "../providers/presence";
import type { Repo } from "../store/types";
import type { Prospect, SiteContent, TemplateId } from "../types";
import { starterContent } from "./content";
import { fourFormats, hashSeed } from "./style";

const TEMPLATES: TemplateId[] = ["restaurant", "coiffure", "artisan"];

/**
 * Photos d'un site, de la plus personnelle à la plus générale : la fiche Google du commerce,
 * les images de son propre site, puis une banque d'images triée selon son métier.
 * (La bibliothèque interne ne sert plus que s'il n'y a rien d'autre.)
 */
export async function sitePhotos(repo: Repo, prospect: Prospect, seed: number): Promise<string[]> {
  let own = prospect.presence?.photos ?? [];
  // Site jamais analysé : on le lit maintenant, et on garde le résultat sur la fiche.
  if (!prospect.fictitious && prospect.website && !prospect.presence?.checkedAt) {
    const found = await scanWebsite(prospect.website).catch(() => ({}) as Awaited<ReturnType<typeof scanWebsite>>);
    own = found.photos ?? [];
    await repo
      .updateProspect(prospect.id, { presence: { ...found, ...prospect.presence, platforms: [...(prospect.presence?.platforms ?? []), ...(found.platforms ?? [])], photos: own, checkedAt: new Date().toISOString() } })
      .catch(() => undefined);
  }
  const [google, stock] = await Promise.all([businessPhotos(prospect), pexelsPhotos(prospect.activity, prospect.trade, seed)]);
  return [...new Set([...google, ...own, ...stock])].slice(0, 12);
}

/**
 * Les quatre formats proposés pour un commerce. Le calcul est stable : la page de choix
 * et la création retrouvent les mêmes propositions.
 */
export async function siteFormats(repo: Repo, prospect: Prospect): Promise<{ template: TemplateId; contents: SiteContent[] }> {
  const template: TemplateId = TEMPLATES.includes(prospect.trade) ? prospect.trade : "artisan";
  const seed = hashSeed(`${prospect.name}|${prospect.address}|${prospect.city}|${prospect.id}`);
  const [others, photos] = await Promise.all([repo.listSites().catch(() => []), sitePhotos(repo, prospect, seed)]);
  // Jamais le même habillage que les sites déjà créés dans cet espace.
  const taken = others.flatMap((x) => (x.content.style ? [x.content.style] : []));
  const titles = new Set<string>();
  const contents = fourFormats(template, seed, taken).map((style) => {
    // Chaque format a sa propre accroche : on avance la graine tant qu'elle répète une accroche déjà proposée.
    let c = starterContent(template, prospect, { seed: style.seed, style, photos });
    for (let k = 1; k < 12 && titles.has(c.title); k++) c = starterContent(template, prospect, { seed: (style.seed + k * 7919) >>> 0, style, photos });
    titles.add(c.title);
    return c;
  });
  return { template, contents };
}
