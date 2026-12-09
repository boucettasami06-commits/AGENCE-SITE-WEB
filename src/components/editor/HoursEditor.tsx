"use client";

import type { DayHours } from "@/lib/types";

export function HoursEditor({
  hours,
  onChange,
}: {
  hours: DayHours[];
  onChange: (h: DayHours[]) => void;
}) {
  const set = (i: number, fn: (d: DayHours) => DayHours) => onChange(hours.map((d, j) => (j === i ? fn(structuredClone(d)) : d)));
  const copyFirstOpen = () => {
    const ref = hours.find((d) => !d.closed);
    if (!ref) return;
    onChange(hours.map((d) => (d.closed ? d : { ...d, slots: ref.slots.map((s) => ({ ...s })) })));
  };
  return (
    <div className="space-y-2">
      {hours.map((d, i) => (
        <div key={d.day} className="rounded-xl border border-encre/10 bg-white p-3" data-testid={`jour-${d.day}`}>
          <div className="flex items-center justify-between gap-3">
            <span className="w-20 text-sm font-semibold text-encre">{d.day}</span>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-encre/70 select-none">
              <input
                type="checkbox"
                checked={!d.closed}
                onChange={(e) =>
                  set(i, (x) => ({ ...x, closed: !e.target.checked, slots: e.target.checked && x.slots.length === 0 ? [{ from: "09:00", to: "18:00" }] : x.slots }))
                }
                className="h-4 w-4 accent-cuivre"
                aria-label={`${d.day} ouvert`}
              />
              {d.closed ? "Fermé" : "Ouvert"}
            </label>
          </div>
          {!d.closed && (
            <div className="mt-2 space-y-2">
              {d.slots.map((s, k) => (
                <div key={k} className="flex items-center gap-2">
                  <input
                    type="time"
                    value={s.from}
                    aria-label={`${d.day} ouverture ${k + 1}`}
                    onChange={(e) => set(i, (x) => { x.slots[k].from = e.target.value; return x; })}
                    className="w-full rounded-lg border border-encre/15 px-2 py-1.5 text-sm tabular-nums"
                  />
                  <span className="text-encre/40">–</span>
                  <input
                    type="time"
                    value={s.to}
                    aria-label={`${d.day} fermeture ${k + 1}`}
                    onChange={(e) => set(i, (x) => { x.slots[k].to = e.target.value; return x; })}
                    className="w-full rounded-lg border border-encre/15 px-2 py-1.5 text-sm tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => set(i, (x) => ({ ...x, slots: x.slots.filter((_, j) => j !== k), closed: x.slots.length === 1 }))}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-encre/40 hover:bg-alerte/10 hover:text-alerte"
                    aria-label={`Supprimer le créneau ${k + 1} du ${d.day}`}
                  >
                    ×
                  </button>
                </div>
              ))}
              {d.slots.length < 3 && (
                <button
                  type="button"
                  onClick={() => set(i, (x) => ({ ...x, slots: [...x.slots, { from: "14:00", to: "19:00" }] }))}
                  className="text-xs font-semibold text-cuivre-800 hover:underline"
                >
                  + Ajouter un créneau
                </button>
              )}
            </div>
          )}
        </div>
      ))}
      <button type="button" onClick={copyFirstOpen} className="text-xs font-semibold text-encre/60 hover:text-encre">
        Appliquer les horaires du premier jour ouvert à tous les jours ouverts
      </button>
    </div>
  );
}
