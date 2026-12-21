"use client";

import { StageNamesButton } from "./StageNames";
import { NATIONAL, PENDING_COMMUNE, UNKNOWN_COMMUNE, inScope, scopeChips, scopeFromLegacy } from "@/lib/prospect-scope";
import { useRouter } from "next/navigation";
import { useStages } from "./Stages";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { FILTERS_KEY, ORDER_KEY, SCROLL_KEY, readSession, writeSession } from "@/lib/prospect-nav";
import { activityGroup } from "@/lib/activity-groups";
import { updateProspect } from "@/app/actions";
import { background } from "@/lib/background";
import type { ProspectGeo } from "@/lib/types";
import { AddProspectDialog } from "@/components/app/CrmDialogs";
import { groupByTrade, ProspectTable, sortProspects } from "@/components/app/ProspectTable";
import { btn, STATUS_STYLE } from "@/components/ui/styles";
import { PRIORITIES } from "@/lib/crm";
import { type Priority, type Prospect, type ProspectStatus, type TeamMember } from "@/lib/types";

/** Une étape, ou un groupe : en cours (ni signé ni refusé), jamais contactés, échanges en cours. */
export type StatusFilter = ProspectStatus | "en_cours" | "jamais" | "actifs";
const GROUP_MATCH: Record<string, (s: ProspectStatus) => boolean> = {
  en_cours: (s) => s !== "client" && s !== "pas_interesse",
  jamais: (s) => s === "nouveau" || s === "a_contacter",
  actifs: (s) => ["r1", "r2", "rdv", "r3", "a_relancer"].includes(s),
};

const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

export function ProspectBoard({
  prospects,
  sites,
  meId,
  members,
  initialMember,
  initialZone = null,
  initialStatus = null,
  focus = null,
  summary,
}: {
  /** Totaux calculés côté serveur sur des prospects uniques : CRM, commerces repérés en France, fiches à requalifier. */
  summary: { crm: number; reperes: number; reperesAt: string | null; pendingGeo: number };
  /** Sélection venue de la galerie : les prospects confirmés disponibles pour un métier. */
  focus?: { label: string; ids: string[] } | null;
  prospects: Prospect[];
  sites: Record<string, { id: string; slug: string; published: boolean }>;
  meId: string;
  /** Membres de l'équipe, ou null si l'utilisateur travaille seul. */
  members: TeamMember[] | null;
  initialMember: string | null;
  /** Ville à afficher d'emblée (lien depuis l'explorateur) : commune du même nom, ou « France ». */
  initialZone?: string | null;
  /** Filtre de statut demandé par un lien (une étape, ou « en_cours » : ni signé ni refusé). */
  initialStatus?: StatusFilter | null;
}) {
  const router = useRouter();
  const STATUSES = useStages();
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"liste" | "colonnes">("liste");
  const [status, setStatusFilter] = useState<StatusFilter | "">(initialStatus ?? "");
  const [prio, setPrio] = useState<Priority | "">("");
  const [metier, setMetier] = useState("");
  /** Catégorie ouverte (Restauration, Beauté…) : ses métiers s'affichent seulement quand elle est choisie. */
  const [cat, setCat] = useState("");
  // Périmètre : « fr » (France entière), une commune (« fr:75056 »), « fr:? » (commune à vérifier) ou un autre pays.
  const [scope, setScope] = useState(() => scopeFromLegacy(prospects, initialZone) || NATIONAL);
  // Lignes affichées : les totaux portent toujours sur toute la liste filtrée, avant cette pagination.
  const [limit, setLimit] = useState(100);
  const [grouped, setGrouped] = useState(false);
  const [adding, setAdding] = useState(false);
  /** Espace affiché : un membre, « tous » ou « aucun » (non attribués). */
  const [space, setSpace] = useState<string>(members ? (initialMember ?? (focus ? "tous" : meId)) : "tous");
  const [focusOn, setFocusOn] = useState(Boolean(focus));
  const restored = useRef<{ sig: string; limit: number } | null>(null);
  const ready = useRef(false);
  // Retour depuis une fiche (« Retour aux prospects ») : mêmes filtres, même recherche, même position dans la liste.
  useEffect(() => {
    const saved = initialZone || focus || initialMember || initialStatus ? null : readSession<Record<string, unknown>>(FILTERS_KEY);
    if (saved) {
      const str = (v: unknown) => (typeof v === "string" ? v : "");
      /* eslint-disable react-hooks/set-state-in-effect */
      setQuery(str(saved.query));
      setStatusFilter(str(saved.status) as StatusFilter | "");
      setPrio(str(saved.prio) as Priority | "");
      setMetier(str(saved.metier));
      setCat(str(saved.cat));
      if (typeof saved.scope === "string") setScope(saved.scope);
      if (typeof saved.grouped === "boolean") setGrouped(saved.grouped);
      if (members && typeof saved.space === "string") setSpace(saved.space);
      /* eslint-enable react-hooks/set-state-in-effect */
      const n = typeof saved.limit === "number" ? Math.min(Math.max(100, saved.limit), 5000) : 100;
      const sc = typeof saved.scope === "string" ? saved.scope : scope;
      const sp = members && typeof saved.space === "string" ? saved.space : space;
      restored.current = { sig: JSON.stringify([str(saved.query), str(saved.prio), str(saved.status), sc, str(saved.metier), str(saved.cat), sp]), limit: n };
      if (new URLSearchParams(window.location.search).get("retour") === "1") {
        const y = readSession<number>(SCROLL_KEY);
        if (typeof y === "number" && y > 0) setTimeout(() => requestAnimationFrame(() => window.scrollTo(0, y)), 60);
      }
    }
    ready.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // L'affichage choisi est retenu d'une visite à l'autre.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (localStorage.getItem("dv-prospects-vue") === "colonnes") setView("colonnes");
    } catch {}
  }, []);
  const pickView = (v: "liste" | "colonnes") => {
    setView(v);
    try {
      localStorage.setItem("dv-prospects-vue", v);
    } catch {}
  };
  const [list, setItems] = useState(prospects);
  // Données rafraîchies par le serveur (requalification, ajout) : la liste suit.
  useEffect(() => {
    // Une commune déjà établie à l'écran n'est jamais remplacée par une version plus ancienne.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems((prev) => {
      const geo = new Map(prev.filter((p) => p.geo).map((p) => [p.id, p.geo]));
      return prospects.map((p) => (p.geo || !geo.has(p.id) ? p : { ...p, geo: geo.get(p.id)! }));
    });
  }, [prospects]);
  const all = list;
  // Requalification des communes (fiches anciennes) : par lots, en arrière-plan, puis rechargement.
  const [requal, setRequal] = useState<number | null>(summary.pendingGeo > 0 ? summary.pendingGeo : null);
  useEffect(() => {
    if (summary.pendingGeo <= 0) return;
    let stop = false;
    (async () => {
      let left = summary.pendingGeo;
      for (let i = 0; i < 40 && left > 0 && !stop; i++) {
        const out = await background<{ done: number; left: number; updates: { id: string; geo: ProspectGeo; siret?: string | null }[] }>("communes").catch(() => null);
        if (!out || out.done === 0) break;
        left = out.left;
        setRequal(left);
        // Les communes établies s'affichent aussitôt, sans attendre le rechargement de la page.
        const byId = new Map(out.updates.map((u) => [u.id, u]));
        setItems((l) => l.map((p) => (byId.has(p.id) ? { ...p, geo: byId.get(p.id)!.geo, siret: byId.get(p.id)!.siret ?? p.siret } : p)));
      }
      if (!stop) {
        setRequal(null);
        router.refresh();
      }
    })();
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<ProspectStatus | null>(null);
  const focusIds = useMemo(() => (focus && focusOn ? new Set(focus.ids) : null), [focus, focusOn]);
  const items = useMemo(
    () =>
      (space === "tous" ? all : all.filter((p) => (space === "aucun" ? !p.assignedTo : p.assignedTo === space))).filter(
        (p) => !focusIds || focusIds.has(p.id),
      ),
    [all, space, focusIds],
  );
  const nameOf = (id: string | null) => members?.find((m) => m.userId === id)?.name ?? null;
  const spaceName = nameOf(space);
  const [, start] = useTransition();
  const today = new Date().toISOString().slice(0, 10);

  /** Filtres communs (recherche, priorité, statut), identiques en Liste et en Colonnes. */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (p) =>
        (!prio || p.priority === prio) &&
        (!status || (GROUP_MATCH[status] ? GROUP_MATCH[status](p.status) : p.status === status)) &&
        (!q || `${p.name} ${p.city} ${p.geo?.communeName ?? ""} ${p.activity} ${p.contactName ?? ""} ${p.phone ?? ""}`.toLowerCase().includes(q)),
    );
  }, [items, query, prio, status]);
  const tradeMatch = useMemo(
    () => (p: Prospect) => (metier ? (p.activity || "Autre") === metier : !cat || activityGroup(p.activity).id === cat),
    [metier, cat],
  );
  /** Compteurs géographiques (métier compris) : France entière, puis chaque commune, puis « Commune à vérifier ». */
  const geo = useMemo(() => scopeChips(filtered.filter(tradeMatch)), [filtered, tradeMatch]);
  const base = useMemo(() => filtered.filter((p) => inScope(p, scope)), [filtered, scope]);
  const metiers = useMemo(() => {
    const m = new Map<string, number>();
    base.forEach((p) => m.set(p.activity || "Autre", (m.get(p.activity || "Autre") ?? 0) + 1));
    return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
  }, [base]);
  /** Les catégories présentes, de la plus fournie à la moins fournie, avec leurs métiers. */
  const cats = useMemo(() => {
    const m = new Map<string, { id: string; label: string; n: number; metiers: [string, number][] }>();
    metiers.forEach(([k, n]) => {
      const g = activityGroup(k === "Autre" ? "" : k);
      const c = m.get(g.id) ?? { ...g, n: 0, metiers: [] };
      c.n += n;
      c.metiers.push([k, n]);
      m.set(g.id, c);
    });
    return [...m.values()].sort((a, b) => (a.id === "autres" ? 1 : b.id === "autres" ? -1 : b.n - a.n || a.label.localeCompare(b.label, "fr")));
  }, [metiers]);
  const openCat = cats.find((c) => c.id === cat) ?? (cats.length === 1 ? cats[0] : undefined);
  const visible = useMemo(() => base.filter(tradeMatch), [base, tradeMatch]);
  // Tout changement de filtre repart de la première page (sauf au retour d'une fiche : la liste reprend où elle était).
  useEffect(() => {
    const sig = JSON.stringify([query, prio, status, scope, metier, cat, space]);
    if (restored.current && restored.current.sig === sig) {
      const n = restored.current.limit;
      restored.current = null;
      setLimit(n);
      return;
    }
    setLimit(100);
  }, [query, prio, status, scope, metier, cat, space]);

  // Filtres, recherche, pagination et ordre exact des lignes : retenus pour le retour depuis une fiche et « Prospect suivant ».
  useEffect(() => {
    if (!ready.current) return;
    writeSession(FILTERS_KEY, { query, status, prio, metier, cat, scope, limit, grouped, space, focusOn });
  }, [query, status, prio, metier, cat, scope, limit, grouped, space, focusOn]);
  useEffect(() => {
    if (!ready.current) return;
    let order: Prospect[];
    if (view === "colonnes") order = STATUSES.flatMap((col) => visible.filter((p) => p.status === col.id).slice(0, 60));
    else {
      const rows = sortProspects(visible, today);
      const desktop = typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;
      order = grouped && !metier && !cat && desktop ? groupByTrade(rows).flatMap(([, l]) => l) : rows;
    }
    writeSession(ORDER_KEY, order.map((p) => p.id));
  }, [visible, view, grouped, metier, cat, STATUSES, today]);
  useEffect(() => {
    let frame = 0;
    const save = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => writeSession(SCROLL_KEY, window.scrollY));
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", save);
    };
  }, []);
  const geoChips = [
    ...(geo.countries.length ? [{ key: "", label: "Tous les pays", n: geo.all }] : []),
    { key: NATIONAL, label: "France entière", n: geo.national },
    ...geo.communes,
    ...(geo.unknown ? [{ key: UNKNOWN_COMMUNE, label: "Commune à vérifier", n: geo.unknown }] : []),
    ...(geo.pending ? [{ key: PENDING_COMMUNE, label: "Rattachement en cours", n: geo.pending }] : []),
    ...geo.countries,
  ].filter((c) => c.n > 0 || c.key === scope || c.key === NATIONAL);

  const setStatus = (id: string, status: ProspectStatus) => {
    if (list.find((p) => p.id === id)?.status === status) return;
    setItems((list) => list.map((p) => (p.id === id ? { ...p, status } : p)));
    start(async () => {
      await updateProspect(id, { status });
    });
  };

  const assign = (id: string, assignedTo: string | null) => {
    setItems((list) => list.map((p) => (p.id === id ? { ...p, assignedTo } : p)));
    start(async () => {
      await updateProspect(id, { assignedTo });
    });
  };

  const heading = !members
    ? "Suivi des prospects"
    : space === meId
      ? `Espace de ${spaceName ?? "vous"}`
      : space === "tous"
        ? "Toute l'équipe"
        : space === "aucun"
          ? "Prospects non attribués"
          : `Espace de ${spaceName}`;

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-encre">{heading}</h1>
          <p className="mt-1 text-encre/60">
            {members && space === meId ? "Vos prospects à appeler et à suivre." : "Du premier repérage à la signature."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setAdding(true)} className={btn.ghost}>+ Ajouter</button>
          <Link href="/app/explorer" className={btn.primary}>+ Trouver des commerces</Link>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-2" data-compteurs>
        <div className="rounded-2xl border border-encre/10 bg-white px-3 py-2.5 sm:px-4 sm:py-3">
          <dt className="text-[11px] leading-tight font-semibold text-encre/55 sm:text-xs"><span className="sm:hidden">Repérés en France</span><span className="hidden sm:inline">Prospects repérés en France</span></dt>
          <dd className="mt-0.5 font-display text-xl text-encre tabular-nums sm:text-2xl" data-reperes={summary.reperes}>{summary.reperes.toLocaleString("fr-FR")}</dd>
          <dd className="text-[11px] leading-snug text-encre/50 sm:text-xs">
            {summary.reperesAt ? <>Mis à jour le {new Date(summary.reperesAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</> : "Aucune recherche indexée"}
            <span className="hidden sm:inline"> · <Link href="/app/explorer" className="font-semibold text-cuivre-800 hover:underline">Trouver des commerces</Link></span>
          </dd>
        </div>
        <div className="rounded-2xl border border-encre/10 bg-white px-3 py-2.5 sm:px-4 sm:py-3">
          <dt className="text-[11px] leading-tight font-semibold text-encre/55 sm:text-xs"><span className="sm:hidden">Avec ces filtres</span><span className="hidden sm:inline">Résultats avec ces filtres</span></dt>
          <dd className="mt-0.5 font-display text-xl text-encre tabular-nums sm:text-2xl" data-resultats={visible.length}>{visible.length.toLocaleString("fr-FR")}</dd>
          <dd className="text-[11px] leading-snug text-encre/50 sm:text-xs" data-charges={view === "liste" ? Math.min(limit, visible.length) : visible.length}>
            {view === "liste" ? `${Math.min(limit, visible.length).toLocaleString("fr-FR")} chargés à l'écran` : "Toutes les colonnes"}
          </dd>
        </div>
        <div className="rounded-2xl border border-encre/10 bg-white px-3 py-2.5 sm:px-4 sm:py-3">
          <dt className="text-[11px] leading-tight font-semibold text-encre/55 sm:text-xs">Dans Mon CRM</dt>
          <dd className="mt-0.5 font-display text-xl text-encre tabular-nums sm:text-2xl" data-crm={summary.crm}>{summary.crm.toLocaleString("fr-FR")}</dd>
          <dd className="text-[11px] leading-snug text-encre/50 sm:text-xs">{requal != null ? `Rattachement des communes… (${requal.toLocaleString("fr-FR")})` : "Tous périmètres"}</dd>
        </div>
      </dl>

      {focus && focusOn && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-encre" data-focus-modele>
          <span>
            <strong>{focus.ids.length} prospect{focus.ids.length > 1 ? "s" : ""} confirmé{focus.ids.length > 1 ? "s" : ""}</strong> pour le modèle « {focus.label} » : à contacter, avec un numéro et sans démo préparée.
          </span>
          <button onClick={() => { setFocusOn(false); window.history.replaceState(null, "", "/app/prospects"); }} className="ml-auto rounded-full border border-encre/20 px-3 py-1 text-xs font-semibold hover:border-encre/50" data-focus-retirer>
            Voir tous les prospects
          </button>
        </div>
      )}

      {members && (
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Espaces de l'équipe">
          {[
            ...members.map((m) => ({ id: m.userId, label: m.userId === meId ? `${m.name} (moi)` : m.name })),
            { id: "tous", label: "Toute l'équipe" },
            { id: "aucun", label: "Non attribués" },
          ].map((t) => {
            const n = t.id === "tous" ? all.length : all.filter((p) => (t.id === "aucun" ? !p.assignedTo : p.assignedTo === t.id)).length;
            const on = space === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={on}
                onClick={() => setSpace(t.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-encre bg-encre text-ivoire" : "border-encre/15 bg-white text-encre/70 hover:border-encre/40"}`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 text-xs tabular-nums ${on ? "bg-ivoire/20" : "bg-encre/5"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nom, ville, contact, téléphone…"
          aria-label="Rechercher"
          className="w-full max-w-xs rounded-full border border-encre/15 bg-white px-4 py-2 text-sm outline-none focus:border-cuivre"
        />
        <select aria-label="Statut" value={status} onChange={(e) => setStatusFilter(e.target.value as StatusFilter | "")} className="rounded-full border border-encre/15 bg-white px-3 py-2 text-sm font-semibold text-encre outline-none focus:border-cuivre">
            <option value="">Tous les statuts</option>
            <option value="en_cours">En cours (ni signés ni refusés)</option>
            <option value="jamais">Jamais contactés</option>
            <option value="actifs">Échanges en cours</option>
            {STATUSES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
        <select aria-label="Priorité" value={prio} onChange={(e) => setPrio(e.target.value as Priority | "")} className="rounded-full border border-encre/15 bg-white px-3 py-2 text-sm font-semibold text-encre outline-none focus:border-cuivre">
          <option value="">Toutes priorités</option>
          {PRIORITIES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
        </select>
        <div className="grow" />
        {view === "liste" && (
          <div className="flex rounded-full border border-encre/15 bg-white p-0.5 text-xs font-semibold" role="group" aria-label="Regroupement">
            {([[false, "Par priorité"], [true, "Par métier"]] as const).map(([v, t]) => (
              <button key={t} aria-pressed={grouped === v} onClick={() => setGrouped(v)} className={`rounded-full px-3 py-1.5 transition ${grouped === v ? "bg-encre text-ivoire" : "text-encre/60 hover:text-encre"}`}>{t}</button>
            ))}
          </div>
        )}
        <StageNamesButton />
        <div className="flex rounded-full border border-encre/15 bg-white p-0.5 text-xs font-semibold" role="group" aria-label="Affichage">
          {([["liste", "Liste"], ["colonnes", "Colonnes"]] as const).map(([v, t]) => (
            <button key={v} aria-pressed={view === v} onClick={() => pickView(v)} className={`rounded-full px-3 py-1.5 transition ${view === v ? "bg-encre text-ivoire" : "text-encre/60 hover:text-encre"}`}>{t}</button>
          ))}
        </div>
      </div>
      <div className="mt-4" data-villes>
        <p className="mb-1.5 text-[11px] font-bold tracking-[0.14em] text-encre/45 uppercase">Périmètre</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Périmètre géographique">
          {geoChips.map((c) => {
            const on = scope === c.key;
            return (
              <button
                key={c.key || "tous"}
                aria-pressed={on}
                onClick={() => setScope(c.key)}
                data-perimetre={c.key || "tous"}
                data-n={c.n}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-encre text-ivoire" : c.key === UNKNOWN_COMMUNE ? "border border-dashed border-cuivre/50 bg-white text-cuivre-800" : "border border-encre/15 bg-white text-encre/70 hover:text-encre"}`}
              >
                {c.label} <span className="tabular-nums opacity-60">{c.n.toLocaleString("fr-FR")}</span>
              </button>
            );
          })}
        </div>
        {scope === UNKNOWN_COMMUNE && (
          <p className="mt-2 text-xs text-encre/55">Ces prospects comptent dans le total France, mais leur adresse ne permet pas encore de les rattacher à une commune. Complétez l&apos;adresse dans leur fiche.</p>
        )}
      </div>
      {metiers.length > 1 && (
        <div className="mt-3" data-categories>
          <p className="mb-1.5 text-[11px] font-bold tracking-[0.14em] text-encre/45 uppercase">Métiers</p>
          {cats.length > 1 && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Catégorie de métiers">
              {[{ id: "", label: "Tous les métiers", n: base.length }, ...cats].map((c) => {
                const active = c.id ? openCat?.id === c.id : !cat && !metier;
                return (
                  <button
                    key={c.id || "tous"}
                    aria-pressed={active}
                    aria-expanded={c.id ? active : undefined}
                    onClick={() => { setMetier(""); setCat(c.id && cat !== c.id ? c.id : ""); }}
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition ${active ? "border-encre bg-encre text-ivoire" : "border-encre/15 bg-white text-encre/70 hover:border-encre/40"}`}
                    data-categorie={c.id || "tous"}
                  >
                    {c.label}<span className="ml-1.5 tabular-nums opacity-60">{c.n}</span>
                    {c.id && <span aria-hidden className={`ml-1 text-[10px] transition-transform ${active ? "rotate-180" : ""}`}>▾</span>}
                  </button>
                );
              })}
            </div>
          )}
          {openCat && (
            <div className={`flex flex-wrap gap-1.5 ${cats.length > 1 ? "mt-2 border-l-2 border-cuivre/50 pl-3" : ""}`} role="group" aria-label={`Métiers : ${openCat.label}`} data-sous-categories>
              {[["", cats.length > 1 ? `Tout « ${openCat.label} »` : "Tous les métiers", openCat.n] as const, ...openCat.metiers.map(([k, n]) => [k, k, n] as const)].map(([k, t, n]) => (
                <button
                  key={k || "toute"}
                  aria-pressed={metier === k}
                  onClick={() => setMetier(metier === k ? "" : k)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${metier === k ? "border-encre bg-encre text-ivoire" : "border-encre/15 bg-white text-encre/70 hover:border-encre/40"}`}
                >
                  {t}<span className="ml-1.5 tabular-nums opacity-60">{n}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {view === "colonnes" && <p className="mt-3 text-xs text-encre/50">Glissez une carte d&apos;une colonne à l&apos;autre, ou changez son statut sur la carte.</p>}

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-encre/20 bg-white/50 px-6 py-16 text-center">
          <p className="font-display text-2xl text-encre">{members && all.length > 0 ? "Aucun prospect dans cet espace" : "Aucun prospect pour l'instant"}</p>
          <p className="mt-2 text-encre/60">Enregistrez des commerces depuis l&apos;explorateur : ils apparaîtront ici.</p>
          <Link href="/app/explorer" className={`${btn.copper} mt-6`}>Ouvrir l&apos;explorateur</Link>
        </div>
      ) : view === "liste" ? (
        visible.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-encre/20 bg-white/50 px-6 py-10 text-center text-encre/55">Aucun prospect ne correspond à ces filtres.</p>
        ) : (
          <ProspectTable prospects={visible} nameOf={nameOf} team={Boolean(members)} grouped={grouped && !metier && !cat} limit={limit} onMore={() => setLimit((n) => n + 100)} />
        )
      ) : (
        <div className="-mx-4 mt-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8" data-board>
          <div className="grid min-w-max grid-flow-col auto-cols-[15rem] items-start gap-2.5">
            {STATUSES.map((col) => {
              const cards = visible.filter((p) => p.status === col.id);
              const hot = over === col.id && dragId !== null;
              return (
                <section
                  key={col.id}
                  data-col={col.id}
                  aria-label={col.label}
                  onDragOver={(e) => {
                    if (!dragId) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (over !== col.id) setOver(col.id);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = dragId ?? e.dataTransfer.getData("text/plain");
                    if (id) setStatus(id, col.id);
                    setDragId(null);
                    setOver(null);
                  }}
                  className={`flex min-h-[14rem] min-w-0 flex-col rounded-2xl border p-2 transition ${hot ? "border-cuivre bg-cuivre/10" : "border-encre/10 bg-encre/[0.035]"}`}
                >
                  <header className="flex items-center gap-2 px-1.5 pt-1 pb-2.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[col.id]}`}>{col.label}</span>
                    <span className="text-xs font-semibold text-encre/50 tabular-nums">{cards.length}</span>
                    {col.id === "client" && (
                      <Link href="/app/clients" className="ml-auto text-xs font-semibold text-cuivre-800 hover:underline">Clients →</Link>
                    )}
                  </header>
                  <ul className="grid min-w-0 gap-2">
                    {cards.slice(0, 60).map((p) => {
                      const site = sites[p.id];
                      const closed = p.status === "client" || p.status === "pas_interesse";
                      const late = p.followUpDate && p.followUpDate <= today && !closed;
                      return (
                        <li
                          key={p.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", p.id);
                            e.dataTransfer.effectAllowed = "move";
                            setDragId(p.id);
                          }}
                          onDragEnd={() => {
                            setDragId(null);
                            setOver(null);
                          }}
                          className={`min-w-0 cursor-grab rounded-xl border border-encre/10 bg-white p-3 shadow-[0_1px_2px_rgb(20_33_61/0.06)] active:cursor-grabbing ${dragId === p.id ? "opacity-40" : ""} ${p.status === "pas_interesse" ? "opacity-75" : ""}`}
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Link href={`/app/prospects/${p.id}`} draggable={false} className="font-semibold leading-snug text-encre hover:text-cuivre-800 hover:underline">
                              {p.name}
                            </Link>
                            {p.fictitious && <span className="rounded bg-encre/5 px-1.5 py-0.5 text-[10px] font-bold text-encre/60 uppercase">Fictif</span>}
                          </div>
                          <p className="mt-0.5 text-xs text-encre/60">{p.activity} · {p.city}</p>
                          {p.phone && <p className="text-xs text-encre/60 tabular-nums">{p.phone}</p>}
                          <div className="mt-1.5 grid gap-0.5 text-xs text-encre/55">
                            {p.followUpDate && !closed && (
                              <span className={late ? "font-semibold text-alerte" : ""}>
                                {late ? "⚑ Relance due le " : "Relance le "}{fmt(p.followUpDate)}
                              </span>
                            )}
                            {site ? (
                              site.published ? (
                                <a href={`/s/${site.slug}`} target="_blank" rel="noreferrer" draggable={false} className="text-encre-600 underline underline-offset-2">Démo publiée ↗</a>
                              ) : (
                                <span>Démo en brouillon</span>
                              )
                            ) : (
                              <span>Pas encore de démo</span>
                            )}
                            {members && space === "tous" && <span>{nameOf(p.assignedTo) ?? "Non attribué"}</span>}
                            {p.notes && <span className="truncate italic">« {p.notes} »</span>}
                          </div>
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            <select
                              aria-label={`Statut de ${p.name}`}
                              value={p.status}
                              onChange={(e) => setStatus(p.id, e.target.value as ProspectStatus)}
                              className={`w-full rounded-full border-0 px-2.5 py-1.5 text-xs font-semibold ring-1 ring-encre/10 ${STATUS_STYLE[p.status]}`}
                            >
                              {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                            </select>
                            {p.phone && (
                              <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} draggable={false} className={`${btn.small} border-sauge/40 bg-sauge-100 text-sauge`}>
                                ☎ Appeler
                              </a>
                            )}
                            {site ? (
                              <Link href={`/app/sites/${site.id}`} draggable={false} className={btn.small}>Démo</Link>
                            ) : (
                              <Link href={`/app/prospects/${p.id}/demo`} draggable={false} className={`${btn.small} border-cuivre/40 text-cuivre-800`}>Créer une démo</Link>
                            )}
                            <Link href={`/app/prospects/${p.id}`} draggable={false} className={btn.small}>Fiche</Link>
                          </div>
                          {members && (
                            <select
                              aria-label={`Prospecteur de ${p.name}`}
                              value={p.assignedTo ?? ""}
                              onChange={(e) => assign(p.id, e.target.value || null)}
                              className="mt-2 w-full rounded-full border-0 bg-white px-3 py-1.5 text-xs font-semibold text-encre ring-1 ring-encre/15"
                            >
                              <option value="">Non attribué</option>
                              {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
                            </select>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  {cards.length > 60 && <p className="px-2 py-2 text-center text-xs text-encre/50">… et {cards.length - 60} autres. Choisissez une ville ou un métier pour les voir.</p>}
                  {cards.length === 0 && (
                    <p className="grid flex-1 place-items-center rounded-xl border border-dashed border-encre/15 px-3 py-6 text-center text-xs text-encre/45">{col.hint}</p>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}
      {adding && <AddProspectDialog onClose={() => setAdding(false)} />}
    </div>
  );
}
