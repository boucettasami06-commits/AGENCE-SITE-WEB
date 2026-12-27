"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { helpForPage, type HelpItem } from "@/lib/help";
import { searchHelp } from "@/lib/help/search";
import { Contact } from "./Contact";
import { HelpItemCard } from "./HelpItemCard";

/** Contenu du panneau d'aide : questions de la page ouverte, recherche dans tout le centre d'aide, contact. */
export default function HelpPanel({ email, onClose }: { email: string; onClose: () => void }) {
  const path = usePathname() ?? "";
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<HelpItem | null>(null);
  const [writing, setWriting] = useState<{ subject?: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const deferred = useDeferredValue(query.trim());
  const found = useMemo(() => (deferred.length > 1 ? searchHelp(deferred) : null), [deferred]);
  const items = picked ? [picked] : found ? found.items.slice(0, 12) : helpForPage(path);

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  return (
    <div role="dialog" aria-label="Aide" className="dv-day fixed inset-x-0 bottom-0 z-[70] flex max-h-[88dvh] flex-col overflow-hidden rounded-t-3xl bg-[#0a0f2c] text-white shadow-2xl ring-1 ring-white/20 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:h-[min(42rem,88dvh)] sm:w-[26rem] sm:rounded-3xl" data-panneau-aide>
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
        <h2 className="text-lg font-bold">{writing ? "Écrire à l'équipe" : "Besoin d'aide ?"}</h2>
        <button type="button" onClick={onClose} aria-label="Fermer l'aide" className="grid size-9 place-items-center rounded-full text-xl text-white/80 hover:bg-[rgb(255_255_255/0.1)]">×</button>
      </div>
      {writing ? (
        <div className="overflow-y-auto px-5 pb-6">
          <button type="button" onClick={() => setWriting(null)} className="mb-4 text-sm font-semibold text-[#9fc0ff]">← Retour aux réponses</button>
          <Contact email={email} page={path} subject={writing.subject} />
        </div>
      ) : (
        <>
          <div className="px-5 pb-3">
            <input ref={input} type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPicked(null); setOpen(null); }} aria-label="Rechercher dans l'aide" placeholder="Décrivez votre question" className="w-full rounded-xl border border-white/15 bg-[#080c20] px-4 py-3 text-base text-white outline-none placeholder:text-white/50 focus:border-[#7fb0ff]/70" />
          </div>
          <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-5 pb-4">
            {picked ? <button type="button" onClick={() => { setPicked(null); setOpen(null); }} className="text-sm font-semibold text-[#9fc0ff]">← Retour</button> : !found && <p className="text-sm text-white/60">Pour la page où vous êtes</p>}
            {items.map((x) => (
              <HelpItemCard key={x.id} item={x} compact open={open === x.id} onToggle={() => setOpen(open === x.id ? null : x.id)} onPick={(r) => { setPicked(r); setOpen(r.id); }} onContact={(r) => setWriting({ subject: r.q })} marks={found?.marks} showCategory={Boolean(found)} />
            ))}
            {found && !items.length && <p className="py-6 text-center text-white/70">Aucune réponse trouvée. Essayez avec un ou deux mots simples.</p>}
          </div>
          <div className="flex gap-2 border-t border-white/10 px-5 py-3.5">
            <Link href="/app/aide" onClick={onClose} className="flex-1 rounded-full bg-[#3d7bf0] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#2a63d6]">Centre d&apos;aide</Link>
            <button type="button" onClick={() => setWriting({})} className="flex-1 rounded-full px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-[rgb(255_255_255/0.1)]">Nous écrire</button>
          </div>
        </>
      )}
    </div>
  );
}
