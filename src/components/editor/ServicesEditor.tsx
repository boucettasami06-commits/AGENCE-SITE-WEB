"use client";

import { newId } from "@/lib/sites/content";
import type { ServiceItem } from "@/lib/types";

const cls = "w-full rounded-lg border border-encre/15 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-cuivre";

export function ServicesEditor({ items, onChange }: { items: ServiceItem[]; onChange: (s: ServiceItem[]) => void }) {
  const set = (i: number, patch: Partial<ServiceItem>) => onChange(items.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {items.map((s, i) => (
        <div key={s.id} className="space-y-2 rounded-xl border border-encre/10 bg-white p-3">
          <div className="flex gap-2">
            <input value={s.name} onChange={(e) => set(i, { name: e.target.value })} placeholder="Prestation" className={`${cls} font-semibold`} aria-label={`Nom de la prestation ${i + 1}`} />
            <input value={s.price} onChange={(e) => set(i, { price: e.target.value })} placeholder="Prix" className={`${cls} w-32 shrink-0`} aria-label={`Prix de la prestation ${i + 1}`} />
          </div>
          <input value={s.description} onChange={(e) => set(i, { description: e.target.value })} placeholder="Description courte" className={cls} aria-label={`Description de la prestation ${i + 1}`} />
          <div className="flex justify-end gap-1 text-xs">
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="rounded px-2 py-1 text-encre/50 hover:bg-ivoire-200 disabled:opacity-30" aria-label="Monter">↑</button>
            <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="rounded px-2 py-1 text-encre/50 hover:bg-ivoire-200 disabled:opacity-30" aria-label="Descendre">↓</button>
            <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="rounded px-2 py-1 font-semibold text-alerte/70 hover:bg-alerte/10">Supprimer</button>
          </div>
        </div>
      ))}
      {items.length < 20 && (
        <button
          type="button"
          onClick={() => onChange([...items, { id: newId(), name: "", description: "", price: "" }])}
          className="w-full rounded-xl border border-dashed border-encre/25 py-2.5 text-sm font-semibold text-encre/60 hover:border-cuivre hover:text-cuivre-800"
        >
          + Ajouter une prestation
        </button>
      )}
    </div>
  );
}
