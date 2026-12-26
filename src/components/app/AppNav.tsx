"use client";

import Link from "next/link";
import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { Logo } from "@/components/ui/Logo";
import { GlobalSearch } from "./GlobalSearch";

const ITEMS = [
  { group: "Ma journée", href: "/app/objectifs", label: "Objectifs", icon: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" },
  { group: "Ma journée", href: "/app/aujourdhui", label: "Aujourd'hui", icon: "M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm-2 8h14v10H5V10Zm2 2v2h4v-2H7Z" },
  { group: "Ma journée", href: "/app/appels", label: "Appels", icon: "M6.6 10.8a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25c1.100.37 2.300.57 3.600.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.200 2.450.570 3.570a1 1 0 0 1-.25 1L6.600 10.800Z" },
  { group: "Ventes", href: "/app/explorer", label: "Explorateur", icon: "M11 4a7 7 0 1 0 4.2 12.6L20 21.4 21.4 20l-4.8-4.8A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" },
  { group: "Ventes", href: "/app/prospects", label: "Prospects", icon: "M4 5h16v2H4zm0 6h16v2H4zm0 6h10v2H4z" },
  { group: "Ventes", href: "/app/modeles", label: "Modèles de sites", icon: "M4 4h7v7H4V4Zm9 0h7v4h-7V4ZM4 13h7v7H4v-7Zm9-3h7v10h-7V10Z" },
  { group: "Ventes", href: "/app/sites", label: "Mes démos", icon: "M3 4h18v14H3V4Zm2 2v10h14V6H5Zm3 14h8v2H8v-2Z" },
  { group: "Ventes", href: "/app/suivi", label: "Suivi des affaires", icon: "M5 3v18h2v-7h5l1 2h6V6h-5l-1-2H7V3H5Z" },
  { group: "Ventes", href: "/app/communications", label: "Communications", icon: "M4 4h16v12H8l-4 4V4Zm2 2v9.200L7.200 14H18V6H6Zm2 2h8v2H8V8Zm0 3h5v2H8v-2Z" },
  { group: "Ventes", href: "/app/carte", label: "Carte", icon: "M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.500A2.500 2.500 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5Z" },
  { group: "Ventes", href: "/app/calendrier", label: "Calendrier", icon: "M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm-2 8h14v10H5V10Z" },
  { group: "Argent", href: "/app/documents", label: "Devis & factures", icon: "M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5L14 3.5ZM8 12v2h8v-2H8Zm0 4v2h8v-2H8Z" },
  { group: "Argent", href: "/app/clients", label: "Clients", icon: "M12 2 3 6v6c0 5 3.8 9.3 9 10 5.2-.7 9-5 9-10V6l-9-4Zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.5-4.5 1.4 1.4-5.9 5.9Z" },
  { group: "Argent", href: "/app/commissions", label: "Commissions", icon: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-1.100c-1.500-.300-2.500-1.300-2.600-2.700h1.900c.100.700.700 1.100 1.700 1.100s1.500-.400 1.500-1c0-.600-.400-.900-1.800-1.300-1.900-.500-3-1.200-3-2.800 0-1.300 1-2.300 2.300-2.600V5.500h2v1.100c1.300.300 2.200 1.200 2.300 2.600h-1.900c-.100-.700-.600-1.100-1.400-1.100-.900 0-1.400.400-1.400 1 0 .500.400.800 1.700 1.100 2 .500 3.100 1.300 3.100 2.900 0 1.400-1 2.400-2.400 2.800V17Z" },
  { group: "Argent", href: "/app/credits", label: "Jetons et crédits", icon: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4 1.8 3.700 4.100.600-3 2.900.700 4.100L12 15.400 8.400 17.300l.700-4.100-3-2.900 4.100-.600L12 6Z" },
  { group: "Équipe", href: "/app/tableau", label: "Tableau de bord", icon: "M4 20V10h4v10H4Zm6 0V4h4v16h-4Zm6 0v-7h4v7h-4Z" },
  { group: "Équipe", href: "/app/scripts", label: "Scripts d'appel", icon: "M4 4h16v12H7l-3 3V4Zm3 3v2h10V7H7Zm0 4v2h7v-2H7Z" },
  { group: "Équipe", href: "/app/automatisations", label: "Automatisations", icon: "M13 2 4 14h6l-1 8 9-12h-6l1-8Z" },
  { group: "Équipe", href: "/app/equipe", label: "Équipe", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20v-1.5C2 15.9 5.6 14 9 14s7 1.9 7 4.5V20H2Zm16 0v-1.5c0-1.3-.5-2.4-1.4-3.3 2.6.3 5.4 1.5 5.4 3.300V20h-4Z" },
  { group: "Équipe", href: "/app/abonnement", label: "Abonnement", icon: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 2v2h16V7H4Zm0 5v5h16v-5H4Zm2 2h5v1.500H6V14Z" },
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
  billing = false,
  locked = [],
  discovery = false,
  planName = null,
}: {
  /** Offre en cours (celle du responsable pour un membre d'équipe), affichée à côté d'« Abonnement ». */
  planName?: string | null;
  demo: boolean;
  email: string | null;
  backend: "supabase" | "local";
  prospectCount: number;
  clientCount: number;
  dueCount: number;
  /** Offres lancées pour ce compte : le lien « Jetons et crédits » apparaît. */
  billing?: boolean;
  /** Pages non incluses dans l'offre (cadenas ; la page explique et propose les offres). */
  locked?: string[];
  /** Compte en découverte : seul l'explorateur est ouvert, le reste du menu est flouté. */
  discovery?: boolean;
  teamEnabled: boolean;
  teamName: string | null;
  memberName: string | null;
}) {
  const path = usePathname();
  return (
    <aside className="dv-day sticky top-0 z-30 flex shrink-0 flex-col border-white/10 bg-[#070a1c]/70 text-ivoire backdrop-blur-md lg:h-screen lg:w-64 lg:border-r">
      <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-5 lg:py-6">
        <Logo href="/app" light />
        <div className="flex items-center gap-1.5 lg:hidden">
          {!demo && (
            <Link href="/app/entreprise" aria-label="Mon compte" className="rounded-full px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-ivoire/70 ring-1 ring-ivoire/20 hover:text-ivoire" data-lien-compte-mobile>
              Compte
            </Link>
          )}
          <form action={signOut}>
            <button className="rounded-full px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-ivoire/70 ring-1 ring-ivoire/20 hover:text-ivoire">
              {demo ? "Quitter la démo" : "Déconnexion"}
            </button>
          </form>
        </div>
      </div>
      <div className={`px-3 pb-3 ${discovery ? "pointer-events-none blur-[3px] select-none" : ""}`} aria-hidden={discovery || undefined} inert={discovery || undefined}><GlobalSearch /></div>
      {discovery && (
        <p className="mx-3 mb-3 hidden rounded-xl bg-[#3d7bf0]/15 px-3 py-2.5 text-xs leading-relaxed text-ivoire/85 ring-1 ring-[#3d7bf0]/40 lg:block" data-decouverte>
          <strong className="font-semibold text-ivoire">Pour commencer :</strong> cherchez un commerce dans l&apos;explorateur, puis créez son site.
        </p>
      )}
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-y-auto lg:px-3 lg:pb-0">
        {ITEMS.filter((it) => (teamEnabled || it.href !== "/app/equipe") && (billing || it.href !== "/app/credits")).map((it, i, list) => {
          const active = path.startsWith(it.href) || (it.href === "/app/documents" && path.startsWith("/app/entreprise"));
          const off = discovery && it.href !== "/app/explorer" && it.href !== "/app/abonnement";
          if (off) {
            return (
              <Fragment key={it.href}>
                {it.group !== list[i - 1]?.group && <p className="hidden px-3 pt-3 pb-1 text-[10px] font-bold tracking-[0.14em] text-ivoire/45 uppercase blur-[2px] select-none lg:block" aria-hidden>{it.group}</p>}
                <span aria-disabled="true" title="Disponible avec un abonnement" className="flex shrink-0 cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap text-ivoire/60 select-none" data-nav-floute>
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current blur-[2px]" aria-hidden><path d={it.icon} /></svg>
                  <span className="blur-[3px]">{it.label}</span>
                </span>
              </Fragment>
            );
          }
          return (
            <Fragment key={it.href}>
            {it.group !== list[i - 1]?.group && <p className="hidden px-3 pt-3 pb-1 text-[10px] font-bold tracking-[0.14em] text-ivoire/45 uppercase lg:block">{it.group}</p>}
            <Link
              href={it.href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition ${active ? "bg-ivoire text-encre" : "text-ivoire/75 hover:bg-ivoire/10 hover:text-ivoire"} ${it.href === "/app/abonnement" ? `lg:sticky lg:bottom-0 lg:z-10 ${active ? "" : "lg:bg-[#141b45] lg:text-ivoire lg:ring-1 lg:ring-ivoire/15 lg:hover:bg-[#1c2560]"}` : ""}`}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden><path d={it.icon} /></svg>
              {it.href === "/app/prospects" && memberName ? "Mes prospects" : it.label}
              {locked.includes(it.href) && <span className="ml-auto text-xs opacity-70" aria-label="Non inclus dans votre offre" data-nav-verrou>🔒</span>}
              {it.href === "/app/abonnement" && planName && <span className={`ml-auto rounded-full px-2 text-xs ${active ? "bg-encre/10" : "bg-ivoire/15"}`} data-nav-offre>{planName}</span>}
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
            </Fragment>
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
              Espace d&apos;essai sans inscription. {backend === "local" ? "Données enregistrées sur ce serveur." : "Données liées à cette session, effacées après 30 jours sans utilisation."}
            </p>
          </div>
        ) : (
          <p className="truncate px-1 text-xs text-ivoire/50">{email}</p>
        )}
        <Link href="/app/entreprise" className="block rounded-xl px-3 py-2 text-sm text-ivoire/60 hover:bg-ivoire/10 hover:text-ivoire" data-lien-compte>
          Mon compte et mon entreprise
        </Link>
        <form action={signOut}>
          <button className="w-full rounded-xl px-3 py-2 text-left text-sm text-ivoire/60 hover:bg-ivoire/10 hover:text-ivoire">
            {demo ? "Quitter la démo" : "Se déconnecter"}
          </button>
        </form>
      </div>
    </aside>
  );
}
