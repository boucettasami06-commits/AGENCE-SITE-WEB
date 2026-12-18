/** Recherche d'un métier de la galerie. Module sans données : il sert aussi dans le navigateur. */
import type { CatalogTrade } from "./types";

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Ce que la galerie a besoin de savoir d'un métier (léger : envoyé au navigateur). */
export interface TradeCard {
  id: string;
  sector: string;
  name: string;
  keys: string[];
  business: string;
  city: string;
  accent: string;
}

export const tradeCard = (t: CatalogTrade): TradeCard => ({
  id: t.id,
  sector: t.sector,
  name: t.name,
  keys: [t.name, t.activity, ...t.synonyms].map(norm),
  business: t.business.name,
  city: t.business.city,
  accent: t.look.accent,
});

/** Recherche d'un métier par son nom ou un mot voisin (« sushi » → restaurant japonais). Du plus proche au plus lointain. */
export function searchTrades<T extends { name: string; keys: string[] }>(query: string, list: T[]): T[] {
  const q = norm(query);
  if (!q) return list;
  const words = q.split(" ");
  const score = (t: T) => {
    const name = norm(t.name);
    if (name === q || t.keys.includes(q)) return 100;
    if (name.startsWith(q)) return 80;
    if (t.keys.some((k) => k.startsWith(q))) return 70;
    if (t.keys.some((k) => k.includes(q) || (k.length >= 4 && q.includes(k)))) return 50;
    // Tous les mots tapés se retrouvent quelque part (« resto jap » → restaurant japonais).
    const hay = t.keys.join(" ");
    if (words.every((w) => w.length >= 3 && hay.includes(w.slice(0, Math.max(3, w.length - 1))))) return 30;
    return 0;
  };
  return list
    .map((t) => ({ t, s: score(t) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.t);
}
