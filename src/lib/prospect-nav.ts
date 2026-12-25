/**
 * Navigation entre la liste des prospects et leurs fiches : la liste retient son adresse (page, filtres, recherche, tri),
 * sa position et l'ordre exact de ses lignes (pour la session de l'onglet) ; la fiche s'en sert pour « Retour aux prospects »
 * et « Prospect suivant ».
 */
export const FILTERS_KEY = "dv-prospects-filtres";
export const ORDER_KEY = "dv-prospects-ordre";
export const SCROLL_KEY = "dv-prospects-defilement";
/** Liste affichée : son adresse, la position de sa première ligne dans les résultats, le total et l'adresse de la page suivante. */
export const LIST_KEY = "dv-prospects-liste";
type ListState = { href: string; offset: number; total: number; nextHref: string | null };

export function readSession<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/** Prospect qui suit celui-ci dans la page de liste telle qu'elle était affichée (ordre, filtres et page actifs). */
export function neighbours(id: string): { next: string | null; index: number; total: number; nextPage: string | null } | null {
  const order = readSession<string[]>(ORDER_KEY);
  if (!order?.length) return null;
  const i = order.indexOf(id);
  if (i < 0) return null;
  const list = readSession<ListState>(LIST_KEY);
  const next = order[i + 1] ?? null;
  return { next, index: (list?.offset ?? 0) + i, total: Math.max(list?.total ?? 0, order.length), nextPage: next ? null : (list?.nextHref ?? null) };
}

/** Adresse de la liste telle qu'on l'a quittée (même page, mêmes filtres, même recherche, même tri). */
export function listReturn(): string {
  const href = readSession<ListState>(LIST_KEY)?.href;
  if (!href || !href.startsWith("/app/prospects")) return "/app/prospects";
  return `${href}${href.includes("?") ? "&" : "?"}retour=1`;
}
