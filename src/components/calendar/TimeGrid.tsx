"use client";

import { useRef, useState } from "react";
import { catOf, fmtTime, isClosed, minToTime, timeToMin, type CalItem } from "@/lib/calendar";
import { openItem } from "./EventDialogs";

export interface Column {
  key: string;
  day: string;
  title: string;
  sub?: string;
  today?: boolean;
  items: CalItem[];
  /** Membre de la colonne (planning de l'équipe) : la création est attribuée à cette personne. */
  member?: string;
}

const HOUR = 48;

/** Place les blocs qui se chevauchent côte à côte. */
function lanes(items: CalItem[]) {
  const sorted = [...items].sort((a, b) => timeToMin(a.time)! - timeToMin(b.time)! || b.durationMin - a.durationMin);
  const out: { item: CalItem; lane: number; of: number }[] = [];
  let cluster: { item: CalItem; lane: number; end: number }[] = [];
  let clusterEnd = -1;
  const flush = () => {
    const of = Math.max(1, ...cluster.map((c) => c.lane + 1));
    for (const c of cluster) out.push({ item: c.item, lane: c.lane, of });
    cluster = [];
  };
  for (const item of sorted) {
    const start = timeToMin(item.time)!;
    const end = start + Math.max(item.durationMin, 25);
    if (cluster.length && start >= clusterEnd) flush();
    const used = new Set(cluster.filter((c) => c.end > start).map((c) => c.lane));
    let lane = 0;
    while (used.has(lane)) lane++;
    cluster.push({ item, lane, end });
    clusterEnd = Math.max(clusterEnd, end);
  }
  flush();
  return out;
}

/**
 * Grille horaire (semaine, jour, planning de l'équipe). Cliquer un créneau vide crée un événement ;
 * glisser un bloc le déplace ; la poignée du bas change sa durée.
 */
export function TimeGrid({
  columns, conflicts, late, nowMin, draggable, onCreate, onMove, onResize,
}: {
  columns: Column[];
  conflicts: Set<string>;
  late: Set<string>;
  nowMin: number;
  draggable: boolean;
  onCreate: (day: string, time: string, member?: string) => void;
  onMove: (item: CalItem, day: string, time: string) => void;
  onResize: (item: CalItem, durationMin: number) => void;
}) {
  const timed = columns.flatMap((c) => c.items.filter((i) => i.time));
  const first = Math.min(7, ...timed.map((i) => Math.floor(timeToMin(i.time)! / 60)));
  const last = Math.max(21, ...timed.map((i) => Math.min(24, Math.ceil((timeToMin(i.time)! + i.durationMin) / 60))));
  const hours = Array.from({ length: last - first }, (_, i) => first + i);
  const [resize, setResize] = useState<{ key: string; min: number } | null>(null);
  const drag = useRef<{ item: CalItem; grab: number } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const anyDay = columns.some((c) => c.items.some((i) => !i.time));
  const minuteAt = (el: HTMLElement, y: number, snap: number) => first * 60 + Math.max(0, Math.round(((y - el.getBoundingClientRect().top) / HOUR) * 60 / snap) * snap);

  return (
    <div className="mt-4 overflow-x-auto" data-grille-horaire>
      <div style={{ minWidth: columns.length > 1 ? `${3.5 + columns.length * 6.5}rem` : undefined }}>
        <div className="grid" style={{ gridTemplateColumns: `3.25rem repeat(${columns.length}, minmax(0, 1fr))` }}>
          <span />
          {columns.map((c) => (
            <div key={c.key} className={`border-l border-encre/10 px-1.5 pb-2 text-center ${c.today ? "text-cuivre-800" : "text-encre/70"}`}>
              <p className="truncate text-xs font-semibold capitalize">{c.title}</p>
              {c.sub && <p className={`mx-auto mt-0.5 inline-grid size-7 place-items-center rounded-full text-sm font-semibold tabular-nums ${c.today ? "bg-encre text-ivoire" : ""}`}>{c.sub}</p>}
            </div>
          ))}
          {anyDay && (
            <>
              <span className="pt-1 pr-2 text-right text-[10px] text-encre/45">Journée</span>
              {columns.map((c) => (
                <div key={c.key} className="space-y-1 border-t border-l border-encre/10 p-1" data-sans-heure>
                  {c.items.filter((i) => !i.time).map((i) => (
                    <button key={i.key} type="button" onClick={() => openItem(i)} className={`block w-full truncate rounded-md border px-1.5 py-0.5 text-left text-[11px] font-semibold ${catOf(i.cat).chip} ${isClosed(i) ? "line-through opacity-60" : ""}`}>
                      {late.has(i.key) && <span aria-label="En retard">⚑ </span>}{i.title}
                    </button>
                  ))}
                </div>
              ))}
            </>
          )}
        </div>
        <div className="grid border-t border-encre/10" style={{ gridTemplateColumns: `3.25rem repeat(${columns.length}, minmax(0, 1fr))` }}>
          <div>
            {hours.map((h) => <div key={h} style={{ height: HOUR }} className="-translate-y-2 pr-2 text-right text-[11px] text-encre/45 tabular-nums">{h} h</div>)}
          </div>
          {columns.map((c) => (
            <div
              key={c.key}
              role="button"
              tabIndex={0}
              aria-label={`Créer un événement, ${c.title} ${c.sub ?? ""}`}
              data-colonne={c.key}
              className={`relative cursor-cell border-l border-encre/10 ${over === c.key ? "bg-cuivre/10" : c.today ? "bg-cuivre/[0.04]" : ""}`}
              style={{ height: hours.length * HOUR, backgroundImage: "linear-gradient(to bottom, rgb(127 140 190 / 0.16) 1px, transparent 1px)", backgroundSize: `100% ${HOUR}px` }}
              onClick={(e) => e.target === e.currentTarget && onCreate(c.day, minToTime(Math.min(1410, first * 60 + Math.max(0, Math.floor(((e.clientY - e.currentTarget.getBoundingClientRect().top) / HOUR) * 2) * 30))), c.member)}
              onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && onCreate(c.day, "09:00", c.member)}
              onDragOver={(e) => { if (drag.current) { e.preventDefault(); setOver(c.key); } }}
              onDragLeave={() => setOver((o) => (o === c.key ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                const d = drag.current;
                drag.current = null;
                if (!d) return;
                const min = Math.min(1425, Math.max(0, minuteAt(e.currentTarget, e.clientY - d.grab, 15)));
                if (c.day !== d.item.day || minToTime(min) !== d.item.time) onMove(d.item, c.day, minToTime(min));
              }}
            >
              {c.today && nowMin >= first * 60 && nowMin <= last * 60 && <div className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-alerte" style={{ top: ((nowMin - first * 60) / 60) * HOUR }} data-maintenant />}
              {lanes(c.items.filter((i) => i.time)).map(({ item: i, lane, of }) => {
                const start = timeToMin(i.time)!;
                const dur = resize?.key === i.key ? resize.min : i.durationMin;
                const canDrag = draggable && !isClosed(i) && i.kind !== "indispo";
                return (
                  <div
                    key={i.key}
                    data-bloc={i.source}
                    data-titre={i.title}
                    draggable={canDrag}
                    onDragStart={(e) => { drag.current = { item: i, grab: e.clientY - e.currentTarget.getBoundingClientRect().top }; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", i.title); }}
                    onDragEnd={() => { drag.current = null; setOver(null); }}
                    className={`absolute overflow-hidden rounded-lg border text-left text-[11px] leading-tight ${catOf(i.cat).chip} ${isClosed(i) ? "opacity-55" : ""} ${conflicts.has(i.key) ? "ring-2 ring-alerte" : ""} ${canDrag ? "cursor-grab active:cursor-grabbing" : ""}`}
                    style={{ top: ((start - first * 60) / 60) * HOUR + 1, height: Math.max(22, (dur / 60) * HOUR - 2), left: `calc(${(lane / of) * 100}% + 2px)`, width: `calc(${100 / of}% - 4px)` }}
                  >
                    <button type="button" onClick={() => openItem(i)} className="block h-full w-full px-1.5 py-1 text-left" aria-label={`${i.typeLabel} : ${i.title}, ${fmtTime(i.time)}`}>
                      <span className={`block truncate font-semibold ${isClosed(i) ? "line-through" : ""}`}>{conflicts.has(i.key) && <span aria-label="Conflit d'horaire">⚠ </span>}{late.has(i.key) && <span aria-label="En retard">⚑ </span>}{i.title}</span>
                      <span className="block truncate opacity-80">{fmtTime(i.time)}{i.who && columns.length > 1 && !c.member ? ` · ${i.who}` : ""}</span>
                    </button>
                    {i.source === "event" && !isClosed(i) && draggable && (
                      <span
                        role="separator"
                        aria-label="Changer la durée"
                        data-poignee
                        className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize touch-none bg-white/25"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const y0 = e.clientY;
                          const base = i.durationMin;
                          let next = base;
                          const moveTo = (ev: PointerEvent) => {
                            next = Math.max(15, Math.min(1440 - start, Math.round((base + ((ev.clientY - y0) / HOUR) * 60) / 15) * 15));
                            setResize({ key: i.key, min: next });
                          };
                          const up = () => {
                            window.removeEventListener("pointermove", moveTo);
                            window.removeEventListener("pointerup", up);
                            setResize(null);
                            if (next !== base) onResize(i, next);
                          };
                          window.addEventListener("pointermove", moveTo);
                          window.addEventListener("pointerup", up);
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
