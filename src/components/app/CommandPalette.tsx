"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { globalSearch, type SearchHit } from "@/app/actions";
import { Icon, type IconName, type NavItem } from "./nav-items";

const norm = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
type Row = { id: string; group: string; label: string; sub?: string; icon: IconName; href: string; keys?: string; locked?: boolean };

const ACTIONS: { label: string; href: string; icon: IconName; words: string }[] = [
  { label: "Trouver des commerces", href: "/app/explorer", icon: "search", words: "nouvelle recherche prospection" },
  { label: "Créer un site", href: "/app/modeles", icon: "spark", words: "generer demo modele" },
  { label: "Lancer les appels", href: "/app/appels", icon: "phone", words: "telephoner" },
  { label: "Modifier mon objectif de chiffre d'affaires", href: "/app/objectifs/modifier", icon: "target", words: "ca mensuel" },
];

/**
 * Navigation rapide : ⌘K, Ctrl K ou « / » ouvre la palette ; « G » puis une lettre ouvre une page.
 * La recherche de prospects, clients et documents passe par la même action serveur que l'ancienne barre.
 */
export function CommandPalette({ items, locked, open, onOpen }: { items: NavItem[]; locked: string[]; open: boolean; onOpen: (v: boolean) => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string; hits: SearchHit[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const [pending, start] = useTransition();
  const turn = useRef(0);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    let g = 0;
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = Boolean(t && (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable));
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpen(!dialog.current?.open);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open], [aria-modal]")) return;
      if (e.key === "/") {
        e.preventDefault();
        onOpen(true);
      } else if (e.key.toLowerCase() === "g" && Date.now() - g > 900) g = Date.now();
      else if (g && Date.now() - g <= 900) {
        g = 0;
        const it = items.find((x) => x.key === e.key.toLowerCase());
        if (it) {
          e.preventDefault();
          start(() => router.push(it.href));
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [items, onOpen, router]);

  const text = q.trim();
  // La recherche part un court instant après la dernière frappe.
  useEffect(() => {
    const id = ++turn.current;
    if (text.length < 2) return;
    const timer = setTimeout(() => {
      globalSearch(text)
        .then((hits) => { if (turn.current === id) { setFound({ q: text, hits }); setFailed(false); } })
        .catch(() => { if (turn.current === id) setFailed(true); });
    }, 160);
    return () => clearTimeout(timer);
  }, [text]);

  const rows = useMemo<Row[]>(() => {
    const n = norm(text);
    const ok = (label: string, words = "") => !n || norm(`${label} ${words}`).includes(n);
    const hits = text.length >= 2 ? (found?.hits ?? []) : [];
    return [
      ...hits.map((h) => ({ id: h.href, group: "Prospects, clients et documents", label: h.title, sub: `${h.kind} · ${h.sub}`, icon: (h.href.includes("/documents/") ? "doc" : "user") as IconName, href: h.href })),
      ...ACTIONS.filter((a) => ok(a.label, a.words)).map((a) => ({ id: `a:${a.href}`, group: "Actions", label: a.label, icon: a.icon, href: a.href })),
      ...items.filter((i) => ok(i.label, `${i.group} ${i.words ?? ""}`)).map((i) => ({ id: `p:${i.href}`, group: "Pages", label: i.label, icon: i.icon, href: i.href, keys: i.key, locked: locked.includes(i.href) })),
    ];
  }, [text, found, items, locked]);
  const at = Math.min(active, Math.max(0, rows.length - 1));
  const searching = text.length >= 2 && found?.q !== text && !failed;

  const go = (r?: Row) => {
    if (!r) return;
    onOpen(false);
    start(() => router.push(r.href));
  };
  const move = (n: number) => {
    const next = (at + n + rows.length) % Math.max(1, rows.length);
    setActive(next);
    list.current?.querySelector(`[data-n="${next}"]`)?.scrollIntoView({ block: "nearest" });
  };

  return (
    <>
      {pending && <div className="wb-pending" aria-hidden />}
      <dialog ref={dialog} className="wb-cmd" aria-label="Navigation rapide" onClose={() => { onOpen(false); setQ(""); setActive(0); }} onClick={(e) => { if (e.target === dialog.current) onOpen(false); }}>
        <div className="flex items-center gap-3 border-b border-white/8 px-4">
          <Icon name="search" className="h-4 w-4 shrink-0 text-[#a0a6b1]" />
          <input
            className="wb-bare"
            type="search"
            autoFocus
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
              else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
              else if (e.key === "Enter") { e.preventDefault(); go(rows[at]); }
            }}
            placeholder="Un prospect, un devis, une page…"
            aria-label="Rechercher un prospect, un client, un document ou une page"
            role="combobox"
            aria-expanded
            aria-controls="wb-cmd-list"
            aria-activedescendant={rows[at] ? `wb-opt-${at}` : undefined}
          />
          <kbd className="wb-kbd">Échap</kbd>
        </div>
        <div ref={list} id="wb-cmd-list" role="listbox" className="dv-scroll min-h-0 flex-1 overflow-y-auto p-2">
          {rows.map((r, i) => (
            <div key={r.id} role="presentation">
              {r.group !== rows[i - 1]?.group && <p className="px-2.5 pt-2.5 pb-1 text-[11px] text-[#868c98]">{r.group}</p>}
              <button type="button" id={`wb-opt-${i}`} data-n={i} role="option" aria-selected={i === at} tabIndex={-1} className="wb-opt" onMouseMove={() => i !== at && setActive(i)} onClick={() => go(r)}>
                <Icon name={r.icon} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{r.label}</span>
                  {r.sub && <span className="block truncate text-xs text-[#a0a6b1]">{r.sub}</span>}
                </span>
                {r.locked && <span className="text-xs text-[#a0a6b1]">Hors offre</span>}
                {r.keys && <span className="flex gap-1"><kbd className="wb-kbd">G</kbd><kbd className="wb-kbd uppercase">{r.keys}</kbd></span>}
              </button>
            </div>
          ))}
          {searching && <p className="px-2.5 py-2 text-xs text-[#a0a6b1]" role="status">Recherche…</p>}
          {failed && <p className="px-2.5 py-2 text-xs text-[#ff9c92]" role="alert">La recherche n&apos;a pas abouti. Modifiez le texte pour réessayer.</p>}
          {!rows.length && !searching && !failed && <p className="px-2.5 py-8 text-center text-sm text-[#a0a6b1]">Aucun résultat pour « {text} ».</p>}
        </div>
      </dialog>
    </>
  );
}
