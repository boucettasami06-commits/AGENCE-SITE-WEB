"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { globalSearch, type SearchHit } from "@/app/actions";

/** Recherche dans tout l'outil : prospects, clients, devis et factures. Raccourci : touche « / ». */
export function GlobalSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const turn = useRef(0);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // La recherche part un court instant après la dernière frappe.
  useEffect(() => {
    const text = q.trim();
    const id = ++turn.current;
    if (text.length < 2) return;
    const timer = setTimeout(() => {
      globalSearch(text)
        .then((r) => {
          if (turn.current === id) {
            setHits(r);
            setActive(0);
          }
        })
        .catch(() => undefined);
    }, 180);
    return () => clearTimeout(timer);
  }, [q]);

  const go = (h: SearchHit) => {
    setOpen(false);
    setQ("");
    setHits(null);
    input.current?.blur();
    router.push(h.href);
  };
  const list = q.trim().length >= 2 ? hits : null;

  return (
    <div className="relative" data-recherche>
      <input
        ref={input}
        type="search"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!list?.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(list.length - 1, a + 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
          else if (e.key === "Enter") { e.preventDefault(); go(list[active]); }
          else if (e.key === "Escape") { setOpen(false); input.current?.blur(); }
        }}
        placeholder="Rechercher…  /"
        aria-label="Rechercher un prospect, un client ou un document"
        className="w-full vr-champ-verre rounded-full border border-encre/8 bg-white/75 px-3.5 py-2 text-sm text-encre outline-none transition focus:border-cuivre focus:bg-white focus:ring-3 focus:ring-cuivre/15"
      />
      {open && list && (
        <ul role="listbox" className="absolute right-0 top-full z-50 mt-2 max-h-[60vh] w-[min(20rem,calc(100vw-2.5rem))] overflow-auto rounded-2xl border border-encre/8 bg-white p-1.5 shadow-[0_24px_60px_-18px_rgb(35_48_92/0.4)] lg:right-auto lg:left-0">
          {list.length === 0 && <li className="px-3 py-3 text-sm text-encre/60">Aucun résultat pour « {q.trim()} ».</li>}
          {list.map((h, i) => (
            <li key={h.href} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(h)} onMouseEnter={() => setActive(i)} className={`block w-full rounded-lg px-3 py-2 text-left ${i === active ? "bg-cuivre-100" : ""}`}>
                <span className="block truncate text-sm font-semibold text-encre">{h.title}</span>
                <span className="block truncate text-xs text-encre/60">{h.kind} · {h.sub}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
