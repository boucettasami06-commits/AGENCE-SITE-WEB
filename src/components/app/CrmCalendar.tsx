"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export interface CalEvent {
  id: string;
  /** Fiche à ouvrir (un rappel sans commerce n'en a pas). */
  href: string | null;
  date: string;
  time: string | null;
  type: string;
  name: string;
  who: string | null;
  place: string | null;
  closed: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const isRdv = (t: string) => t.startsWith("RDV") || t === "Visio";

/** Calendrier du mois : rendez-vous, rappels et relances de l'équipe. */
export function CrmCalendar({ events, people }: { events: CalEvent[]; people: string[] }) {
  const today = iso(new Date());
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(today);
  const [who, setWho] = useState("");
  const shown = useMemo(() => events.filter((e) => !who || e.who === who), [events, who]);
  const byDay = useMemo(() => {
    const m = new Map<string, CalEvent[]>();
    for (const e of shown) m.set(e.date, [...(m.get(e.date) ?? []), e]);
    for (const l of m.values()) l.sort((a, b) => (a.time ?? "99").localeCompare(b.time ?? "99"));
    return m;
  }, [shown]);
  const cells = useMemo(() => {
    const first = new Date(month);
    const start = new Date(first);
    start.setDate(1 - ((first.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [month]);
  const move = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const list = byDay.get(selected) ?? [];
  const late = shown.filter((e) => e.date < today && !e.closed).length;

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_22rem]">
      <section className="rounded-2xl border border-encre/10 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => move(-1)} aria-label="Mois précédent" className="rounded-full border border-encre/15 px-3 py-1.5 text-sm font-semibold hover:border-encre/40">←</button>
          <h2 className="min-w-40 text-center font-display text-xl text-encre capitalize">{month.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</h2>
          <button onClick={() => move(1)} aria-label="Mois suivant" className="rounded-full border border-encre/15 px-3 py-1.5 text-sm font-semibold hover:border-encre/40">→</button>
          <button onClick={() => { const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); setSelected(today); }} className="rounded-full border border-encre/15 px-3 py-1.5 text-sm font-semibold hover:border-encre/40">Aujourd&apos;hui</button>
          <div className="grow" />
          {people.length > 1 && (
            <select aria-label="Membre" value={who} onChange={(e) => setWho(e.target.value)} className="rounded-full border border-encre/15 bg-white px-3 py-1.5 text-sm font-semibold">
              <option value="">Toute l&apos;équipe</option>
              {people.map((n) => <option key={n}>{n}</option>)}
            </select>
          )}
        </div>
        {late > 0 && <p className="mt-3 text-sm font-semibold text-alerte">⚑ {late} étape{late > 1 ? "s" : ""} en retard</p>}
        <div className="mt-4 grid grid-cols-7 text-center text-xs font-semibold text-encre/50">{DAYS.map((d) => <span key={d} className="py-1">{d}</span>)}</div>
        <div className="grid grid-cols-7 gap-1" data-cal>
          {cells.map((d) => {
            const k = iso(d);
            const ev = byDay.get(k) ?? [];
            const out = d.getMonth() !== month.getMonth();
            return (
              <button
                key={k}
                onClick={() => setSelected(k)}
                aria-pressed={selected === k}
                className={`min-h-20 rounded-xl border p-1.5 text-left align-top transition sm:min-h-24 ${selected === k ? "border-cuivre bg-cuivre/10" : "border-encre/10 hover:border-encre/30"} ${out ? "opacity-40" : ""}`}
              >
                <span className={`inline-grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums ${k === today ? "bg-encre text-ivoire" : "text-encre/70"}`}>{d.getDate()}</span>
                <span className="mt-1 hidden space-y-0.5 sm:block">
                  {ev.slice(0, 2).map((e) => (
                    <span key={e.id} className={`block truncate rounded px-1 py-0.5 text-[11px] ${isRdv(e.type) ? "bg-sauge-100 text-sauge" : k < today && !e.closed ? "bg-alerte/10 text-alerte" : "bg-encre/5 text-encre/75"}`}>
                      {e.time ? `${e.time} ` : ""}{e.name}
                    </span>
                  ))}
                  {ev.length > 2 && <span className="block text-[11px] text-encre/50">+ {ev.length - 2}</span>}
                </span>
                {ev.length > 0 && <span className="mt-1 block text-[11px] font-semibold text-cuivre-800 sm:hidden">{ev.length}</span>}
              </button>
            );
          })}
        </div>
      </section>
      <section className="rounded-2xl border border-encre/10 bg-white p-5 xl:sticky xl:top-6 xl:self-start">
        <h2 className="font-semibold text-encre capitalize">{selected === today ? "Aujourd'hui" : new Date(`${selected}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</h2>
        {list.length ? (
          <ul className="mt-3 space-y-3">
            {list.map((e) => (
              <li key={e.id} className="border-b border-encre/5 pb-3 text-sm last:border-0">
                <p className="text-xs font-semibold text-cuivre-800">{e.time ? `${e.time.replace(":", " h ")} · ` : ""}{e.type}</p>
                {e.href ? <Link href={e.href} className="font-semibold text-encre hover:underline">{e.name}</Link> : <p className="font-semibold text-encre">{e.name}</p>}
                <p className="text-xs text-encre/55">{[e.who, e.place].filter(Boolean).join(" · ")}</p>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-sm text-encre/55">Rien de prévu ce jour-là. Enregistrez un appel avec une prochaine étape, ou planifiez un rendez-vous depuis une fiche.</p>}
      </section>
    </div>
  );
}
