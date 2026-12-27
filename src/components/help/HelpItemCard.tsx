"use client";

import { useState } from "react";
import { helpLabel, type HelpItem } from "@/lib/help";
import { related } from "@/lib/help/search";
import { Answer, Inline } from "./Answer";

/** Une question dépliable : la réponse complète, « Cette réponse vous a-t-elle aidé ? » et des sujets proches. */
export function HelpItemCard({ item, open, onToggle, onPick, onContact, marks, showCategory, compact = false }: {
  item: HelpItem;
  open: boolean;
  onToggle: () => void;
  /** Ouvre une autre question. */
  onPick: (item: HelpItem) => void;
  /** La réponse n'a pas suffi : mène au contact. */
  onContact: (item: HelpItem) => void;
  marks?: string[];
  showCategory?: boolean;
  compact?: boolean;
}) {
  const [helped, setHelped] = useState<"oui" | "non" | null>(null);
  const small = "rounded-full px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-[rgb(255_255_255/0.1)]";
  return (
    <div id={compact ? undefined : item.id} data-question={item.id} className={`scroll-mt-28 overflow-hidden rounded-2xl ring-1 transition-[background-color,box-shadow] duration-300 ${open ? "bg-[#141d4d] ring-[#7fb0ff]/35" : "bg-[#0b1233]/70 ring-white/10 hover:bg-[#101943] hover:ring-white/20"}`}>
      <h3>
        <button type="button" aria-expanded={open} onClick={onToggle} className={`flex w-full items-center justify-between gap-4 text-left font-semibold text-white ${compact ? "px-4 py-3.5 text-[15px]" : "px-5 py-4.5 text-[16px] sm:px-6 sm:text-[17px]"}`}>
          <span className="min-w-0">
            {showCategory && <span className="mb-1 block text-xs font-medium text-[#9fb6ff]">{helpLabel(item.category)}</span>}
            <Inline text={item.q} marks={marks} />
          </span>
          <span aria-hidden className={`relative grid size-7 shrink-0 place-items-center rounded-full ring-1 transition ${open ? "bg-[#3d7bf0] ring-[#7fb0ff]/60" : "bg-[rgb(255_255_255/0.06)] ring-white/15"}`}>
            <span className="absolute h-0.5 w-3 rounded bg-[#fff]" />
            <span className={`absolute h-3 w-0.5 rounded bg-[#fff] transition-transform duration-300 ${open ? "scale-y-0" : ""}`} />
          </span>
        </button>
      </h3>
      {open && (
        <div className={`border-t border-white/10 ${compact ? "px-4 pt-3.5 pb-4" : "px-5 pt-4 pb-5 sm:px-6"}`} data-reponse>
          <Answer text={item.a} marks={marks} />
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4 text-sm text-white/65" aria-live="polite">
            {helped === null ? (
              <>
                <span className="mr-1">Cette réponse vous a aidé ?</span>
                <button type="button" onClick={() => setHelped("oui")} className={small}>Oui</button>
                <button type="button" onClick={() => setHelped("non")} className={small}>Non</button>
              </>
            ) : helped === "oui" ? (
              <span>Parfait, bonne prospection !</span>
            ) : (
              <div className="w-full space-y-2">
                <p>Ces réponses peuvent vous débloquer :</p>
                <ul className="space-y-1.5">
                  {related(item).map((r) => (
                    <li key={r.id}><button type="button" onClick={() => onPick(r)} className="text-left font-semibold text-[#9fc0ff] underline-offset-4 hover:underline">{r.q}</button></li>
                  ))}
                </ul>
                <button type="button" onClick={() => onContact(item)} className={`${small} mt-2`}>Écrire à l&apos;équipe</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
