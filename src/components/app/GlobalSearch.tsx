"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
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
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-encre-500" />
      <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-encre/10 bg-ivoire-200 px-1.5 font-sans text-[11px] leading-[18px] text-encre-500 lg:block" aria-hidden>/</kbd>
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
        placeholder="Rechercher…"
        aria-label="Rechercher un prospect, un client ou un document"
        className="h-9 w-full rounded-lg border border-encre/10 bg-white pr-8 pl-8 text-[13.5px] text-encre shadow-[0_1px_1px_rgb(22_24_29/0.03)] outline-none focus:border-cuivre focus:ring-3 focus:ring-cuivre/15"
      />
      {open && list && (
        <ul role="listbox" className="absolute inset-x-0 top-full z-50 mt-1.5 max-h-[60vh] overflow-auto rounded-xl border border-encre/10 bg-white p-1 shadow-[0_16px_40px_-12px_rgb(22_24_29/0.22)] lg:w-80">
          {list.length === 0 && <li className="px-3 py-3 text-sm text-encre-500">Aucun résultat pour « {q.trim()} ».</li>}
          {list.map((h, i) => (
            <li key={h.href} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(h)} onMouseEnter={() => setActive(i)} className={`block w-full rounded-lg px-3 py-2 text-left ${i === active ? "bg-encre/5" : ""}`}>
                <span className="block truncate text-sm font-semibold text-encre">{h.title}</span>
                <span className="block truncate text-xs text-encre-500">{h.kind} · {h.sub}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
