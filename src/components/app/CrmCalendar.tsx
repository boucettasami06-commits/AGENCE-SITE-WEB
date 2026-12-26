"use client";

import { Icon } from "@/components/ui/Icon";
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

/** Calendrier (mois) et planning (semaine) : rendez-vous, rappels et relances de l'équipe. */
export function CrmCalendar({ events, people }: { events: CalEvent[]; people: string[] }) {
  const today = iso(new Date());
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(today);
  const [who, setWho] = useState("");
  const [mode, setMode] = useState<"mois" | "semaine">("mois");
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
  // Planning de la semaine : du lundi au dimanche autour du jour sélectionné.
  const week = useMemo(() => {
    const d = new Date(`${selected}T12:00:00`);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return x; });
  }, [selected]);
  const move = (n: number) => {
    if (mode === "mois") return setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
    const d = new Date(`${selected}T12:00:00`);
    d.setDate(d.getDate() + n * 7);
    setSelected(iso(d));
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };
  const list = byDay.get(selected) ?? [];
  const late = shown.filter((e) => e.date < today && !e.closed).length;

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_22rem]">
      <section className="rounded-2xl border border-encre/10 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-encre/15 p-0.5 text-xs font-semibold" role="group" aria-label="Vue">
            {(["mois", "semaine"] as const).map((m) => (
              <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className={`rounded-lg px-3 py-1.5 capitalize transition ${mode === m ? "bg-encre text-ivoire" : "text-encre/60 hover:text-encre"}`}>{m}</button>
            ))}
          </div>
          <button onClick={() => move(-1)} aria-label={mode === "mois" ? "Mois précédent" : "Semaine précédente"} className="rounded-lg border border-encre/15 px-3 py-1.5 text-sm font-semibold hover:border-encre/40">←</button>
          <h2 className="min-w-40 text-center font-display text-xl text-encre capitalize">
            {mode === "mois"
              ? month.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
              : `${week[0].toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} – ${week[6].toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}`}
          </h2>
          <button onClick={() => move(1)} aria-label={mode === "mois" ? "Mois suivant" : "Semaine suivante"} className="rounded-lg border border-encre/15 px-3 py-1.5 text-sm font-semibold hover:border-encre/40">→</button>
          <button onClick={() => { const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); setSelected(today); }} className="rounded-lg border border-encre/15 px-3 py-1.5 text-sm font-semibold hover:border-encre/40">Aujourd&apos;hui</button>
          <div className="grow" />
          {people.length > 1 && (
            <select aria-label="Membre" value={who} onChange={(e) => setWho(e.target.value)} className="rounded-lg border border-encre/15 bg-white px-3 py-1.5 text-sm font-semibold">
              <option value="">Toute l&apos;équipe</option>
              {people.map((n) => <option key={n}>{n}</option>)}
            </select>
          )}
        </div>
        {late > 0 && <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-alerte"><Icon name="flag" /> {late} étape{late > 1 ? "s" : ""} en retard</p>}
        {mode === "semaine" && (
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-7" data-semaine>
            {week.map((d, i) => {
              const k = iso(d);
              const ev = byDay.get(k) ?? [];
              return (
                <div key={k} className={`min-h-40 rounded-xl border p-2 ${k === today ? "border-cuivre bg-cuivre/10" : "border-encre/10"}`}>
                  <button onClick={() => setSelected(k)} aria-pressed={selected === k} className="flex w-full items-baseline justify-between gap-2 text-left">
                    <span className="text-xs font-semibold text-encre/60">{DAYS[i]}</span>
                    <span className={`inline-grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums ${k === today ? "bg-encre text-ivoire" : "text-encre/70"}`}>{d.getDate()}</span>
                  </button>
                  <ul className="mt-2 space-y-1.5">
                    {ev.map((e) => {
                      const tone = isRdv(e.type) ? "bg-sauge-100 text-sauge" : k < today && !e.closed ? "bg-alerte/10 text-alerte" : "bg-encre/5 text-encre/80";
                      const inner = (
                        <>
                          <span className="block text-[11px] font-semibold opacity-80">{e.time ? `${e.time.replace(":", " h ")} · ` : ""}{e.type}</span>
                          <span className="block truncate text-xs font-semibold">{e.name}</span>
                          {e.who && <span className="block truncate text-[11px] opacity-70">{e.who}</span>}
                        </>
                      );
                      return (
                        <li key={e.id}>
                          {e.href ? <Link href={e.href} className={`block rounded-lg px-2 py-1.5 hover:opacity-80 ${tone}`}>{inner}</Link> : <div className={`rounded-lg px-2 py-1.5 ${tone}`}>{inner}</div>}
                        </li>
                      );
                    })}
                    {ev.length === 0 && <li className="px-1 text-[11px] text-encre/35">—</li>}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
        <div className={`mt-4 grid-cols-7 text-center text-xs font-semibold text-encre/50 ${mode === "mois" ? "grid" : "hidden"}`}>{DAYS.map((d) => <span key={d} className="py-1">{d}</span>)}</div>
        <div className={`grid-cols-7 gap-1 ${mode === "mois" ? "grid" : "hidden"}`} data-cal>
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
