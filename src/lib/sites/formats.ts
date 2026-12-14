import "server-only";
import { businessPhotos } from "../providers/google-photos";
import type { Repo } from "../store/types";
import type { Prospect, SiteContent, TemplateId } from "../types";
import { starterContent } from "./content";
import { fourFormats, hashSeed } from "./style";

const TEMPLATES: TemplateId[] = ["restaurant", "coiffure", "artisan"];

/**
 * Les quatre formats proposés pour un commerce. Le calcul est stable : la page de choix
 * et la création retrouvent les mêmes propositions.
 */
export async function siteFormats(repo: Repo, prospect: Prospect): Promise<{ template: TemplateId; contents: SiteContent[] }> {
  const template: TemplateId = TEMPLATES.includes(prospect.trade) ? prospect.trade : "artisan";
  const [others, photos] = await Promise.all([repo.listSites().catch(() => []), businessPhotos(prospect)]);
  const seed = hashSeed(`${prospect.name}|${prospect.address}|${prospect.city}|${prospect.id}`);
  // Jamais le même habillage que les sites déjà créés dans cet espace.
  const taken = others.flatMap((x) => (x.content.style ? [x.content.style] : []));
  return { template, contents: fourFormats(template, seed, taken).map((style) => starterContent(template, prospect, { seed: style.seed, style, photos })) };
}
