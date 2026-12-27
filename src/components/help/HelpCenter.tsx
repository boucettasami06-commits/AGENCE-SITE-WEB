"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { COMMON_PROBLEMS, HELP_CATEGORIES, HELP_ITEMS, helpItem, helpLabel, POPULAR, type HelpItem } from "@/lib/help";
import { searchHelp } from "@/lib/help/search";
import { Contact } from "./Contact";
import { HelpItemCard } from "./HelpItemCard";

const pick = (ids: string[]) => ids.map(helpItem).filter((x): x is HelpItem => x !== null);

/**
 * Centre d'aide complet (page publique /faq et /app/aide) : recherche, rubriques, problèmes fréquents et contact.
 * Une question a son adresse (/faq#identifiant), que l'on peut envoyer à quelqu'un.
 */
export function HelpCenter({ email }: { email: string }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [asked, setAsked] = useState<string | undefined>();
  const results = useRef<HTMLDivElement>(null);
  const contact = useRef<HTMLElement>(null);
  const deferred = useDeferredValue(query.trim());
  const found = useMemo(() => (deferred.length > 1 ? searchHelp(deferred) : null), [deferred]);
  const shown = found ? found.items : category ? HELP_ITEMS.filter((x) => x.category === category) : null;

  const show = (item: HelpItem) => {
    setQuery("");
    setCategory(item.category);
    setOpen(item.id);
    history.replaceState(history.state, "", `#${item.id}`);
    setTimeout(() => document.getElementById(item.id)?.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
  };
  const browse = (id: string | null) => {
    setQuery("");
    setCategory(id);
    setOpen(null);
    history.replaceState(history.state, "", location.pathname + location.search);
    setTimeout(() => results.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
  };

  // Adresse d'une question, à l'arrivée sur la page ou quand elle change.
  useEffect(() => {
    const read = () => {
      const item = helpItem(decodeURIComponent(location.hash.slice(1)));
      if (item) show(item);
    };
    const first = setTimeout(read, 0);
    window.addEventListener("hashchange", read);
    return () => {
      clearTimeout(first);
      window.removeEventListener("hashchange", read);
    };
  }, []);

  const card = (item: HelpItem) => (
    <HelpItemCard
      key={item.id}
      item={item}
      open={open === item.id}
      onToggle={() => {
        const next = open === item.id ? null : item.id;
        setOpen(next);
        history.replaceState(history.state, "", next ? `#${next}` : location.pathname + location.search);
      }}
      onPick={show}
      onContact={(x) => {
        setAsked(x.q);
        contact.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      }}
      marks={found?.marks}
      showCategory={Boolean(found)}
    />
  );
  const heading = "text-xl font-bold tracking-tight text-white sm:text-2xl";

  return (
    <div data-faq>
      <div className="relative mx-auto max-w-2xl">
        <label htmlFor="faq-search" className="sr-only">Rechercher dans l&apos;aide</label>
        <svg viewBox="0 0 24 24" aria-hidden className="pointer-events-none absolute top-1/2 left-5 z-10 size-5 -translate-y-1/2 text-[#9fb6ff]">
          <path fill="currentColor" d="M11 4a7 7 0 1 0 4.2 12.6L20 21.4 21.4 20l-4.8-4.8A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" />
        </svg>
        <input
          id="faq-search"
          type="search"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(null); }}
          placeholder="Votre question ou problème"
          autoComplete="off"
          className="w-full rounded-2xl border border-white/15 bg-[#0b1233]/80 py-4 pr-24 pl-13 text-base text-white backdrop-blur-xl outline-none transition placeholder:text-white/50 focus:border-[#7fb0ff]/70 focus:ring-4 focus:ring-[#3d7bf0]/25 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && <button type="button" onClick={() => setQuery("")} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-[rgb(255_255_255/0.1)] px-3 py-1.5 text-xs font-semibold text-white/85 hover:bg-[rgb(255_255_255/0.2)]">Effacer</button>}
      </div>

      <div ref={results} className="mx-auto mt-10 max-w-5xl scroll-mt-24">
        {shown ? (
          <div className="mx-auto max-w-3xl" data-faq-liste>
            <button type="button" onClick={() => browse(null)} className="mb-4 text-sm font-semibold text-[#9fc0ff] hover:text-white">← Toutes les rubriques</button>
            <div className="mb-5">
              <h2 className={heading} aria-live="polite" data-faq-count>
                {found ? `${shown.length} réponse${shown.length > 1 ? "s" : ""} pour « ${deferred} »` : helpLabel(category!)}
              </h2>
              {!found && <p className="mt-1 text-white/60">{HELP_CATEGORIES.find((c) => c.id === category)?.about} · {shown.length} questions</p>}
            </div>
            {shown.length ? (
              <div className="space-y-3">{shown.map(card)}</div>
            ) : (
              <div className="rounded-3xl border border-dashed border-white/20 px-6 py-10 text-center" data-faq-empty>
                <p className="text-lg font-semibold text-white">Aucune réponse trouvée.</p>
                <p className="mt-2 text-white/65">Essayez avec un ou deux mots simples (« photo », « domaine », « facture »), parcourez les rubriques, ou écrivez-nous plus bas.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-14">
            <section>
              <h2 className={heading}>Un problème ?</h2>
              <ul className="mt-5 flex flex-wrap gap-2.5" data-faq-problemes>
                {pick(COMMON_PROBLEMS).map((x) => (
                  <li key={x.id}><button type="button" onClick={() => show(x)} className="rounded-2xl bg-[rgb(255_255_255/0.06)] px-4 py-2.5 text-left text-sm font-medium text-white ring-1 ring-white/12 transition hover:bg-[#3d7bf0]/35 hover:ring-[#7fb0ff]/50">{x.q}</button></li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className={heading}>Par rubrique</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-faq-categories>
                {HELP_CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => browse(c.id)} data-rubrique={c.id} className="flex h-full w-full items-start gap-3.5 rounded-2xl bg-[#0b1233]/70 p-4 text-left ring-1 ring-white/10 transition hover:bg-[#141d4d] hover:ring-[#7fb0ff]/40">
                      <span aria-hidden className="text-2xl leading-none">{c.icon}</span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-white">{c.label} <span className="font-normal text-white/50 tabular-nums">{HELP_ITEMS.filter((x) => x.category === c.id).length}</span></span>
                        <span className="mt-0.5 block text-sm text-white/62">{c.about}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section className="mx-auto max-w-3xl">
              <h2 className={heading}>Les questions les plus utiles</h2>
              <div className="mt-5 space-y-3">{pick(POPULAR).map(card)}</div>
            </section>
          </div>
        )}
      </div>

      <section ref={contact} className="mx-auto mt-16 max-w-3xl scroll-mt-24 rounded-3xl bg-[#141d4d]/80 p-6 ring-1 ring-[#7fb0ff]/25 sm:p-9" data-faq-contact>
        <h2 className={heading}>Écrire à l&apos;équipe</h2>
        <p className="mt-2 mb-6 text-white/70">Vous n&apos;avez pas trouvé votre réponse ? Décrivez votre situation.</p>
        <Contact email={email} subject={asked} />
      </section>
    </div>
  );
}
