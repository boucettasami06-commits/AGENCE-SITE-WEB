"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [["", "Tableau de bord"], ["/etablissements", "Établissements"], ["/scripts", "Scripts"], ["/maquettes", "Maquettes"], ["/tournages", "Tournages"], ["/episodes", "Épisodes"]] as const;

export function StudioTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Studio de tournage" className="-mx-4 mb-6 flex gap-5 overflow-x-auto border-b border-encre/15 px-4 sm:mx-0 sm:px-0" data-studio-onglets>
      {TABS.map(([to, l]) => {
        const href = `/app/admin/studio${to}`;
        const on = to ? path === href || path.startsWith(`${href}/`) : path === href;
        return <Link key={to} href={href} aria-current={on ? "page" : undefined} className={`shrink-0 border-b-2 pb-3 text-[15px] font-semibold whitespace-nowrap ${on ? "border-cuivre text-encre" : "border-transparent text-encre/65 hover:text-encre"}`}>{l}</Link>;
      })}
    </nav>
  );
}
