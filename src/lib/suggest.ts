/** Suggestions de fiches par leurs premières lettres : motifs de recherche et classement, sans dépendance. */

const VARIANTS: Record<string, string> = { a: "aàâä", e: "eéèêë", i: "iîï", o: "oôö", u: "uùûü", c: "cç", y: "yÿ", n: "nñ" };

/** Minuscules, sans accents. */
export const plain = (v: string | null | undefined) => (v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Ce que l'utilisateur a tapé, prêt à comparer : sans accents, espaces réduits, 60 caractères au plus. */
export const suggestQuery = (raw: string) => plain(String(raw ?? "")).replace(/\s+/g, " ").trimStart().slice(0, 60);

/** Une lettre du motif : celles qui peuvent porter un accent deviennent « n'importe quel caractère » (le tri final tranche). */
const loose = (c: string) => (VARIANTS[c] || /[%_\\"*]/.test(c) ? "_" : c);

/**
 * Motifs `ilike` pour retrouver les noms qui commencent par le texte (`starts`), puis ceux où il apparaît ailleurs (`inside`).
 * La première lettre est déclinée avec ses accents (« e » → e, é, è, ê, ë) pour ne pas ramener tout le fichier.
 */
export function suggestPatterns(raw: string): { starts: string[]; inside: string[] } {
  const q = suggestQuery(raw).trimEnd();
  if (!q) return { starts: [], inside: [] };
  const first = [...(VARIANTS[q[0]] ?? (/[%_\\"*]/.test(q[0]) ? "_" : q[0]))];
  const rest = [...q.slice(1)].map(loose).join("");
  const starts = first.map((f) => `${f}${rest}%`);
  // Une seule lettre : le début d'un mot du nom (« b » → « Le Barresto ») ; au-delà, n'importe où dans le nom.
  const inside = q.length === 1 ? first.flatMap((f) => [`% ${f}%`, `%'${f}%`, `%’${f}%`, `%-${f}%`]) : [`%${[...q].map(loose).join("")}%`];
  return { starts, inside };
}

/**
 * Classe les fiches : d'abord les noms qui commencent par le texte, puis ceux dont un mot commence par lui,
 * puis ceux qui le contiennent (à partir de deux lettres) ; par ordre alphabétique dans chaque groupe. Les autres sont écartées.
 */
export function rankSuggestions<T extends { id: string; name: string }>(rows: T[], raw: string, limit = 10): T[] {
  const q = suggestQuery(raw).trimEnd();
  if (!q) return [];
  const seen = new Set<string>();
  const scored: { row: T; tier: number; name: string }[] = [];
  for (const row of rows) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    const name = plain(row.name).replace(/\s+/g, " ").trim();
    const tier = name.startsWith(q) ? 0 : name.split(/[^a-z0-9]+/).some((w) => w.startsWith(q)) || new RegExp(`[^a-z0-9]${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(name) ? 1 : q.length >= 2 && name.includes(q) ? 2 : -1;
    if (tier >= 0) scored.push({ row, tier, name });
  }
  return scored.sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name, "fr")).slice(0, limit).map((s) => s.row);
}
