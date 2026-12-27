import type { ProspectQuery, ProspectRow } from "./prospect-page";
import type { Priority, ProspectStatus } from "./types";

/** Fiches montrées par colonne au premier affichage, puis à chaque « Afficher la suite ». */
export const PIPELINE_STEP = 12;

/** Ce qu'une carte du pipeline affiche : rien de plus ne voyage jusqu'au navigateur. */
export interface PipelineCard {
  id: string;
  name: string;
  activity: string;
  city: string;
  phone: string | null;
  status: ProspectStatus;
  priority: Priority;
  followUpDate: string | null;
  demo: boolean;
  fictitious: boolean;
  assignedTo: string | null;
}

export interface PipelineColumn {
  id: ProspectStatus;
  total: number;
  cards: PipelineCard[];
}

export const toCard = (p: ProspectRow): PipelineCard => ({
  id: p.id,
  name: p.name,
  activity: p.activity || "Autre",
  city: p.geo?.communeName || p.city || "",
  phone: p.phone,
  status: p.status,
  priority: p.priority,
  followUpDate: p.followUpDate,
  demo: Boolean(p.demo),
  fictitious: p.fictitious,
  assignedTo: p.assignedTo,
});

/** Requête d'une colonne : une étape, la recherche en cours, l'espace d'équipe, les plus récemment modifiés d'abord. */
export const columnQuery = (status: ProspectStatus, opts: { q: string; member: string | null; page: number }): ProspectQuery => ({
  status,
  q: opts.q.trim().slice(0, 80),
  city: "",
  activity: "",
  site: null,
  demo: null,
  priority: null,
  member: opts.member,
  ids: null,
  sort: "date",
  dir: "desc",
  page: Math.max(1, Math.floor(opts.page) || 1),
  size: PIPELINE_STEP,
});

/**
 * Déplace une carte d'une colonne à l'autre (en tête de la colonne d'arrivée) et ajuste les compteurs.
 * Sans effet si la carte n'est pas dans la colonne de départ ou si l'étape ne change pas.
 */
export function moveCard(columns: PipelineColumn[], id: string, to: ProspectStatus): PipelineColumn[] {
  const from = columns.find((c) => c.cards.some((k) => k.id === id));
  if (!from || from.id === to || !columns.some((c) => c.id === to)) return columns;
  const card = { ...from.cards.find((k) => k.id === id)!, status: to };
  return columns.map((c) =>
    c.id === from.id ? { ...c, total: Math.max(0, c.total - 1), cards: c.cards.filter((k) => k.id !== id) } : c.id === to ? { ...c, total: c.total + 1, cards: [card, ...c.cards] } : c,
  );
}

/**
 * Après une mise à jour venue du serveur : ses colonnes font foi, et les cartes déjà chargées au-delà de la
 * première tranche (« Afficher la suite ») restent affichées dans leur colonne.
 */
export function mergeColumns(server: PipelineColumn[], shown: PipelineColumn[]): PipelineColumn[] {
  const fresh = new Set(server.flatMap((c) => c.cards.map((k) => k.id)));
  return server.map((c) => {
    const extra = (shown.find((s) => s.id === c.id)?.cards ?? []).filter((k) => !fresh.has(k.id));
    return { ...c, cards: [...c.cards, ...extra].slice(0, Math.max(c.total, c.cards.length)) };
  });
}
