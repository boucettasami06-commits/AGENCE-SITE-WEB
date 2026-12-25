import { sortDemos } from "./store/sort-demos";
import { STATUSES, type Priority, type Prospect, type ProspectStatus, type Site } from "./types";

/**
 * Liste des prospects, page par page : la base filtre, trie, compte et pagine ; le navigateur ne reçoit que la page affichée.
 * Tout l'état de la liste (filtres, recherche, tri, page) vit dans l'adresse : on le retrouve tel quel en revenant d'une fiche.
 */
export const PAGE_SIZES = [25, 50, 100] as const;
export const SORTS = [
  { id: "date", label: "Date d'ajout", dir: "desc", asc: "Plus anciens d'abord", desc: "Plus récents d'abord" },
  { id: "nom", label: "Nom de l'entreprise", dir: "asc", asc: "A → Z", desc: "Z → A" },
  { id: "ville", label: "Ville", dir: "asc", asc: "A → Z", desc: "Z → A" },
  { id: "metier", label: "Métier", dir: "asc", asc: "A → Z", desc: "Z → A" },
  { id: "statut", label: "Statut commercial", dir: "asc", asc: "Du premier au dernier statut", desc: "Du dernier au premier statut" },
  { id: "site", label: "Site internet", dir: "desc", asc: "Sans site d'abord", desc: "Avec site d'abord" },
  { id: "demo", label: "Démo", dir: "desc", asc: "Sans démo d'abord", desc: "Avec démo d'abord" },
] as const;
export type ProspectSort = (typeof SORTS)[number]["id"];
/** Une étape, ou un groupe : en cours (ni signé ni refusé), jamais contactés, échanges en cours. */
export type StatusFilter = ProspectStatus | "en_cours" | "jamais" | "actifs";
export const STATUS_GROUPS: Record<"en_cours" | "jamais" | "actifs", { label: string; match: (s: ProspectStatus) => boolean }> = {
  en_cours: { label: "En cours (ni signés ni refusés)", match: (s) => s !== "client" && s !== "pas_interesse" },
  jamais: { label: "Jamais contactés", match: (s) => s === "nouveau" || s === "a_contacter" },
  actifs: { label: "Échanges en cours", match: (s) => ["r1", "r2", "rdv", "r3", "a_relancer"].includes(s) },
};

export type ProspectQuery = {
  status: StatusFilter | null;
  q: string;
  city: string;
  activity: string;
  site: "avec" | "sans" | null;
  demo: "avec" | "sans" | null;
  priority: Priority | null;
  /** Espace d'équipe : un membre, « aucun » (non attribués) ou null (tous). */
  member: string | null;
  /** Sélection imposée (prospects confirmés pour un modèle de la galerie). */
  ids: string[] | null;
  sort: ProspectSort;
  dir: "asc" | "desc";
  page: number;
  size: number;
};
export type ProspectRow = Prospect & { demo: { id: string; slug: string; published: boolean } | null };
export type Facet = { label: string; n: number };
export type ProspectPage = {
  rows: ProspectRow[];
  /** Résultats avec tous les filtres. */
  total: number;
  /** Tous les prospects du compte, hors filtres. */
  crm: number;
  pendingGeo: number;
  /** Par étape, tous les autres filtres appliqués. */
  statuses: Partial<Record<ProspectStatus, number>>;
  cities: Facet[];
  activities: Facet[];
  /** Par membre de l'équipe (« aucun » : non attribués). */
  members: Record<string, number>;
};

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const defaultDir = (sort: ProspectSort) => SORTS.find((s) => s.id === sort)!.dir;

/** Lit l'état de la liste dans l'adresse (valeurs inconnues ignorées). */
export function parseQuery(sp: Params): ProspectQuery {
  const statut = one(sp.statut);
  const sort = (SORTS.find((s) => s.id === one(sp.tri))?.id ?? "date") as ProspectSort;
  const ordre = one(sp.ordre);
  const size = Number(one(sp.par));
  const page = Math.floor(Number(one(sp.page)));
  const choice = (v: string) => (v === "avec" || v === "sans" ? v : null);
  const prio = one(sp.priorite);
  return {
    status: statut in STATUS_GROUPS || STATUSES.some((s) => s.id === statut) ? (statut as StatusFilter) : null,
    q: one(sp.q).trim().slice(0, 80),
    city: one(sp.ville).trim().slice(0, 80),
    activity: one(sp.metier).trim().slice(0, 80),
    site: choice(one(sp.site)),
    demo: choice(one(sp.demo)),
    priority: prio === "haute" || prio === "moyenne" || prio === "basse" ? prio : null,
    member: null,
    ids: null,
    sort,
    dir: ordre === "asc" || ordre === "desc" ? ordre : defaultDir(sort),
    page: Number.isFinite(page) && page >= 1 ? Math.min(page, 100_000) : 1,
    size: (PAGE_SIZES as readonly number[]).includes(size) ? size : 25,
  };
}

/** Adresse de la liste pour cet état (les valeurs par défaut sont omises). « extra » : paramètres conservés tels quels. */
export function listHref(q: ProspectQuery, extra: Record<string, string | null | undefined> = {}) {
  const p = new URLSearchParams();
  if (q.status) p.set("statut", q.status);
  if (q.q) p.set("q", q.q);
  if (q.city) p.set("ville", q.city);
  if (q.activity) p.set("metier", q.activity);
  if (q.site) p.set("site", q.site);
  if (q.demo) p.set("demo", q.demo);
  if (q.priority) p.set("priorite", q.priority);
  for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v);
  if (q.sort !== "date") p.set("tri", q.sort);
  if (q.dir !== defaultDir(q.sort)) p.set("ordre", q.dir);
  if (q.size !== 25) p.set("par", String(q.size));
  if (q.page > 1) p.set("page", String(q.page));
  const s = p.toString();
  return s ? `/app/prospects?${s}` : "/app/prospects";
}

/** Numéros de pages à afficher : la première, la dernière, la page courante et ses voisines ; 0 = points de suspension. */
export function pageNumbers(page: number, last: number): number[] {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
  const keep = new Set([1, 2, last - 1, last, page - 1, page, page + 1].filter((n) => n >= 1 && n <= last));
  if (page <= 3) [3, 4].forEach((n) => keep.add(n));
  if (page >= last - 2) [last - 2, last - 3].forEach((n) => keep.add(n));
  const list = [...keep].sort((a, b) => a - b);
  return list.flatMap((n, i) => (i > 0 && n - list[i - 1] > 1 ? [0, n] : [n]));
}

const cityOf = (p: Prospect) => (p.geo?.communeName?.trim() || p.city.trim());
const activityOf = (p: Prospect) => p.activity.trim() || "Autre";
const hasSite = (p: Prospect) => Boolean(p.website?.trim());

/** Même calcul que la fonction de la base, en mémoire : serveur local sans base, et référence pour les tests. */
export function pageOf(all: Prospect[], sites: Site[], q: ProspectQuery, opts: { hideFictitious?: boolean } = {}): ProspectPage {
  const scope = opts.hideFictitious ? all.filter((p) => !p.fictitious) : all;
  const demos = new Map<string, Site[]>();
  sites.forEach((s) => demos.set(s.prospectId, [...(demos.get(s.prospectId) ?? []), s]));
  const needle = q.q.toLowerCase();
  const ids = q.ids ? new Set(q.ids) : null;
  const f = scope.filter(
    (p) =>
      (!ids || ids.has(p.id)) &&
      (!q.member || (q.member === "aucun" ? !p.assignedTo : p.assignedTo === q.member)) &&
      (!q.priority || p.priority === q.priority) &&
      (!q.site || (q.site === "avec") === hasSite(p)) &&
      (!q.demo || (q.demo === "avec") === demos.has(p.id)) &&
      (!needle || [p.name, p.city, p.geo?.communeName, p.activity, p.contactName, p.phone].filter(Boolean).join(" ").toLowerCase().includes(needle)),
  );
  const mStatus = (p: Prospect) => !q.status || (q.status in STATUS_GROUPS ? STATUS_GROUPS[q.status as "en_cours"].match(p.status) : p.status === q.status);
  const mCity = (p: Prospect) => !q.city || cityOf(p).toLowerCase() === q.city.toLowerCase();
  const mActivity = (p: Prospect) => !q.activity || activityOf(p) === q.activity;
  const facet = (list: Prospect[], key: (p: Prospect) => string): Facet[] => {
    const m = new Map<string, number>();
    list.forEach((p) => key(p) && m.set(key(p), (m.get(key(p)) ?? 0) + 1));
    return [...m].map(([label, n]) => ({ label, n })).sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "fr")).slice(0, 300);
  };
  const statuses: Partial<Record<ProspectStatus, number>> = {};
  f.filter((p) => mCity(p) && mActivity(p)).forEach((p) => (statuses[p.status] = (statuses[p.status] ?? 0) + 1));
  const hits = f.filter((p) => mStatus(p) && mCity(p) && mActivity(p));
  const order = STATUSES.map((s) => s.id);
  const key = (p: Prospect): string | number =>
    q.sort === "nom" ? p.name.toLowerCase()
    : q.sort === "ville" ? cityOf(p).toLowerCase()
    : q.sort === "metier" ? activityOf(p).toLowerCase()
    : q.sort === "statut" ? order.indexOf(p.status)
    : q.sort === "site" ? Number(hasSite(p))
    : q.sort === "demo" ? Number(demos.has(p.id))
    : Date.parse(p.createdAt);
  const sign = q.dir === "asc" ? 1 : -1;
  const sorted = [...hits].sort((x, y) => {
    const a = key(x), b = key(y);
    const c = typeof a === "string" && typeof b === "string" ? a.localeCompare(b, "fr") : Number(a) - Number(b);
    return c * sign || y.createdAt.localeCompare(x.createdAt) || x.id.localeCompare(y.id);
  });
  const members: Record<string, number> = {};
  scope.forEach((p) => (members[p.assignedTo ?? "aucun"] = (members[p.assignedTo ?? "aucun"] ?? 0) + 1));
  return {
    rows: sorted.slice((q.page - 1) * q.size, q.page * q.size).map((p) => {
      const d = sortDemos(demos.get(p.id) ?? [])[0];
      return { ...p, demo: d ? { id: d.id, slug: d.slug, published: Boolean(d.published) } : null };
    }),
    total: hits.length,
    crm: scope.length,
    pendingGeo: scope.filter((p) => !p.geo).length,
    statuses,
    cities: facet(f.filter((p) => mStatus(p) && mActivity(p)), cityOf),
    activities: facet(f.filter((p) => mStatus(p) && mCity(p)), activityOf),
    members,
  };
}
