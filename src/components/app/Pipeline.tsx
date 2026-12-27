"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { updateProspect } from "@/app/actions";
import { pipelineMore } from "@/app/pipeline-actions";
import { PageHead } from "@/components/app/CrmUi";
import { useStages } from "@/components/app/Stages";
import { btn, input } from "@/components/ui/styles";
import { mergeColumns, moveCard, PIPELINE_STEP, type PipelineCard, type PipelineColumn } from "@/lib/pipeline";
import type { ProspectStatus } from "@/lib/types";

const DOT: Record<ProspectStatus, string> = {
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

const shortDay = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });

/**
 * Pipeline du CRM : une colonne par étape, les fiches en cartes. Une carte change d'étape en la glissant
 * dans une autre colonne (souris) ou par son menu « Étape » (téléphone, clavier). L'étape est enregistrée aussitôt.
 */
export function Pipeline({ columns: fromServer, q, membre, space, meId, members, today }: {
  columns: PipelineColumn[];
  q: string;
  /** Espace d'équipe demandé dans l'adresse (null : le sien). */
  membre: string | null;
  space: string;
  meId: string;
  members: { userId: string; name: string }[] | null;
  today: string;
}) {
  const stages = useStages();
  const [columns, setColumns] = useState(fromServer);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<ProspectStatus | null>(null);
  const [drag, setDrag] = useState<{ id: string; from: ProspectStatus } | null>(null);
  const [over, setOver] = useState<ProspectStatus | null>(null);
  const [, start] = useTransition();
  const rail = useRef<HTMLDivElement>(null);
  // Le serveur fait foi à chaque mise à jour ; les tranches déjà chargées restent affichées.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setColumns((shown) => mergeColumns(fromServer, shown));
  }, [fromServer]);

  // Pendant qu'une carte est tenue près d'un bord, le rail des colonnes défile : toutes les étapes restent atteignables.
  const pointer = useRef<number | null>(null);
  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    pointer.current = null;
    const timer = setInterval(() => {
      const el = rail.current;
      const x = pointer.current;
      if (!el || x === null) return;
      const box = el.getBoundingClientRect();
      const edge = 90;
      if (x > box.right - edge) el.scrollLeft += Math.ceil(((x - (box.right - edge)) / edge) * 22);
      else if (x < box.left + edge) el.scrollLeft -= Math.ceil(((box.left + edge - x) / edge) * 22);
    }, 16);
    return () => clearInterval(timer);
  }, [dragging]);

  const label = (id: ProspectStatus) => stages.find((s) => s.id === id)?.label ?? id;
  const total = columns.reduce((n, c) => n + c.total, 0);
  const nameOf = (id: string | null) => members?.find((m) => m.userId === id)?.name ?? null;

  const move = (card: PipelineCard, to: ProspectStatus) => {
    if (card.status === to || busy[card.id]) return;
    const before = columns;
    setError(null);
    setColumns((c) => moveCard(c, card.id, to));
    setBusy((b) => ({ ...b, [card.id]: true }));
    start(async () => {
      try {
        await updateProspect(card.id, { status: to });
      } catch {
        setColumns(before);
        setError(`« ${card.name} » n'a pas pu être déplacé. Réessayez.`);
      } finally {
        setBusy((b) => ({ ...b, [card.id]: false }));
      }
    });
  };

  const more = (col: PipelineColumn) => {
    setLoading(col.id);
    setError(null);
    pipelineMore(col.id, Math.floor(col.cards.length / PIPELINE_STEP) + 1, { q, membre })
      .then(({ cards, total: n }) =>
        setColumns((cs) => {
          // Une fiche déplacée entre-temps peut revenir dans la tranche : elle n'est jamais affichée deux fois.
          const shown = new Set(cs.flatMap((c) => c.cards.map((k) => k.id)));
          return cs.map((c) => (c.id === col.id ? { ...c, total: Math.max(n, c.cards.length), cards: [...c.cards, ...cards.filter((k) => !shown.has(k.id))] } : c));
        }),
      )
      .catch(() => setError("La suite de la colonne n'a pas pu être chargée. Réessayez."))
      .finally(() => setLoading(null));
  };

  const href = (extra: Record<string, string | null>) => {
    const p = new URLSearchParams();
    const all = { q: q || null, membre, ...extra };
    for (const [k, v] of Object.entries(all)) if (v) p.set(k, v);
    const s = p.toString();
    return `/app/pipeline${s ? `?${s}` : ""}`;
  };

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8" data-pipeline>
      <PageHead title="Pipeline" sub="Vos prospects par étape. Glissez une carte dans une autre colonne, ou changez son étape depuis la carte.">
        <Link href="/app/prospects" className={btn.ghost}>Voir en liste</Link>
      </PageHead>

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <form action="/app/pipeline" className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-md" role="search">
          {membre && <input type="hidden" name="membre" value={membre} />}
          <input className={input} type="search" name="q" defaultValue={q} placeholder="Rechercher un nom, une ville, un métier" aria-label="Rechercher dans le pipeline" />
          <button type="submit" className={btn.small}>Chercher</button>
          {q && <Link href={href({ q: null })} className="shrink-0 text-sm font-semibold text-encre/70 underline underline-offset-4">Effacer</Link>}
        </form>
        {members && (
          <p className="flex flex-wrap items-center gap-1.5 text-sm" data-pipeline-espace>
            {[{ id: null as string | null, label: "Mes prospects" }, { id: "tous", label: "Toute l'équipe" }].map((s) => {
              const on = s.id === null ? space === meId : space === s.id;
              return <Link key={s.label} href={href({ membre: s.id })} aria-current={on ? "page" : undefined} className={`rounded-full px-3 py-1.5 font-semibold ${on ? "bg-encre text-ivoire" : "border border-encre/20 text-encre/75 hover:border-encre/50"}`}>{s.label}</Link>;
            })}
          </p>
        )}
        <p className="ml-auto text-sm font-semibold text-encre tabular-nums" role="status" data-pipeline-total={total}>{total.toLocaleString("fr-FR")} prospect{total > 1 ? "s" : ""}{q ? ` pour « ${q} »` : ""}</p>
      </div>

      {/* Sur téléphone : accès direct à une étape. */}
      <nav className="mt-4 flex gap-1.5 overflow-x-auto pb-1 lg:hidden" aria-label="Aller à une étape">
        {columns.map((c) => (
          <button key={c.id} type="button" onClick={() => rail.current?.querySelector(`[data-colonne="${c.id}"]`)?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" })} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-encre/15 px-3 py-1.5 text-sm font-semibold text-encre/80">
            <span aria-hidden className={`h-2 w-2 rounded-full ${DOT[c.id]}`} />
            {label(c.id)} <span className="tabular-nums text-encre/55">{c.total.toLocaleString("fr-FR")}</span>
          </button>
        ))}
      </nav>

      {error && <p className="mt-3 rounded-xl bg-alerte/10 px-4 py-2.5 text-sm font-semibold text-alerte" role="alert" data-pipeline-erreur>{error}</p>}

      <div ref={rail} onDragOver={(e) => { pointer.current = e.clientX; }} className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 lg:snap-none" data-pipeline-colonnes>
        {columns.map((col) => {
          const target = drag && drag.from !== col.id;
          return (
            <section
              key={col.id}
              data-colonne={col.id}
              data-total={col.total}
              aria-label={`${label(col.id)} : ${col.total} prospect${col.total > 1 ? "s" : ""}`}
              onDragOver={(e) => { if (target) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; if (over !== col.id) setOver(col.id); } }}
              onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((o) => (o === col.id ? null : o)); }}
              onDrop={(e) => {
                e.preventDefault();
                const card = drag && columns.find((c) => c.id === drag.from)?.cards.find((k) => k.id === drag.id);
                setDrag(null);
                setOver(null);
                if (card) move(card, col.id);
              }}
              className={`flex w-[84vw] max-w-[19rem] shrink-0 snap-start flex-col rounded-2xl border p-2.5 transition sm:w-[17.5rem] lg:max-h-[calc(100vh-15rem)] ${over === col.id && target ? "border-cuivre bg-cuivre/10" : "border-encre/10 bg-encre/[0.03]"}`}
            >
              <header className="flex items-center gap-2 px-1.5 pb-2">
                <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[col.id]}`} />
                <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-encre">{label(col.id)}</h2>
                <span className="rounded-full bg-encre/10 px-2 py-0.5 text-xs font-semibold text-encre tabular-nums" data-compteur>{col.total.toLocaleString("fr-FR")}</span>
              </header>
              <ul className="flex min-h-16 flex-1 flex-col gap-2 lg:overflow-y-auto">
                {col.cards.map((p) => {
                  const tel = p.phone?.replace(/[^\d+]/g, "");
                  const late = p.followUpDate && p.followUpDate < today;
                  return (
                    <li
                      key={p.id}
                      data-carte={p.id}
                      draggable={!busy[p.id]}
                      onDragStart={(e) => { e.dataTransfer.setData("text/plain", p.id); e.dataTransfer.effectAllowed = "move"; setDrag({ id: p.id, from: col.id }); }}
                      onDragEnd={() => { setDrag(null); setOver(null); }}
                      className={`rounded-xl border border-encre/10 bg-white p-3 text-sm transition lg:cursor-grab lg:active:cursor-grabbing ${drag?.id === p.id ? "opacity-40" : ""} ${busy[p.id] ? "opacity-60" : ""}`}
                    >
                      <div className="flex min-w-0 items-start gap-1.5">
                        <Link href={`/app/prospects/${p.id}`} draggable={false} className="min-w-0 flex-1 font-semibold break-words text-encre hover:underline" data-nom>{p.name}</Link>
                        {p.priority === "haute" && <span className="shrink-0 rounded bg-alerte/10 px-1.5 py-0.5 text-[10px] font-bold text-alerte uppercase" title="Priorité haute">Prioritaire</span>}
                        {p.fictitious && <span className="shrink-0 rounded bg-encre/5 px-1.5 py-0.5 text-[10px] font-bold text-encre/60 uppercase" title="Donnée de démonstration : ce commerce n'existe pas.">Fictif</span>}
                      </div>
                      <p className="mt-0.5 text-xs text-encre/60">{[p.activity, p.city, members && space !== meId ? (nameOf(p.assignedTo) ?? "Non attribué") : null].filter(Boolean).join(" · ")}</p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        {tel ? <a href={`tel:${tel}`} draggable={false} className="font-semibold text-cuivre-800 tabular-nums underline-offset-2 hover:underline">{p.phone}</a> : <span className="text-encre/40">Pas de numéro</span>}
                        {p.followUpDate && <span className={`rounded-full px-2 py-0.5 font-semibold ${late ? "bg-alerte/10 text-alerte" : "bg-encre/5 text-encre/70"}`} title={late ? "Relance en retard" : "Prochaine relance"}>{late ? "En retard · " : ""}{shortDay(p.followUpDate)}</span>}
                        {p.demo && <span className="rounded-full bg-sauge-100 px-2 py-0.5 font-semibold text-sauge">Démo</span>}
                      </p>
                      <label className="mt-2 flex items-center gap-2 text-xs text-encre/60">
                        <span className="shrink-0">Étape</span>
                        <select aria-label={`Étape de ${p.name}`} value={p.status} disabled={busy[p.id]} onChange={(e) => move(p, e.target.value as ProspectStatus)} className="min-h-9 w-full min-w-0 cursor-pointer rounded-lg border border-encre/15 bg-transparent px-2 py-1 text-sm font-medium text-encre" data-etape>
                          {stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                        </select>
                      </label>
                    </li>
                  );
                })}
                {col.cards.length === 0 && <li className="grid flex-1 place-items-center rounded-xl border border-dashed border-encre/15 px-3 py-6 text-center text-xs text-encre/50" data-colonne-vide>{target ? "Déposez la carte ici" : "Aucun prospect à cette étape"}</li>}
              </ul>
              <footer className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1.5 text-xs">
                {col.cards.length < col.total ? (
                  <button type="button" onClick={() => more(col)} disabled={loading !== null} className="rounded-full border border-encre/20 px-3 py-1.5 font-semibold text-encre hover:border-encre/50 disabled:opacity-50" data-suite>
                    {loading === col.id ? "Chargement…" : `Afficher la suite (${(col.total - col.cards.length).toLocaleString("fr-FR")})`}
                  </button>
                ) : <span />}
                {col.total > 0 && <Link href={`/app/prospects?statut=${col.id}${q ? `&q=${encodeURIComponent(q)}` : ""}${membre ? `&membre=${membre}` : ""}`} className="font-semibold text-encre/70 underline underline-offset-4 hover:text-encre">Ouvrir en liste</Link>}
              </footer>
            </section>
          );
        })}
      </div>
    </div>
  );
}
