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
    out.push(<mark key={s} className="rounded bg-[#a596ff]/30 px-0.5 text-white">{text.slice(s, e)}</mark>);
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
      <div className="faq-rise relative mx-auto max-w-2xl" style={{ animationDelay: "120ms" }}>
        <label htmlFor="faq-search" className="sr-only">Rechercher une question</label>
        <svg viewBox="0 0 24 24" aria-hidden className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-[#a596ff]">
          <path fill="currentColor" d="M11 4a7 7 0 1 0 4.2 12.6L20 21.4 21.4 20l-4.8-4.8A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" />
        </svg>
        <input
          id="faq-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher une question..."
          autoComplete="off"
          className="w-full rounded-[11px] border border-[#a3a9dc]/26 py-3.5 pr-28 pl-13 text-base text-white outline-none transition placeholder:text-white/40 focus:border-[#a596ff]/70 focus:shadow-[0_0_30px_-12px_#7657ff] [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-[rgb(255_255_255/0.1)] px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:bg-[rgb(255_255_255/0.2)]" data-faq-reset>
            Effacer
          </button>
        )}
      </div>

      {/* Catégories */}
      <div className="faq-rise mt-10" style={{ animationDelay: "220ms" }}>
        <div role="group" aria-label="Catégories de questions" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden" data-faq-categories>
          {[{ id: "tout" as const, label: "Tout" }, ...FAQ_CATEGORIES].map((c) => {
            const n = countOf(c.id);
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(c.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ring-1 transition duration-200 ${
                  active ? "bg-[#7657ff]/28 text-white ring-[#9580ff]" : "bg-[#10162b]/85 text-[#bcc1e0] ring-[#a3a9dc]/16 hover:bg-[rgb(255_255_255/0.1)] hover:text-white"
                } ${n === 0 && !active ? "opacity-45" : ""}`}
              >
                {c.label}
                <span className={`rounded-[5px] px-1.5 text-[11px] tabular-nums ${active ? "bg-[rgb(255_255_255/0.25)]" : "bg-[rgb(255_255_255/0.1)] text-white/60"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Questions */}
      <div className="mx-auto mt-8 max-w-3xl">
        <div className="mb-3 flex items-center justify-between gap-3 text-sm text-white/55">
          <p aria-live="polite" data-faq-count>
            {shown.length} question{shown.length > 1 ? "s" : ""}
            {words.length > 0 && ` pour « ${deferred.trim()} »`}
            {category !== "tout" && ` · ${labelOf(category)}`}
          </p>
          {shown.length > 1 && (
            <button type="button" onClick={() => setOpen(allOpen ? new Set() : new Set(shown.map((it) => it.id)))} className="font-semibold text-[#a596ff] transition hover:text-white">
              {allOpen ? "Tout replier" : "Tout déplier"}
            </button>
          )}
        </div>

        {shown.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 px-6 py-12 text-center" data-faq-empty>
            <p className="text-lg font-semibold text-white">Aucune question ne correspond à votre recherche.</p>
            <p className="mt-2 text-white/60">{category !== "tout" && countOf("tout") > 0 ? `Il y a ${countOf("tout")} réponse${countOf("tout") > 1 ? "s" : ""} dans les autres catégories.` : "Essayez avec d'autres mots, ou contactez notre équipe."}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {query && <button type="button" onClick={() => setQuery("")} className="rounded-full bg-[#7657ff] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#8569ff]">Effacer la recherche</button>}
              {category !== "tout" && <button type="button" onClick={() => setCategory("tout")} className="rounded-full px-5 py-2 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-[rgb(255_255_255/0.1)]">Voir toutes les catégories</button>}
            </div>
          </div>
        ) : (
          <ul className="gx-filet border-t" key={`${category}-${words.join(" ")}`}>
            {shown.map((it, i) => {
              const isOpen = open.has(it.id);
              return (
                <li key={it.id} id={it.id} className="faq-item scroll-mt-28" style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}>
                  <div className={"gx-filet border-b"}>
                    <h3>
                      <button
                        type="button"
                        id={`${it.id}-bouton`}
                        aria-expanded={isOpen}
                        aria-controls={`${it.id}-reponse`}
                        onClick={() => toggle(it.id)}
                        className="flex w-full items-center justify-between gap-4 px-1 py-5 text-left text-[16px] font-semibold text-white transition hover:text-[#b9adff] sm:text-[17px]"
                      >
                        <span>
                          {category === "tout" && words.length > 0 && <span className="mb-1 block text-[12px] font-medium text-[#a596ff]">{labelOf(it.category)}</span>}
                          <Highlight text={it.q} words={words} />
                        </span>
                        <span aria-hidden className={`relative grid size-8 shrink-0 place-items-center`}>
                          <span className="absolute h-0.5 w-3.5 rounded bg-[#9580ff]" />
                          <span className={`absolute h-3.5 w-0.5 rounded bg-[#9580ff] transition-transform duration-300 ${isOpen ? "scale-y-0" : ""}`} />
                        </span>
                      </button>
                    </h3>
                    <div id={`${it.id}-reponse`} role="region" aria-labelledby={`${it.id}-bouton`} className={`faq-panel grid ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`} inert={!isOpen}>
                      <div className="min-h-0 overflow-hidden">
                        <p className="max-w-[42rem] px-1 pb-6 leading-relaxed text-[#bcc1e0]">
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
