import type { Trade } from "./types";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

const KEYWORDS: Record<Trade, string[]> = {
  restaurant: ["restau", "resto", "pizz", "crep", "bistro", "brasserie", "cafe", "bar", "burger", "kebab", "sushi", "traiteur", "boulang", "snack", "cuisine", "table"],
  coiffure: ["coiff", "barb", "salon", "hair", "esthet", "beaute"],
  artisan: ["artisan", "plomb", "electric", "menuis", "peint", "serrur", "chauffag", "carrel", "charpent", "macon", "couvreur", "renov", "batiment", "depann"],
};

/** Devine le métier Devanto (et donc le modèle de site) à partir d'un texte libre. */
export function guessTrade(text: string): Trade | null {
  const t = norm(text);
  if (!t) return null;
  if (t === "restaurant" || t === "coiffure" || t === "artisan") return t;
  // La coiffure et les artisans d'abord : « barbier » contient « bar », « tabac » aussi.
  for (const trade of ["coiffure", "artisan", "restaurant"] as Trade[]) {
    if (KEYWORDS[trade].some((k) => (k === "bar" || k === "table" ? new RegExp(`\\b${k}s?\\b`).test(t) : t.includes(k)))) return trade;
  }
  return null;
}

/** Le texte saisi correspond-il à cette activité ? (« barbier » ↔ « Barbier », « pizza » ↔ « Pizzeria ») */
export function activityMatches(text: string, activity: string) {
  const t = norm(text).replace(/s$/, "");
  const a = norm(activity);
  if (t.length < 3) return false;
  const stem = t.slice(0, Math.max(4, t.length - 2));
  return a.includes(stem) || t.includes(a.slice(0, Math.max(4, a.length - 2)));
}

export const isAllTrades = (text: string) => ["", "tous", "tout", "tous les metiers"].includes(norm(text));
