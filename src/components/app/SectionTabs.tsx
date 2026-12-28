"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FOUNDERS, groupOf, visibleTabs } from "./nav";

/**
 * Onglets d'un groupe du menu (« Prospects » : Liste, Suivi des affaires, Carte…), en haut des pages principales.
 * Rien sur les fiches et les sous-pages : on y travaille, on n'y change pas de rubrique.
 */
export function SectionTabs({ teamEnabled, billing, locked = [], admin = false }: { teamEnabled: boolean; billing: boolean; locked?: string[]; admin?: boolean }) {
  const path = usePathname();
  const group = groupOf(path);
  if (!group || (group.id === FOUNDERS.id && !admin)) return null;
  const tabs = visibleTabs(group, { teamEnabled, billing });
  if (tabs.length < 2 || !tabs.some((t) => t.href === path)) return null;
  return (
    <nav aria-label={group.label} className="flex gap-1.5 overflow-x-auto px-4 pt-4 sm:px-8 sm:pt-5" data-onglets={group.id}>
      {tabs.map((t) => {
        const active = t.href === path;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition ${active ? "bg-encre text-ivoire" : "text-encre/75 ring-1 ring-encre/20 hover:bg-encre/10 hover:text-encre"}`}
          >
            {t.label}
            {locked.includes(t.href) && <span className="ml-1.5 text-xs opacity-70" aria-label="Non inclus dans votre offre">🔒</span>}
          </Link>
        );
      })}
    </nav>
  );
}
