"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqCategory } from "@/lib/faq";

/** Minuscules et sans accents, pour une recherche qui tolère « reponse » comme « réponse ». */
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Met en valeur les mots cherchés dans un texte. */
function Highlight({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const folded = fold(text);
  const marks: [number, number][] = [];
  for (const w of words) {
    for (let i = folded.indexOf(w); i !== -1; i = folded.indexOf(w, i + w.length)) marks.push([i, i + w.length]);
  }
  if (!marks.length) return <>{text}</>;
  marks.sort((a, b) => a[0] - b[0]);
  const out: ReactNode[] = [];
  let at = 0;
  for (const [s, e] of marks) {
    if (s < at) continue;
    if (s > at) out.push(text.slice(at, s));
    out.push(<mark key={s} className="bg-cuivre-100 px-0.5 text-white">{text.slice(s, e)}</mark>);
    at = e;
  }
  out.push(text.slice(at));
  return <>{out}</>;
}

/** Centre d'aide : recherche instantanée, catégories et questions dépliables (plusieurs à la fois). */
export function FaqCenter() {
  const [category, setCategory] = useState<FaqCategory | "tout">("tout");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const deferred = useDeferredValue(query);
  const words = useMemo(() => fold(deferred).split(/\s+/).filter((w) => w.length > 1), [deferred]);

  // Questions qui correspondent à la recherche (toutes catégories), puis celles de la catégorie choisie.
  const matching = useMemo(() => FAQ_ITEMS.filter((it) => words.every((w) => fold(`${it.q} ${it.a}`).includes(w))), [words]);
  const shown = category === "tout" ? matching : matching.filter((it) => it.category === category);
  const countOf = (id: FaqCategory | "tout") => (id === "tout" ? matching.length : matching.filter((it) => it.category === id).length);
  const labelOf = (id: FaqCategory) => FAQ_CATEGORIES.find((c) => c.id === id)?.label ?? "";

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const allOpen = shown.length > 0 && shown.every((it) => open.has(it.id));

  return (
    <div data-faq>
      {/* Recherche */}
      <div className="faq-rise relative" style={{ animationDelay: "120ms" }}>
        <label htmlFor="faq-search" className="sr-only">Rechercher une question</label>
        <svg viewBox="0 0 24 24" aria-hidden className="pointer-events-none absolute top-1/2 left-0 size-6 -translate-y-1/2 text-white">
          <path fill="currentColor" d="M11 4a7 7 0 1 0 4.2 12.6L20 21.4 21.4 20l-4.8-4.8A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" />
        </svg>
        <input
          id="faq-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher une question..."
          autoComplete="off"
          className="w-full border-0 border-y border-white bg-ivoire py-5 pr-28 pl-10 text-xl tracking-[-0.015em] text-white outline-none focus:border-b-4 focus:border-b-ciel [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} className="absolute top-1/2 right-0 -translate-y-1/2 border border-white px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-ivoire" data-faq-reset>
            Effacer
          </button>
        )}
      </div>

      {/* Catégories */}
      <div className="faq-rise mt-10" style={{ animationDelay: "220ms" }}>
        <div role="group" aria-label="Catégories de questions" className="flex gap-x-6 overflow-x-auto [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden" data-faq-categories>
          {[{ id: "tout" as const, label: "Tout" }, ...FAQ_CATEGORIES].map((c) => {
            const n = countOf(c.id);
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(c.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 border-t-4 pt-2.5 pb-2 text-[17px] font-semibold tracking-[-0.015em] whitespace-nowrap transition-colors ${active ? "border-ciel text-white" : "border-transparent text-white/75 hover:border-white/30 hover:text-white"}`}
              >
                {c.label}
                <span className={`text-[13px] tabular-nums ${active ? "text-ciel" : "text-white/70"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Questions */}
      <div className="mt-10 max-w-5xl">
        <div className="mb-3 flex items-center justify-between gap-3 text-sm text-white/55">
          <p aria-live="polite" data-faq-count>
            {shown.length} question{shown.length > 1 ? "s" : ""}
            {words.length > 0 && ` pour « ${deferred.trim()} »`}
            {category !== "tout" && ` · ${labelOf(category)}`}
          </p>
          {shown.length > 1 && (
            <button type="button" onClick={() => setOpen(allOpen ? new Set() : new Set(shown.map((it) => it.id)))} className="font-semibold text-cuivre-800 underline-offset-4 hover:underline">
              {allOpen ? "Tout replier" : "Tout déplier"}
            </button>
          )}
        </div>

        {shown.length === 0 ? (
          <div className="border-t border-white py-10" data-faq-empty>
            <p className="text-2xl font-semibold tracking-[-0.03em] text-white">Aucune question ne correspond à votre recherche.</p>
            <p className="mt-2 text-white/60">{category !== "tout" && countOf("tout") > 0 ? `Il y a ${countOf("tout")} réponse${countOf("tout") > 1 ? "s" : ""} dans les autres catégories.` : "Essayez avec d'autres mots, ou contactez notre équipe."}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {query && <button type="button" onClick={() => setQuery("")} className="bg-white px-5 py-2.5 text-sm font-semibold text-ivoire transition-colors hover:bg-ciel">Effacer la recherche</button>}
              {category !== "tout" && <button type="button" onClick={() => setCategory("tout")} className="px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white transition-colors hover:bg-white hover:text-ivoire">Voir toutes les catégories</button>}
            </div>
          </div>
        ) : (
          <ul className="border-t border-white" key={`${category}-${words.join(" ")}`}>
            {shown.map((it, i) => {
              const isOpen = open.has(it.id);
              return (
                <li key={it.id} id={it.id} className="faq-item scroll-mt-28" style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}>
                  <div className={`overflow-hidden border-b border-white`}>
                    <h3>
                      <button
                        type="button"
                        id={`${it.id}-bouton`}
                        aria-expanded={isOpen}
                        aria-controls={`${it.id}-reponse`}
                        onClick={() => toggle(it.id)}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left text-xl leading-tight font-semibold tracking-[-0.025em] text-white transition-colors hover:text-ciel sm:text-2xl"
                      >
                        <span>
                          {category === "tout" && words.length > 0 && <span className="mb-1 block text-[13px] font-medium tracking-normal text-cuivre-800">{labelOf(it.category)}</span>}
                          <Highlight text={it.q} words={words} />
                        </span>
                        <span aria-hidden className={`relative grid size-8 shrink-0 place-items-center`}>
                          <span className="absolute h-0.5 w-5 bg-ciel" />
                          <span className={`absolute h-5 w-0.5 bg-ciel transition-transform duration-300 ${isOpen ? "scale-y-0" : ""}`} />
                        </span>
                      </button>
                    </h3>
                    <div id={`${it.id}-reponse`} role="region" aria-labelledby={`${it.id}-bouton`} className={`faq-panel grid ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`} inert={!isOpen}>
                      <div className="min-h-0 overflow-hidden">
                        <p className="max-w-3xl pb-7 text-[17px] leading-relaxed text-white/80">
                          <Highlight text={it.a} words={words} />
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
