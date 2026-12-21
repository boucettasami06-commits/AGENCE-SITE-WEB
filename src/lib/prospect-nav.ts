/**
 * Navigation entre la liste des prospects et leurs fiches : la liste retient ses filtres, sa position et l'ordre
 * exact de ses lignes (pour la session de l'onglet), la fiche s'en sert pour « Retour aux prospects » et « Prospect suivant ».
 */
export const FILTERS_KEY = "dv-prospects-filtres";
export const ORDER_KEY = "dv-prospects-ordre";
export const SCROLL_KEY = "dv-prospects-defilement";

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

/** Prospect qui suit celui-ci dans la liste telle qu'elle était affichée (ordre et filtres actifs). */
export function neighbours(id: string): { next: string | null; index: number; total: number } | null {
  const order = readSession<string[]>(ORDER_KEY);
  if (!order?.length) return null;
  const index = order.indexOf(id);
  if (index < 0) return null;
  return { next: order[index + 1] ?? null, index, total: order.length };
}
