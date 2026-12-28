"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { input } from "@/components/ui/styles";
import type { LibraryItem } from "@/lib/studio/db";
import { seconds } from "@/lib/studio/text";
import { KINDS, labelOf, LEVELS, OUTCOMES } from "@/lib/studio/types";

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Bibliothèque des abonnés : scripts publiés à lire, et méthodes par domaine. */
export function ScriptLibrary({ items, children }: { items: LibraryItem[]; children: ReactNode }) {
  const [tab, setTab] = useState<"scripts" | "methodes">(items.length ? "scripts" : "methodes");
  const [f, setF] = useState({ q: "", trade: "", level: "", outcome: "" });
  const uniq = (k: "trade") => [...new Set(items.map((i) => i[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const shown = useMemo(() => items.filter((i) => (!f.trade || i.trade === f.trade) && (!f.level || i.level === f.level) && (!f.outcome || i.outcome === f.outcome) && (!f.q || fold(`${i.title} ${i.trade} ${i.category} ${i.main_objection} ${i.prospect_type}`).includes(fold(f.q)))), [items, f]);
  const pick = (k: keyof typeof f, label: string, options: readonly (readonly [string, string])[]) => <label className="min-w-36 flex-1 sm:flex-none"><span className="sr-only">{label}</span><select className={input} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="">{label}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Contenu">
        {([["scripts", "Scripts à lire"], ["methodes", "Méthodes et réponses"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? "bg-encre text-ivoire" : "text-encre/80 ring-1 ring-encre/20"}`} data-contenu={k}>{l}</button>)}
      </div>
      {tab === "methodes" ? children : (
        <div className="space-y-4" data-bibliotheque-scripts>
          <div className="flex flex-wrap gap-3">
            <label className="min-w-52 flex-1"><span className="sr-only">Rechercher un script</span><input type="search" className={`${input} text-[16px]`} placeholder="Métier, objection…" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></label>
            {pick("trade", "Tous les métiers", uniq("trade").map((x) => [x, x] as const))}{pick("level", "Toutes les difficultés", LEVELS)}{pick("outcome", "Tous les résultats", OUTCOMES)}
          </div>
          {shown.length ? (
            <ul className="divide-y divide-encre/10 rounded-2xl border border-encre/10 bg-white">
              {shown.map((i) => (
                <li key={i.id}>
                  <Link href={`/lecture/${i.id}`} className="block px-4 py-4 hover:bg-encre/5 sm:px-5" data-script-publie={i.id}>
                    <span className="flex items-baseline justify-between gap-4"><span className="text-[17px] font-semibold text-encre">{i.title}</span><span className="shrink-0 text-sm text-encre/65">{seconds(i.duration_sec)}</span></span>
                    <span className="mt-0.5 block text-encre/70">{[i.goal, i.prospect_type].filter(Boolean).join(". ")}</span>
                    <span className="mt-2 flex flex-wrap gap-1.5">{[labelOf(KINDS, i.kind), labelOf(LEVELS, i.level), labelOf(OUTCOMES, i.outcome), `${i.steps} répliques`].map((t) => <span key={t} className="rounded-full bg-encre/10 px-2.5 py-0.5 text-sm text-encre/85">{t}</span>)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="rounded-2xl border border-dashed border-encre/20 px-5 py-8 text-center text-encre/70">{items.length ? "Aucun script ne correspond à ces critères." : "Les premiers scripts arrivent bientôt."}</p>}
        </div>
      )}
    </div>
  );
}
