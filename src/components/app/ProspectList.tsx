"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { updateProspect } from "@/app/actions";
import { AddProspectDialog } from "@/components/app/CrmDialogs";
import { Icon } from "@/components/ui/Icon";
import { btn } from "@/components/ui/styles";
import { activityGroup } from "@/lib/activity-groups";
import { background } from "@/lib/background";
import { PRIORITIES } from "@/lib/crm";
import { LIST_KEY, ORDER_KEY, SCROLL_KEY, readSession, writeSession } from "@/lib/prospect-nav";
import { PAGE_SIZES, SORTS, STATUS_GROUPS, listHref, pageNumbers, type Facet, type ProspectPage, type ProspectQuery, type ProspectRow, type ProspectSort } from "@/lib/prospect-page";
import { type Priority, type ProspectStatus, type TeamMember } from "@/lib/types";
import { OpenBadge } from "./CompanyProfile";
import { StageNamesButton } from "./StageNames";
import { useStages } from "./Stages";

const field = "h-9 rounded-lg border border-encre/12 bg-white px-3 text-[13px] font-medium text-encre outline-none hover:border-encre/25 focus:border-cuivre";
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" });
const host = (url: string) => {
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
/** Pastille de couleur du statut (le menu, lui, suit le thème sombre). */
const STATUS_DOT: Record<ProspectStatus, string> = {
  nouveau: "bg-sky-400",
  a_contacter: "bg-slate-400",
  r1: "bg-blue-400",
  r2: "bg-indigo-400",
  rdv: "bg-violet-400",
  r3: "bg-amber-300",
  client: "bg-emerald-400",
  pas_interesse: "bg-rose-400",
  a_relancer: "bg-orange-400",
};
const link = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

/**
 * Liste des prospects. La base filtre, trie, compte et pagine : cet écran ne reçoit que la page affichée.
 * Tout l'état (filtres, recherche, tri, page) vit dans l'adresse, pour le retrouver tel quel en revenant d'une fiche.
 */
export function ProspectList({
  page,
  query,
  keep,
  meId,
  members,
  space,
  focus,
  reperes,
}: {
  page: ProspectPage;
  query: ProspectQuery;
  /** Paramètres de l'adresse conservés d'un lien à l'autre (espace d'équipe, sélection de la galerie). */
  keep: { membre: string | null; modele: string | null };
  meId: string;
  /** Membres de l'équipe, ou null si l'utilisateur travaille seul. */
  members: TeamMember[] | null;
  /** Espace affiché : un membre, « tous » ou « aucun » (non attribués). */
  space: string;
  /** Sélection venue de la galerie : les prospects confirmés disponibles pour un métier. */
  focus: { label: string; n: number } | null;
  /** Commerces repérés en France par les recherches du compte. */
  reperes: { n: number; at: string | null };
}) {
  const router = useRouter();
  const STATUSES = useStages();
  const [pending, start] = useTransition();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState(query.q);
  const sent = useRef(query.q);
  const top = useRef<HTMLDivElement>(null);
  const href = (patch: Partial<ProspectQuery> = {}, extra: Partial<typeof keep> = {}) => listHref({ ...query, page: 1, ...patch }, { ...keep, ...extra });
  const go = (patch: Partial<ProspectQuery>, replace = false) =>
    start(() => (replace ? router.replace(href(patch), { scroll: false }) : router.push(href(patch), { scroll: false })));

  // Recherche : l'adresse suit la saisie après une courte pause (retour à la première page).
  useEffect(() => {
    if (text.trim() === sent.current) return;
    const t = setTimeout(() => {
      sent.current = text.trim();
      go({ q: text.trim() }, true);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  // Recherche changée ailleurs (bouton « Réinitialiser », retour du navigateur) : le champ suit.
  useEffect(() => {
    if (query.q === sent.current) return;
    sent.current = query.q;
     
    setText(query.q);
  }, [query.q]);

  // Statut et responsable modifiés dans la liste : affichés aussitôt, puis confirmés par le serveur.
  const [edits, setEdits] = useState<Record<string, Partial<Pick<ProspectRow, "status" | "assignedTo">>>>({});
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEdits({});
  }, [page.rows]);
  const rows = useMemo(() => page.rows.map((p) => (edits[p.id] ? { ...p, ...edits[p.id] } : p)), [page.rows, edits]);
  const save = (id: string, patch: { status: ProspectStatus } | { assignedTo: string | null }) => {
    setFailed(null);
    setEdits((e) => ({ ...e, [id]: { ...e[id], ...patch } }));
    start(async () => {
      try {
        await updateProspect(id, patch);
        // Compteurs par statut et liste filtrée recalculés par la base.
        router.refresh();
      } catch {
        setEdits((e) => ({ ...e, [id]: {} }));
        setFailed("La modification n'a pas pu être enregistrée. Réessayez.");
      }
    });
  };

  // Retour depuis une fiche : la liste se retrouve à l'endroit où on l'avait laissée.
  const here = listHref(query, keep);
  const offset = (query.page - 1) * query.size;
  const last = Math.max(1, Math.ceil(page.total / query.size));
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("retour") !== "1") return;
    const y = readSession<number>(SCROLL_KEY);
    if (typeof y === "number" && y > 0) setTimeout(() => requestAnimationFrame(() => window.scrollTo(0, y)), 60);
    window.history.replaceState(null, "", here);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // La fiche s'en sert pour « Retour aux prospects » (même page, mêmes filtres, même tri) et « Prospect suivant ».
  useEffect(() => {
    writeSession(ORDER_KEY, page.rows.map((p) => p.id));
    writeSession(LIST_KEY, { href: here, offset, total: page.total, nextHref: query.page < last ? listHref({ ...query, page: query.page + 1 }, keep) : null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.rows, here, page.total]);
  useEffect(() => {
    let frame = 0;
    const store = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => writeSession(SCROLL_KEY, window.scrollY));
    };
    window.addEventListener("scroll", store, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", store);
    };
  }, []);
  // Changement de page : on repart du haut de la liste.
  const shown = useRef(`${query.page}/${query.size}`);
  useEffect(() => {
    const k = `${query.page}/${query.size}`;
    if (shown.current === k) return;
    shown.current = k;
    top.current?.scrollIntoView({ block: "start" });
  }, [query.page, query.size]);

  // Requalification des communes (fiches anciennes) : par lots, en arrière-plan, puis rechargement.
  const [requal, setRequal] = useState<number | null>(page.pendingGeo > 0 ? page.pendingGeo : null);
  useEffect(() => {
    if (page.pendingGeo <= 0) return;
    let stop = false;
    (async () => {
      let left = page.pendingGeo;
      for (let i = 0; i < 40 && left > 0 && !stop; i++) {
        const out = await background<{ done: number; left: number }>("communes").catch(() => null);
        if (!out || out.done === 0) break;
        left = out.left;
        setRequal(left);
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

  const nameOf = (id: string | null) => members?.find((m) => m.userId === id)?.name ?? null;
  const heading = !members
    ? "Suivi des prospects"
    : space === "tous"
      ? "Toute l'équipe"
      : space === "aucun"
        ? "Prospects non attribués"
        : `Espace de ${nameOf(space) ?? "vous"}`;
  const all = Object.values(page.statuses).reduce((a, n) => a + (n ?? 0), 0);
  const group = query.status && query.status in STATUS_GROUPS ? STATUS_GROUPS[query.status as keyof typeof STATUS_GROUPS] : null;
  const filtered = Boolean(query.status || query.q || query.city || query.activity || query.site || query.demo || query.priority);
  const sort = SORTS.find((s) => s.id === query.sort)!;
  const withCurrent = (list: Facet[], current: string) => (current && !list.some((f) => f.label.toLowerCase() === current.toLowerCase()) ? [{ label: current, n: 0 }, ...list] : list);
  const cities = withCurrent(page.cities, query.city);
  const cityValue = cities.find((c) => c.label.toLowerCase() === query.city.toLowerCase())?.label ?? "";
  /** Métiers rangés par catégorie (Restauration, Beauté…), la plus fournie d'abord. */
  const trades = useMemo(() => {
    const m = new Map<string, { label: string; n: number; list: Facet[] }>();
    withCurrent(page.activities, query.activity).forEach((f) => {
      const g = activityGroup(f.label === "Autre" ? "" : f.label);
      const c = m.get(g.id) ?? { label: g.label, n: 0, list: [] };
      c.n += f.n;
      c.list.push(f);
      m.set(g.id, c);
    });
    return [...m.entries()].sort((a, b) => (a[0] === "autres" ? 1 : b[0] === "autres" ? -1 : b[1].n - a[1].n)).map(([, c]) => c);
     
  }, [page.activities, query.activity]);
  const sortBy = (id: ProspectSort) => go(query.sort === id ? { dir: query.dir === "asc" ? "desc" : "asc", page: 1 } : { sort: id, dir: SORTS.find((s) => s.id === id)!.dir });
  const th = (id: ProspectSort, label: string) => (
    <button type="button" onClick={() => sortBy(id)} className={`flex items-center gap-1 text-left transition hover:text-encre ${query.sort === id ? "text-encre" : ""}`} data-tri-colonne={id} aria-label={`Trier par ${SORTS.find((s) => s.id === id)!.label.toLowerCase()}`}>
      {label}
      <span aria-hidden className={query.sort === id ? "text-cuivre-800" : "opacity-30"}>{query.sort === id ? (query.dir === "asc" ? "↑" : "↓") : "↕"}</span>
    </button>
  );
  // Tableau sur grand écran ; en dessous, des cartes (deux colonnes sur tablette, une sur mobile).
  const cols = "xl:grid xl:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_9rem_7rem_17.5rem] xl:items-center xl:gap-4";

  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h1 className="font-display text-3xl text-encre">{heading}</h1>
          <p className="mt-1 text-sm text-encre-500">{members && space === meId ? "Vos prospects à appeler et à suivre." : "Du premier repérage à la signature."}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setAdding(true)} className={btn.ghost}><Icon name="plus" /> Ajouter</button>
          <Link href="/app/explorer" className={btn.copper}><Icon name="search" /> Trouver des commerces</Link>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-3 divide-x divide-encre/8 rounded-2xl border border-encre/10 bg-white" data-compteurs>
        <div className="px-3.5 py-3 sm:px-5 sm:py-4">
          <dt className="text-xs leading-tight text-encre-600 sm:text-[13px]"><span className="sm:hidden">Repérés en France</span><span className="hidden sm:inline">Prospects repérés en France</span></dt>
          <dd className="mt-1 font-display text-xl text-encre tabular-nums sm:text-2xl" data-reperes={reperes.n}>{reperes.n.toLocaleString("fr-FR")}</dd>
          <dd className="mt-0.5 text-xs leading-snug text-encre-500">
            {reperes.at ? <>Mis à jour le {new Date(reperes.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" })}</> : "Aucune recherche indexée"}
            <span className="hidden sm:inline"> · <Link href="/app/explorer" className="font-medium text-cuivre-800 hover:underline">Trouver des commerces</Link></span>
          </dd>
        </div>
        <div className="px-3.5 py-3 sm:px-5 sm:py-4">
          <dt className="text-xs leading-tight text-encre-600 sm:text-[13px]"><span className="sm:hidden">Avec ces filtres</span><span className="hidden sm:inline">Résultats avec ces filtres</span></dt>
          <dd className="mt-1 font-display text-xl text-encre tabular-nums sm:text-2xl" data-resultats={page.total}>{page.total.toLocaleString("fr-FR")}</dd>
          <dd className="mt-0.5 text-xs leading-snug text-encre-500" data-charges={rows.length}>{rows.length.toLocaleString("fr-FR")} affichés sur cette page</dd>
        </div>
        <div className="px-3.5 py-3 sm:px-5 sm:py-4">
          <dt className="text-xs leading-tight text-encre-600 sm:text-[13px]">Dans Mon CRM</dt>
          <dd className="mt-1 font-display text-xl text-encre tabular-nums sm:text-2xl" data-crm={page.crm}>{page.crm.toLocaleString("fr-FR")}</dd>
          <dd className="mt-0.5 text-xs leading-snug text-encre-500">{requal != null ? `Rattachement des communes… (${requal.toLocaleString("fr-FR")})` : "Tous périmètres"}</dd>
        </div>
      </dl>

      {focus && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-sauge/25 bg-sauge-100 px-4 py-3 text-sm text-encre" data-focus-modele>
          <span>
            <strong>{focus.n} prospect{focus.n > 1 ? "s" : ""} confirmé{focus.n > 1 ? "s" : ""}</strong> pour le modèle « {focus.label} » : à contacter, avec un numéro et sans démo préparée.
          </span>
          <Link href={href({}, { modele: null })} className="ml-auto rounded-lg border border-encre/20 px-3 py-1 text-xs font-semibold hover:border-encre/50" data-focus-retirer>
            Voir tous les prospects
          </Link>
        </div>
      )}

      {members && (
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Espaces de l'équipe">
          {[
            ...members.map((m) => ({ id: m.userId, label: m.userId === meId ? `${m.name} (moi)` : m.name, n: page.members[m.userId] ?? 0 })),
            { id: "tous", label: "Toute l'équipe", n: page.crm },
            { id: "aucun", label: "Non attribués", n: page.members.aucun ?? 0 },
          ].map((t) => {
            const on = space === t.id;
            return (
              <Link key={t.id} role="tab" aria-selected={on} href={href({}, { membre: t.id })} scroll={false} className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] font-medium transition ${on ? "border-encre bg-encre text-white" : "border-encre/12 bg-white text-encre-600 hover:border-encre/25"}`}>
                {t.label}
                <span className={`rounded-md px-1.5 text-xs tabular-nums ${on ? "bg-ivoire/20" : "bg-encre/5"}`}>{t.n.toLocaleString("fr-FR")}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Statuts commerciaux : des filtres, avec le nombre de prospects de chacun (les autres filtres sont pris en compte). */}
      <div ref={top} className="mt-7 scroll-mt-24 border-b border-encre/10" data-statuts>
        <div className="cp-noscroll -mx-4 flex gap-5 xl:gap-[1.05rem] overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Statut commercial">
          {[{ id: "", label: "Tous les prospects", n: all }, ...STATUSES.map((s) => ({ id: s.id as string, label: s.label, n: page.statuses[s.id] ?? 0 })), ...(group ? [{ id: query.status as string, label: group.label, n: page.total }] : [])].map((s) => {
            const on = (query.status ?? "") === s.id;
            return (
              <Link
                key={s.id || "tous"}
                href={href({ status: (s.id || null) as ProspectQuery["status"] })}
                scroll={false}
                aria-pressed={on}
                data-statut={s.id || "tous"}
                data-n={s.n}
                className={`-mb-px flex shrink-0 items-center gap-1.5 border-b-2 pt-1 pb-2.5 text-[13.5px] font-medium whitespace-nowrap transition-colors ${on ? "border-cuivre text-encre" : "border-transparent text-encre-500 hover:border-encre/20 hover:text-encre"}`}
              >
                {s.label}
                <span className={`rounded-md px-1.5 text-xs leading-5 tabular-nums ${on ? "bg-cuivre-100 text-cuivre-800" : "bg-encre/[0.05]"}`}>{s.n.toLocaleString("fr-FR")}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="cp-noscroll -mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" data-filtres>
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 80))}
          placeholder="Rechercher une entreprise…"
          aria-label="Rechercher une entreprise"
          data-recherche-prospects
          className="h-9 w-60 shrink-0 rounded-lg border border-encre/12 bg-white px-3 text-[13px] outline-none hover:border-encre/25 focus:border-cuivre focus:ring-3 focus:ring-cuivre/15 sm:w-64"
        />
        <select aria-label="Ville" value={cityValue} onChange={(e) => go({ city: e.target.value })} className={`${field} max-w-[11rem] shrink-0`} data-filtre="ville">
          <option value="">Toutes les villes</option>
          {cities.map((c) => <option key={c.label} value={c.label}>{c.label} ({c.n.toLocaleString("fr-FR")})</option>)}
        </select>
        <select aria-label="Métier" value={query.activity} onChange={(e) => go({ activity: e.target.value })} className={`${field} max-w-[11rem] shrink-0`} data-filtre="metier">
          <option value="">Tous les métiers</option>
          {trades.length > 1
            ? trades.map((g) => (
                <optgroup key={g.label} label={`${g.label} (${g.n.toLocaleString("fr-FR")})`}>
                  {g.list.map((f) => <option key={f.label} value={f.label}>{f.label} ({f.n.toLocaleString("fr-FR")})</option>)}
                </optgroup>
              ))
            : trades.flatMap((g) => g.list).map((f) => <option key={f.label} value={f.label}>{f.label} ({f.n.toLocaleString("fr-FR")})</option>)}
        </select>
        <select aria-label="Site internet" value={query.site ?? ""} onChange={(e) => go({ site: (e.target.value || null) as ProspectQuery["site"] })} className={`${field} shrink-0`} data-filtre="site">
          <option value="">Avec ou sans site</option>
          <option value="avec">Avec site internet</option>
          <option value="sans">Sans site internet</option>
        </select>
        <select aria-label="Démo" value={query.demo ?? ""} onChange={(e) => go({ demo: (e.target.value || null) as ProspectQuery["demo"] })} className={`${field} shrink-0`} data-filtre="demo">
          <option value="">Avec ou sans démo</option>
          <option value="avec">Avec démo</option>
          <option value="sans">Sans démo</option>
        </select>
        <select aria-label="Priorité" value={query.priority ?? ""} onChange={(e) => go({ priority: (e.target.value || null) as Priority | null })} className={`${field} shrink-0`} data-filtre="priorite">
          <option value="">Toutes priorités</option>
          {PRIORITIES.map((x) => <option key={x.id} value={x.id}>Priorité {x.label.toLowerCase()}</option>)}
        </select>
        {filtered && (
          <Link href={listHref({ ...query, status: null, q: "", city: "", activity: "", site: null, demo: null, priority: null, page: 1 }, keep)} scroll={false} className="shrink-0 px-2 py-2 text-[13px] font-medium whitespace-nowrap text-cuivre-800 hover:underline" data-reinitialiser>
            Réinitialiser les filtres
          </Link>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-[13px]" data-tri>
        <p className="mr-auto font-medium text-encre tabular-nums" role="status" data-plage data-de={page.total ? offset + 1 : 0} data-a={offset + rows.length} data-sur={page.total}>
          {page.total ? <>Prospects {(offset + 1).toLocaleString("fr-FR")} à {(offset + rows.length).toLocaleString("fr-FR")} sur {page.total.toLocaleString("fr-FR")}</> : "Aucun prospect"}
          {pending && <span className="ml-2 font-normal text-encre/50">Mise à jour…</span>}
        </p>
        <label className="flex items-center gap-2 text-encre/60">
          Trier par
          <select aria-label="Trier par" value={query.sort} onChange={(e) => go({ sort: e.target.value as ProspectSort, dir: SORTS.find((s) => s.id === e.target.value)!.dir })} className={field} data-tri-champ>
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => go({ dir: query.dir === "asc" ? "desc" : "asc" })} className={`${field} hover:border-encre/40`} data-tri-ordre={query.dir} title="Inverser l'ordre" aria-label={`Ordre : ${sort[query.dir]}. Inverser.`}>
          {query.dir === "asc" ? "↑" : "↓"} {sort[query.dir]}
        </button>
        <StageNamesButton />
      </div>

      {failed && <p role="alert" className="mt-3 rounded-xl border border-alerte/30 bg-alerte/10 px-4 py-2 text-sm font-semibold text-alerte">{failed}</p>}

      {rows.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-encre/20 bg-white/60 px-6 py-14 text-center" data-vide>
          {page.crm === 0 ? (
            <>
              <p className="font-display text-xl text-encre">Aucun prospect pour l&apos;instant</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-encre/60">Lancez une recherche : les commerces trouvés arrivent ici, prêts à être appelés.</p>
              <Link href="/app/explorer" className={`${btn.primary} mt-5`}>+ Trouver des commerces</Link>
            </>
          ) : (
            <>
              <p className="font-display text-xl text-encre">Aucun prospect ne correspond à ces filtres</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-encre/60">Élargissez la recherche ou retirez un filtre : vos {page.crm.toLocaleString("fr-FR")} prospects sont toujours là.</p>
              <Link href={listHref({ ...query, status: null, q: "", city: "", activity: "", site: null, demo: null, priority: null, page: 1 }, { membre: members ? "tous" : null, modele: null })} scroll={false} className={`${btn.ghost} mt-5`}>Voir tous les prospects</Link>
            </>
          )}
        </div>
      ) : (
        <div className={`mt-4 transition-opacity ${pending ? "opacity-60" : ""}`} aria-busy={pending} data-liste>
          <div className={`hidden rounded-t-2xl border border-b-0 border-encre/10 bg-ivoire-50 px-5 py-2.5 text-xs font-medium text-encre-500 ${cols}`} data-entetes>
            {th("nom", "Entreprise")}
            {th("site", "Téléphone · site")}
            {th("statut", "Statut")}
            <span className="flex items-center gap-3">{th("demo", "Démo")}{th("date", "Ajouté")}</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-1 xl:gap-0 xl:overflow-hidden xl:rounded-b-2xl xl:border xl:border-encre/10">
            {rows.map((p) => {
              const tel = p.phone?.replace(/[^\d+]/g, "");
              const city = p.geo?.communeName || p.city;
              return (
                <li key={p.id} data-prospect={p.id} data-statut-ligne={p.status} className={`min-w-0 rounded-2xl border border-encre/10 bg-white p-3.5 transition hover:border-encre/20 xl:rounded-none xl:border-0 xl:border-b xl:border-encre/8 xl:px-5 xl:py-2.5 xl:shadow-none xl:last:border-b-0 xl:hover:bg-ivoire ${cols}`}>
                  <div className="min-w-0">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <Link href={`/app/prospects/${p.id}`} className="min-w-0 text-[15px] font-medium break-words text-encre hover:text-cuivre-800 xl:truncate xl:text-sm" data-nom title={p.name}>{p.name}</Link>
                      {p.fictitious && <span className="shrink-0 rounded bg-encre/[0.05] px-1.5 py-0.5 text-[11px] text-encre-500" data-fictif title="Donnée de démonstration : ce commerce n'existe pas.">Fictif</span>}
                    </div>
                    <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-encre/60">
                      <span data-metier>{p.activity || "Autre"}</span>
                      {city && <><span aria-hidden>·</span><span data-ville>{city}</span></>}
                      {members && space !== meId && <><span aria-hidden>·</span><span>{nameOf(p.assignedTo) ?? "Non attribué"}</span></>}
                      <OpenBadge p={p} />
                    </p>
                  </div>
                  <div className="mt-2 min-w-0 text-sm xl:mt-0">
                    <p className="tabular-nums text-encre/80" data-telephone>{p.phone ?? <span className="text-encre/35">Pas de numéro</span>}</p>
                    {p.website ? (
                      <a href={link(p.website)} target="_blank" rel="noreferrer" className="block truncate text-xs text-cuivre-800 underline-offset-2 hover:underline" data-site="oui" title={p.website}>{host(p.website)} ↗</a>
                    ) : (
                      <p className="text-xs text-encre/45" data-site="non">Sans site internet</p>
                    )}
                  </div>
                  <div className="mt-2.5 grid gap-1.5 xl:mt-0">
                    <label className="flex items-center gap-2">
                      <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[p.status]}`} />
                      <select aria-label={`Statut de ${p.name}`} value={p.status} onChange={(e) => save(p.id, { status: e.target.value as ProspectStatus })} className="w-full min-w-0 cursor-pointer rounded-md border-0 bg-transparent py-1.5 pl-1 text-[13px] font-medium transition hover:bg-encre/[0.04]" data-changer-statut>
                        {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                      </select>
                    </label>
                    {members && (
                      <select aria-label={`Prospecteur de ${p.name}`} value={p.assignedTo ?? ""} onChange={(e) => save(p.id, { assignedTo: e.target.value || null })} className="w-full rounded-md border-0 bg-white px-2.5 py-1 text-xs font-semibold text-encre ring-1 ring-encre/15">
                        <option value="">Non attribué</option>
                        {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
                      </select>
                    )}
                  </div>
                  <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs xl:mt-0 xl:block">
                    {p.demo ? (
                      p.demo.published ? (
                        <a href={`/s/${p.demo.slug}`} target="_blank" rel="noreferrer" className="font-semibold text-sauge underline-offset-2 hover:underline" data-demo="publiee">Démo en ligne ↗</a>
                      ) : (
                        <span className="font-semibold text-cuivre-800" data-demo="brouillon">Démo prête</span>
                      )
                    ) : (
                      <span className="text-encre/45" data-demo="aucune">Sans démo</span>
                    )}
                    <span className="text-encre/55 tabular-nums xl:block" data-ajoute><span className="xl:hidden">Ajouté le </span>{day(p.createdAt)}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 xl:mt-0 xl:flex-nowrap xl:justify-end" data-actions>
                    {tel ? (
                      <a href={`tel:${tel}`} className={btn.small} data-appeler><Icon name="phone" className="h-3.5 w-3.5 text-sauge" /> Appeler</a>
                    ) : (
                      <span className={`${btn.small} cursor-not-allowed opacity-40`} aria-disabled title="Aucun numéro connu" data-appeler-indisponible><Icon name="phone" className="h-3.5 w-3.5" /> Appeler</span>
                    )}
                    {p.demo ? (
                      <Link href={`/app/sites/${p.demo.id}`} className={btn.small} data-voir-demo>Voir la démo</Link>
                    ) : (
                      <Link href={`/app/prospects/${p.id}/demo`} className={btn.small} data-creer-demo>Créer une démo</Link>
                    )}
                    <Link href={`/app/prospects/${p.id}`} className="inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-cuivre-800 transition hover:bg-cuivre-100" data-fiche>Fiche <Icon name="chevron" className="h-3 w-3" /></Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {page.total > 0 && (
        <nav className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm" aria-label="Pagination" data-pagination>
          <label className="flex items-center gap-2 text-encre/60">
            Par page
            <select aria-label="Prospects par page" value={query.size} onChange={(e) => go({ size: Number(e.target.value) })} className={field} data-par-page>
              {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <PageLink href={query.page > 1 ? listHref({ ...query, page: query.page - 1 }, keep) : null} label="Précédent" rel="prev" />
            {pageNumbers(query.page, last).map((n, i) =>
              n === 0 ? (
                <span key={`e${i}`} className="px-1 text-encre/40" aria-hidden>…</span>
              ) : n === query.page ? (
                <span key={n} aria-current="page" className="grid h-9 min-w-9 place-items-center rounded-lg bg-cuivre px-2.5 font-semibold text-white tabular-nums shadow-[0_0_18px_rgb(74_133_242/0.35)]" data-page-courante={n}>{n}</span>
              ) : (
                <Link key={n} href={listHref({ ...query, page: n }, keep)} scroll={false} className="grid h-9 min-w-9 place-items-center rounded-lg border border-encre/15 bg-white px-2.5 font-semibold text-encre tabular-nums transition hover:border-encre/50" data-page={n}>{n}</Link>
              ),
            )}
            <PageLink href={query.page < last ? listHref({ ...query, page: query.page + 1 }, keep) : null} label="Suivant" rel="next" />
          </div>
        </nav>
      )}
      {adding && <AddProspectDialog onClose={() => setAdding(false)} />}
    </div>
  );
}

function PageLink({ href, label, rel }: { href: string | null; label: string; rel: "prev" | "next" }) {
  const cls = "rounded-lg border px-3.5 py-2 font-semibold transition";
  if (!href) return <span className={`${cls} cursor-not-allowed border-encre/10 text-encre/30`} aria-disabled data-page-lien={rel}>{label}</span>;
  return <Link href={href} rel={rel} scroll={false} className={`${cls} border-encre/15 bg-white text-encre hover:border-encre/50`} data-page-lien={rel}>{label}</Link>;
}
