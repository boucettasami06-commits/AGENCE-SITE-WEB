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
        placeholder="Rechercher un prospect, un client, un devis"
        aria-label="Rechercher un prospect, un client ou un document"
        className="w-full border-0 border-b border-encre bg-ivoire px-0 py-2 text-[15px] text-encre outline-none focus:border-cuivre lg:border-0 lg:py-1.5"
      />
      {open && list && (
        <ul role="listbox" className="absolute inset-x-0 top-full z-50 max-h-[60vh] overflow-auto border border-encre bg-ivoire lg:w-96">
          {list.length === 0 && <li className="px-3 py-3 text-sm text-encre/70">Aucun résultat pour « {q.trim()} ».</li>}
          {list.map((h, i) => (
            <li key={h.href} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(h)} onMouseEnter={() => setActive(i)} className={`block w-full border-l-4 px-3 py-2 text-left ${i === active ? "border-cuivre bg-encre-100" : "border-transparent"}`}>
                <span className="block truncate text-sm font-semibold text-encre">{h.title}</span>
                <span className="block truncate text-xs text-encre/70">{h.kind} · {h.sub}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
