"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { Logo } from "@/components/ui/Logo";

const ITEMS = [
  { href: "/app/explorer", label: "Explorateur", icon: "M11 4a7 7 0 1 0 4.2 12.6L20 21.4 21.4 20l-4.8-4.8A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" },
  { href: "/app/prospects", label: "Prospects", icon: "M4 5h16v2H4zm0 6h16v2H4zm0 6h10v2H4z" },
  { href: "/app/clients", label: "Clients", icon: "M12 2 3 6v6c0 5 3.8 9.3 9 10 5.200-.7 9-5 9-10V6l-9-4Zm-1.200 14.200-3.500-3.500 1.400-1.400 2.100 2.100 4.500-4.500 1.400 1.400-5.900 5.900Z" },
  { href: "/app/documents", label: "Devis & factures", icon: "M6 2h9l5 5v15H6V2Zm8 1.500V8h4.500L14 3.500ZM8 12v2h8v-2H8Zm0 4v2h8v-2H8Z" },
  { href: "/app/equipe", label: "Équipe", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20v-1.5C2 15.9 5.6 14 9 14s7 1.9 7 4.500V20H2Zm16 0v-1.5c0-1.300-.5-2.400-1.400-3.300 2.600.3 5.400 1.500 5.400 3.300V20h-4Z" },
];

export function AppNav({
  demo,
  email,
  backend,
  prospectCount,
  clientCount,
  dueCount,
  teamEnabled,
  teamName,
  memberName,
}: {
  demo: boolean;
  email: string | null;
  backend: "supabase" | "local";
  prospectCount: number;
  clientCount: number;
  dueCount: number;
  teamEnabled: boolean;
  teamName: string | null;
  memberName: string | null;
}) {
  const path = usePathname();
  return (
    <aside className="dv-day sticky top-0 z-30 flex shrink-0 flex-col border-white/10 bg-[#080d28]/90 text-ivoire backdrop-blur-md lg:h-screen lg:w-64 lg:border-r">
      <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-5 lg:py-6">
        <Logo href="/app/explorer" light />
        <form action={signOut} className="lg:hidden">
          <button className="rounded-full px-3 py-1.5 text-xs font-semibold text-ivoire/70 ring-1 ring-ivoire/20 hover:text-ivoire">
            {demo ? "Quitter la démo" : "Déconnexion"}
          </button>
        </form>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
        {ITEMS.filter((it) => teamEnabled || it.href !== "/app/equipe").map((it) => {
          const active = path.startsWith(it.href) || (it.href === "/app/prospects" && path.startsWith("/app/sites")) || (it.href === "/app/documents" && path.startsWith("/app/entreprise"));
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${active ? "bg-ivoire text-encre" : "text-ivoire/75 hover:bg-ivoire/10 hover:text-ivoire"}`}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden><path d={it.icon} /></svg>
              {it.href === "/app/prospects" && memberName ? "Mes prospects" : it.label}
              {it.href === "/app/prospects" && (
                <span className={`ml-auto rounded-full px-2 text-xs ${active ? "bg-encre/10" : "bg-ivoire/15"}`}>
                  {prospectCount}
                </span>
              )}
              {it.href === "/app/clients" && clientCount > 0 && (
                <span className={`ml-auto rounded-full px-2 text-xs ${active ? "bg-encre/10" : "bg-ivoire/15"}`}>{clientCount}</span>
              )}
              {it.href === "/app/prospects" && dueCount > 0 && (
                <span className="rounded-full bg-cuivre px-2 text-xs text-white" title="Relances à faire">
                  {dueCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto hidden space-y-3 p-4 lg:block">
        {memberName && (
          <div className="flex items-center gap-3 rounded-2xl bg-ivoire/10 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cuivre text-sm font-bold text-white uppercase">{memberName.slice(0, 1)}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">Espace de {memberName}</span>
              <span className="block truncate text-xs text-ivoire/55">{teamName}</span>
            </span>
          </div>
        )}
        {demo ? (
          <div className="rounded-2xl bg-cuivre/20 p-4 text-sm ring-1 ring-cuivre/40">
            <p className="font-semibold text-cuivre-300">Mode démo</p>
            <p className="mt-1 text-ivoire/70">
              Espace d&apos;essai sans inscription. {backend === "local" ? "Données enregistrées sur ce serveur." : "Données liées à cette session."}
            </p>
          </div>
        ) : (
          <p className="truncate px-1 text-xs text-ivoire/50">{email}</p>
        )}
        <form action={signOut}>
          <button className="w-full rounded-xl px-3 py-2 text-left text-sm text-ivoire/60 hover:bg-ivoire/10 hover:text-ivoire">
            {demo ? "Quitter la démo" : "Se déconnecter"}
          </button>
        </form>
      </div>
    </aside>
  );
}
