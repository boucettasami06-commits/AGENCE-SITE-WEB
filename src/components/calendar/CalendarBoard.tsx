"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { moveItem, resizeEvent, setItemDone } from "@/app/calendar-actions";
import {
  addDays, addMonths, CATEGORIES, catOf, conflicts as findConflicts, fmtTime, isClosed, isLate, isoDay, monthGrid, parseDay, sortItems, STATUS_LABEL, weekStart,
  type CalItem, type Category,
} from "@/lib/calendar";
import { errorText } from "@/lib/errors";
import { openEvent, openItem, type Member } from "./EventDialogs";
import { TimeGrid, type Column } from "./TimeGrid";

export type View = "mois" | "semaine" | "jour" | "agenda" | "equipe" | "commercial";
const VIEWS: { id: View; label: string }[] = [
  { id: "mois", label: "Mois" },
  { id: "semaine", label: "Semaine" },
  { id: "jour", label: "Jour" },
  { id: "agenda", label: "Agenda" },
  { id: "equipe", label: "Équipe" },
  { id: "commercial", label: "Commercial" },
];
const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
type StatusFilter = "" | "ouverts" | "termines" | "annules" | "retard";
const norm = (s: string | null | undefined) => (s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const long = (d: string, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) => parseDay(d).toLocaleDateString("fr-FR", o);

const tick = (cb: () => void) => {
  const t = setInterval(cb, 30_000);
  return () => clearInterval(t);
};
/** Jour et minute de l'utilisateur (son fuseau), sans écart entre le rendu du serveur et celui du navigateur. */
export function useNow(serverToday: string) {
  const today = useSyncExternalStore(tick, () => isoDay(new Date()), () => serverToday);
  const nowMin = useSyncExternalStore(tick, () => new Date().getHours() * 60 + new Date().getMinutes(), () => -1);
  return { today, nowMin };
}
const narrowQuery = (cb: () => void) => {
  const m = window.matchMedia("(max-width: 767px)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useNarrow = () => useSyncExternalStore(narrowQuery, () => window.matchMedia("(max-width: 767px)").matches, () => false);

export function ItemRow({ item, late, conflict, showDay, onDone, left, right }: { item: CalItem; late: boolean; conflict: boolean; showDay?: boolean; onDone?: (i: CalItem) => void; left?: React.ReactNode; right?: React.ReactNode }) {
  const cat = catOf(item.cat);
  const closed = isClosed(item);
  return (
    <li className="flex items-start gap-2.5 py-2.5" data-element={item.source} data-titre={item.title}>
      {left}
      {onDone && item.source !== "prospect" && item.kind !== "indispo" ? (
        <button type="button" onClick={() => onDone(item)} aria-label={closed ? `Rouvrir : ${item.title}` : `Terminer : ${item.title}`} aria-pressed={item.done} className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border text-[11px] ${item.done ? "border-sauge bg-sauge text-white" : "border-encre/30 hover:border-encre"}`} data-cocher>
          {item.done ? "✓" : ""}
        </button>
      ) : (
        <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${cat.dot}`} aria-hidden />
      )}
      <button type="button" onClick={() => openItem(item)} className="min-w-0 flex-1 text-left">
        <span className="block text-xs font-semibold text-cuivre-800">
          {showDay && `${long(item.day, { weekday: "short", day: "numeric", month: "short" })} · `}
          {item.time ? `${fmtTime(item.time)} · ` : ""}
          {item.typeLabel}
          {late && <span className="ml-1.5 text-alerte">⚑ en retard</span>}
          {conflict && <span className="ml-1.5 text-alerte">⚠ conflit</span>}
        </span>
        <span className={`block truncate text-sm font-semibold text-encre ${closed ? "line-through opacity-60" : ""}`}>{item.title}</span>
        <span className="block truncate text-xs text-encre/55">{[item.source !== "prospect" ? item.prospectName : null, item.who, item.place, closed ? STATUS_LABEL[item.status] : null].filter(Boolean).join(" · ")}</span>
      </button>
      {right}
    </li>
  );
}

export function CalendarBoard({
  items, from, to, serverToday, members, meId, initialDay, initialView,
}: {
  items: CalItem[];
  from: string;
  to: string;
  serverToday: string;
  members: Member[];
  meId: string | null;
  initialDay: string;
  initialView: View;
}) {
  const router = useRouter();
  const { today, nowMin } = useNow(serverToday);
  const narrow = useNarrow();
  const team = members.length > 1;
  const [view, setView] = useState<View>(initialView === "equipe" && !team ? "mois" : initialView);
  const [day, setDay] = useState(initialDay);
  const [q, setQ] = useState("");
  const [cats, setCats] = useState<Category[]>([]);
  const [who, setWho] = useState("");
  const [status, setStatus] = useState<StatusFilter>("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const drag = useRef<CalItem | null>(null);
  const [over, setOver] = useState<string | null>(null);

  // L'adresse suit la vue et le jour ; hors de la période chargée, le serveur renvoie la suite.
  useEffect(() => {
    const url = `/app/calendrier?vue=${view}&jour=${day}`;
    if (day < from || day > to) router.replace(url, { scroll: false });
    else window.history.replaceState(null, "", url);
    // « items » : après chaque mise à jour des données, l'adresse est reposée (un rechargement garde la vue et le jour).
  }, [view, day, from, to, router, items]);

  const act = (fn: () => Promise<unknown>) =>
    start(async () => {
      setError("");
      try {
        // L'action revalide l'espace de travail : la page affichée se met à jour avec sa réponse.
        await fn();
      } catch (e) {
        setError(errorText(e));
      }
    });

  const lateKeys = useMemo(() => new Set(items.filter((i) => isLate(i, today, nowMin < 0 ? 0 : nowMin)).map((i) => i.key)), [items, today, nowMin]);
  const clash = useMemo(() => findConflicts(items), [items]);
  const shown = useMemo(() => {
    const text = norm(q.trim());
    return items.filter((i) => {
      if (cats.length && !cats.includes(i.cat)) return false;
      if (who && (i.assignedTo ?? "") !== who) return false;
      if (status === "ouverts" && isClosed(i)) return false;
      if (status === "termines" && !i.done && i.status !== "termine") return false;
      if (status === "annules" && i.status !== "annule" && i.status !== "manque") return false;
      if (status === "retard" && !lateKeys.has(i.key)) return false;
      if (text && ![i.title, i.prospectName, i.place, i.typeLabel, i.who, i.notes].some((v) => norm(v).includes(text))) return false;
      return true;
    });
  }, [items, q, cats, who, status, lateKeys]);
  const byDay = useMemo(() => {
    const m = new Map<string, CalItem[]>();
    for (const i of shown) m.set(i.day, [...(m.get(i.day) ?? []), i]);
    return m;
  }, [shown]);
  const filtered = Boolean(q.trim() || cats.length || who || status);

  const step = (n: number) => setDay((d) => (view === "mois" ? addMonths(d, n) : view === "semaine" || view === "commercial" ? addDays(d, 7 * n) : view === "agenda" ? addDays(d, 14 * n) : addDays(d, n)));
  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart(day), i)), [day]);
  const title =
    view === "mois" ? long(day, { month: "long", year: "numeric" })
    : view === "semaine" || view === "commercial" ? `${long(week[0], { day: "numeric", month: "short" })} – ${long(week[6], { day: "numeric", month: "short", year: "numeric" })}`
    : view === "agenda" ? `À partir du ${long(day, { day: "numeric", month: "long" })}`
    : long(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const done = (i: CalItem) => (i.done || i.source === "reminder" || (i.kind === "tache" && !i.prospectId) ? act(() => setItemDone(i.source, i.id, i.day, !i.done)) : openItem(i));
  const create = (d: string, time?: string, member?: string) => openEvent({ type: time ? "rdv_client" : "tache", day: d, ...(time ? { time } : {}), assignedTo: member ?? undefined });
  const move = (i: CalItem, d: string, time?: string) => act(() => moveItem(i.source, i.id, i.day, d, time));
  const grid = { conflicts: clash, late: lateKeys, nowMin, onCreate: create, onMove: (i: CalItem, d: string, t: string) => move(i, d, t), onResize: (i: CalItem, min: number) => act(() => resizeEvent(i.id, min)) };

  const dayColumns = (days: string[]): Column[] => days.map((d) => ({ key: d, day: d, title: long(d, { weekday: "short" }), sub: String(parseDay(d).getDate()), today: d === today, items: byDay.get(d) ?? [] }));
  const list = (byDay.get(day) ?? []).slice().sort(sortItems);
  const lateList = shown.filter((i) => lateKeys.has(i.key)).sort(sortItems);
  const clashList = shown.filter((i) => clash.has(i.key) && i.day >= today).sort(sortItems);
  const pill = "rounded-full border border-encre/15 px-3 py-1.5 text-sm font-semibold text-encre hover:border-encre/40";

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]" data-calendrier data-vue={view} data-jour={day}>
      <section className="min-w-0 rounded-2xl border border-encre/10 bg-white p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="-mx-1 flex max-w-full overflow-x-auto px-1" role="group" aria-label="Vue">
            <div className="flex rounded-full border border-encre/15 p-0.5 text-xs font-semibold">
              {VIEWS.filter((v) => v.id !== "equipe" || team).map((v) => (
                <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)} data-vue-bouton={v.id} className={`rounded-full px-3 py-1.5 whitespace-nowrap transition ${view === v.id ? "bg-encre text-ivoire" : "text-encre/60 hover:text-encre"}`}>{v.label}</button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => step(-1)} aria-label="Précédent" className={pill} data-precedent>←</button>
            <button type="button" onClick={() => setDay(today)} className={pill} data-aujourdhui>Aujourd&apos;hui</button>
            <button type="button" onClick={() => step(1)} aria-label="Suivant" className={pill} data-suivant>→</button>
          </div>
          <h2 className="min-w-0 flex-1 font-display text-lg text-encre capitalize sm:text-xl" data-titre-periode>{title}</h2>
          {pending && <span className="text-xs text-encre/50" role="status">Enregistrement…</span>}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un événement, un prospect…" aria-label="Rechercher dans le calendrier" className="min-w-40 flex-1 rounded-full border border-encre/15 bg-white px-3.5 py-1.5 text-sm text-encre" data-recherche-calendrier />
          {team && (
            <select aria-label="Collaborateur" value={who} onChange={(e) => setWho(e.target.value)} className="rounded-full border border-encre/15 bg-white px-3 py-1.5 text-sm font-semibold text-encre" data-filtre-membre>
              <option value="">Toute l&apos;équipe</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.id === meId ? `${m.name} (moi)` : m.name}</option>)}
            </select>
          )}
          <select aria-label="Statut" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} className="rounded-full border border-encre/15 bg-white px-3 py-1.5 text-sm font-semibold text-encre" data-filtre-statut>
            <option value="">Tous les statuts</option>
            <option value="ouverts">À faire et prévus</option>
            <option value="retard">En retard</option>
            <option value="termines">Terminés</option>
            <option value="annules">Annulés et manqués</option>
          </select>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Catégories" data-legende>
          {CATEGORIES.map((c) => {
            const on = cats.includes(c.id);
            return (
              <button key={c.id} type="button" aria-pressed={on} onClick={() => setCats((x) => (on ? x.filter((y) => y !== c.id) : [...x, c.id]))} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${on ? c.chip : "border-encre/15 text-encre/65 hover:border-encre/40"}`} data-categorie={c.id}>
                <span className={`size-2 rounded-full ${c.dot}`} aria-hidden />{c.label}
              </button>
            );
          })}
          {filtered && <button type="button" onClick={() => { setQ(""); setCats([]); setWho(""); setStatus(""); }} className="rounded-full px-2.5 py-1 text-xs font-semibold text-encre/60 underline">Tout afficher</button>}
        </div>

        {error && <p role="alert" className="mt-3 rounded-xl bg-alerte/10 px-3 py-2 text-sm text-alerte">{error}</p>}
        {clashList.length > 0 && (
          <p className="mt-3 rounded-xl bg-alerte/10 px-3 py-2 text-sm text-alerte" data-conflits>
            ⚠ {clashList.length} rendez-vous en conflit d&apos;horaire :{" "}
            {clashList.slice(0, 4).map((i, n) => (
              <button key={i.key} type="button" className="font-semibold underline" onClick={() => { setDay(i.day); openItem(i); }}>{n > 0 && ", "}{i.title} ({long(i.day, { day: "numeric", month: "short" })} {fmtTime(i.time)})</button>
            ))}
            {clashList.length > 4 && "…"}
          </p>
        )}

        {view === "mois" && (
          <>
            <div className="mt-4 grid grid-cols-7 text-center text-xs font-semibold text-encre/50">{DAYS.map((d) => <span key={d} className="py-1">{d}</span>)}</div>
            <div className="grid grid-cols-7 gap-1" data-mois>
              {monthGrid(day).map((d) => {
                const ev = (byDay.get(d) ?? []).slice().sort(sortItems);
                const out = d.slice(0, 7) !== day.slice(0, 7);
                return (
                  <div
                    key={d}
                    data-jour-case={d}
                    onDragOver={(e) => { if (drag.current) { e.preventDefault(); setOver(d); } }}
                    onDragLeave={() => setOver((o) => (o === d ? null : o))}
                    onDrop={(e) => { e.preventDefault(); setOver(null); const i = drag.current; drag.current = null; if (i && i.day !== d) move(i, d); }}
                    className={`group relative min-h-16 rounded-xl border p-1 transition sm:min-h-28 sm:p-1.5 ${over === d ? "border-cuivre bg-cuivre/20" : day === d ? "border-cuivre bg-cuivre/10" : "border-encre/10 hover:border-encre/30"} ${out ? "opacity-45" : ""}`}
                  >
                    <button type="button" onClick={() => setDay(d)} aria-pressed={day === d} aria-label={`${long(d)}${ev.length ? `, ${ev.length} élément${ev.length > 1 ? "s" : ""}` : ""}`} className="absolute inset-0 rounded-xl" />
                    <span className={`pointer-events-none relative inline-grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums ${d === today ? "bg-encre text-ivoire" : "text-encre/70"}`}>{parseDay(d).getDate()}</span>
                    <button type="button" onClick={() => create(d)} aria-label={`Ajouter le ${long(d)}`} className="absolute top-1 right-1 hidden size-6 place-items-center rounded-full border border-encre/20 text-sm text-encre/70 sm:group-hover:grid hover:border-encre" data-ajouter-jour>+</button>
                    <span className="pointer-events-none relative mt-1 hidden space-y-0.5 sm:block">
                      {ev.slice(0, 3).map((i) => (
                        <button
                          key={i.key}
                          type="button"
                          draggable={!isClosed(i) && i.kind !== "indispo"}
                          onDragStart={(e) => { drag.current = i; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", i.title); }}
                          onDragEnd={() => { drag.current = null; setOver(null); }}
                          onClick={() => openItem(i)}
                          data-pastille={i.source}
                          data-titre={i.title}
                          className={`pointer-events-auto block w-full truncate rounded border px-1 py-0.5 text-left text-[11px] font-medium ${catOf(i.cat).chip} ${isClosed(i) ? "line-through opacity-55" : ""} ${clash.has(i.key) ? "ring-1 ring-alerte" : ""}`}
                        >
                          {lateKeys.has(i.key) && "⚑ "}{i.time ? `${i.time} ` : ""}{i.title}
                        </button>
                      ))}
                      {ev.length > 3 && <span className="block text-[11px] text-encre/55">+ {ev.length - 3} autres</span>}
                    </span>
                    {ev.length > 0 && (
                      <span className="pointer-events-none relative mt-1 flex flex-wrap gap-0.5 sm:hidden" aria-hidden>
                        {ev.slice(0, 4).map((i) => <span key={i.key} className={`size-1.5 rounded-full ${catOf(i.cat).dot}`} />)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {view === "semaine" && (
          <>
            {narrow && (
              <div className="mt-4 grid grid-cols-7 gap-1" data-bande-semaine>
                {week.map((d, n) => (
                  <button key={d} type="button" onClick={() => setDay(d)} aria-pressed={day === d} className={`rounded-xl border py-1.5 text-center ${day === d ? "border-cuivre bg-cuivre/15" : "border-encre/10"}`}>
                    <span className="block text-[10px] font-semibold text-encre/55">{DAYS[n]}</span>
                    <span className={`mx-auto mt-0.5 inline-grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums ${d === today ? "bg-encre text-ivoire" : "text-encre"}`}>{parseDay(d).getDate()}</span>
                    <span className="mt-0.5 flex h-1.5 justify-center gap-0.5" aria-hidden>{(byDay.get(d) ?? []).slice(0, 3).map((i) => <span key={i.key} className={`size-1.5 rounded-full ${catOf(i.cat).dot}`} />)}</span>
                  </button>
                ))}
              </div>
            )}
            <TimeGrid columns={dayColumns(narrow ? [day] : week)} draggable {...grid} />
          </>
        )}
        {view === "jour" && <TimeGrid columns={dayColumns([day])} draggable {...grid} />}
        {view === "equipe" && team && (
          <TimeGrid
            columns={(who ? members.filter((m) => m.id === who) : members).map((m) => ({ key: m.id, day, title: m.id === meId ? `${m.name} (moi)` : m.name, today: day === today, member: m.id, items: (byDay.get(day) ?? []).filter((i) => i.assignedTo === m.id) }))}
            draggable={false}
            {...grid}
          />
        )}

        {view === "agenda" && (
          <div className="mt-4" data-agenda>
            {(() => {
              const days = [...byDay.keys()].filter((d) => d >= day && d <= addDays(day, 60)).sort();
              if (!days.length) return <p className="py-8 text-center text-sm text-encre/55">{filtered ? "Aucun élément ne correspond à ces filtres sur cette période." : "Rien de prévu sur les deux prochains mois."}</p>;
              return days.map((d) => (
                <div key={d} className="border-b border-encre/10 py-2 last:border-0">
                  <h3 className={`text-sm font-semibold capitalize ${d === today ? "text-cuivre-800" : "text-encre/70"}`}>{d === today ? "Aujourd'hui · " : ""}{long(d)}</h3>
                  <ul className="divide-y divide-encre/5">{(byDay.get(d) ?? []).slice().sort(sortItems).map((i) => <ItemRow key={i.key} item={i} late={lateKeys.has(i.key)} conflict={clash.has(i.key)} onDone={done} />)}</ul>
                </div>
              ));
            })()}
          </div>
        )}

        {view === "commercial" && (
          <div className="mt-4 grid gap-3 md:grid-cols-2 2xl:grid-cols-4" data-commercial>
            {(["appel", "rdv", "demo", "relance"] as Category[]).map((c) => {
              const rows = shown.filter((i) => i.cat === c && i.prospectId && i.day >= week[0] && i.day <= week[6]).sort(sortItems);
              return (
                <div key={c} className="rounded-xl border border-encre/10 p-3">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-encre"><span className={`size-2.5 rounded-full ${catOf(c).dot}`} aria-hidden />{catOf(c).label}<span className="ml-auto text-encre/55 tabular-nums">{rows.filter((i) => !isClosed(i)).length} à venir · {rows.filter((i) => i.done).length} faits</span></h3>
                  {rows.length ? <ul className="mt-1 divide-y divide-encre/5">{rows.map((i) => <ItemRow key={i.key} item={i} late={lateKeys.has(i.key)} conflict={clash.has(i.key)} showDay onDone={done} />)}</ul> : <p className="mt-2 text-xs text-encre/50">Rien cette semaine.</p>}
                </div>
              );
            })}
            <p className="text-xs text-encre/50 md:col-span-2 2xl:col-span-4">Vue commerciale : seules les actions rattachées à une fiche prospect ou client sont affichées.</p>
          </div>
        )}
      </section>

      <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
        <section className="rounded-2xl border border-encre/10 bg-white p-4 sm:p-5" data-panneau-jour>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-encre capitalize">{day === today ? "Aujourd'hui" : long(day)}</h2>
            <button type="button" onClick={() => create(day)} className="rounded-full border border-encre/15 px-3 py-1 text-xs font-semibold text-encre hover:border-encre/40" data-ajouter>+ Ajouter</button>
          </div>
          {list.length ? (
            <ul className="mt-1 divide-y divide-encre/5">{list.map((i) => <ItemRow key={i.key} item={i} late={lateKeys.has(i.key)} conflict={clash.has(i.key)} onDone={done} />)}</ul>
          ) : (
            <p className="mt-3 text-sm text-encre/55">{filtered ? "Aucun élément ne correspond à ces filtres ce jour-là." : "Rien de prévu ce jour-là. Ajoutez un rendez-vous, une tâche ou une relance."}</p>
          )}
        </section>
        {lateList.length > 0 && (
          <section className="rounded-2xl border border-alerte/30 bg-white p-4 sm:p-5" data-panneau-retard>
            <h2 className="font-semibold text-alerte">⚑ En retard ({lateList.length})</h2>
            <ul className="mt-1 divide-y divide-encre/5">{lateList.slice(0, 8).map((i) => <ItemRow key={i.key} item={i} late conflict={false} showDay onDone={done} />)}</ul>
            {lateList.length > 8 && <button type="button" className="mt-2 text-xs font-semibold text-encre/70 underline" onClick={() => { setStatus("retard"); setView("agenda"); setDay(from); }}>Voir les {lateList.length}</button>}
          </section>
        )}
        <p className="px-1 text-xs text-encre/50">
          <a href={`/api/calendrier/ics?du=${from}&au=${to}`} className="font-semibold underline" data-export-ics>Exporter en fichier .ics</a> pour l&apos;ouvrir dans un autre agenda. La synchronisation avec Google Agenda ou Outlook n&apos;est pas encore disponible.{" "}
          <Link href="/app/aujourdhui" className="underline">Voir ma journée</Link>
        </p>
      </aside>
    </div>
  );
}
