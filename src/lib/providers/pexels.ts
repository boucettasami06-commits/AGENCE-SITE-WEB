import "server-only";
import type { Trade } from "../types";

/** Banque d'images Pexels (API officielle, gratuite) : activée par la variable PEXELS_API_KEY. */
export const pexelsEnabled = () => Boolean(process.env.PEXELS_API_KEY);

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
/** Mots de l'activité → recherche en anglais (les résultats y sont bien plus nombreux). */
const QUERIES: [RegExp, string][] = [
  [/barb/, "barber shop"], [/coiff|hair/, "hair salon"], [/esthet|beaute|institut/, "beauty salon"], [/ongl|manucur/, "nail salon"], [/massage|spa/, "massage spa"], [/tatou/, "tattoo studio"],
  [/pizz/, "pizzeria"], [/crep/, "creperie"], [/burger/, "burger restaurant"], [/sushi|japon/, "sushi restaurant"], [/boulang/, "bakery"], [/patiss/, "pastry shop"], [/cafe|coffee/, "coffee shop"], [/bistro|brasser|bouchon/, "french bistro"], [/traiteur/, "catering food"], [/restau|cuisine|table/, "restaurant interior"],
  [/plomb/, "plumber"], [/electric/, "electrician"], [/menuis|ebenist/, "woodworking carpenter"], [/peint/, "house painter"], [/serrur/, "locksmith"], [/macon/, "bricklayer construction"], [/couvr|toit/, "roofer"], [/carrel/, "tile installer"], [/paysag|jardin/, "landscaping garden"], [/chauffag|clim/, "heating technician"], [/garage|auto|mecan/, "car mechanic"],
  [/fleur/, "florist"], [/photo/, "photographer studio"], [/vign|cave/, "winery vineyard"], [/boutique|vetement/, "boutique store"], [/sport|coach|fitness/, "personal trainer gym"],
];
const BY_TRADE: Record<Trade, string> = { restaurant: "restaurant", coiffure: "hair salon", artisan: "craftsman workshop" };

export const pexelsQuery = (activity: string, trade: Trade) => QUERIES.find(([re]) => re.test(norm(activity)))?.[1] ?? BY_TRADE[trade];

const cache = new Map<string, { at: number; urls: string[] }>();

/**
 * Photos libres de droits correspondant au métier, différentes d'un commerce à l'autre
 * (la graine choisit la page de résultats et l'ordre). Liste vide sans clé ou en cas d'erreur.
 */
export async function pexelsPhotos(activity: string, trade: Trade, seed: number, count = 8): Promise<string[]> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return [];
  const query = pexelsQuery(activity, trade);
  const page = 1 + (seed % 5);
  const id = `${query}|${page}`;
  let hit = cache.get(id);
  if (!hit || Date.now() - hit.at > 6 * 3600e3) {
    try {
      const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=30&page=${page}&orientation=landscape`, { headers: { Authorization: key }, signal: AbortSignal.timeout(7000) });
      if (!res.ok) return [];
      const json = (await res.json()) as { photos?: { src?: { large2x?: string; large?: string } }[] };
      hit = { at: Date.now(), urls: (json.photos ?? []).flatMap((p) => (p.src?.large2x ?? p.src?.large ? [(p.src.large2x ?? p.src.large) as string] : [])) };
      cache.set(id, hit);
    } catch {
      return [];
    }
  }
  // Ordre propre au commerce : deux prospects du même métier n'ont pas les mêmes images en tête.
  const start = hit.urls.length ? seed % hit.urls.length : 0;
  return [...hit.urls.slice(start), ...hit.urls.slice(0, start)].slice(0, count);
}
