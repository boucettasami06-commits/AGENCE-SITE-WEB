"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { Logo } from "@/components/ui/Logo";
import { GlobalSearch } from "./GlobalSearch";

/** Le sommaire de l'outil : mêmes pages que Websolt, rangées par chapitre. */
const ITEMS = [
  { group: "Ma journée", href: "/app/tableau", label: "Tableau de bord" },
  { group: "Ma journée", href: "/app/objectifs", label: "Objectifs" },
  { group: "Ma journée", href: "/app/aujourdhui", label: "Aujourd'hui" },
  { group: "Ma journée", href: "/app/appels", label: "Appels" },
  { group: "Ventes", href: "/app/explorer", label: "Explorateur" },
  { group: "Ventes", href: "/app/prospects", label: "Prospects" },
  { group: "Ventes", href: "/app/modeles", label: "Modèles de sites" },
  { group: "Ventes", href: "/app/sites", label: "Mes démos" },
  { group: "Ventes", href: "/app/suivi", label: "Suivi des affaires" },
  { group: "Ventes", href: "/app/communications", label: "Communications" },
  { group: "Ventes", href: "/app/carte", label: "Carte" },
  { group: "Ventes", href: "/app/calendrier", label: "Calendrier" },
  { group: "Argent", href: "/app/documents", label: "Devis & factures" },
  { group: "Argent", href: "/app/clients", label: "Clients" },
  { group: "Argent", href: "/app/commissions", label: "Commissions" },
  { group: "Argent", href: "/app/credits", label: "Mes crédits" },
  { group: "Équipe", href: "/app/scripts", label: "Scripts d'appel" },
  { group: "Équipe", href: "/app/automatisations", label: "Automatisations" },
  { group: "Équipe", href: "/app/equipe", label: "Équipe" },
];
const GROUPS = [...new Set(ITEMS.map((i) => i.group))];
/** Raccourcis toujours visibles sur téléphone. */
const SHORT = [
  { href: "/app/tableau", label: "Tableau" },
  { href: "/app/explorer", label: "Explorer" },
  { href: "/app/prospects", label: "Prospects" },
  { href: "/app/sites", label: "Démos" },
];

const Lock = () => (
  <svg viewBox="0 0 12 14" className="ml-auto h-3 w-2.5 shrink-0" fill="currentColor" role="img" aria-label="Non inclus dans votre offre" data-nav-verrou>
    <path d="M2 6V4a4 4 0 1 1 8 0v2h2v8H0V6h2Zm1.500 0h5V4a2.500 2.500 0 0 0-5 0v2Z" />
  </svg>
);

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
}: {
  demo: boolean;
  email: string | null;
  backend: "supabase" | "local";
  prospectCount: number;
  clientCount: number;
  dueCount: number;
  /** Offres lancées pour ce compte : le lien « Mes crédits » apparaît. */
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
  const [open, setOpen] = useState(false);
  // Le sommaire se referme dès qu'on change de page.
  const [seen, setSeen] = useState(path);
  if (seen !== path) {
    setSeen(path);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  const list = ITEMS.filter((it) => (teamEnabled || it.href !== "/app/equipe") && (billing || it.href !== "/app/credits"));
  const isActive = (href: string) => path.startsWith(href) || (href === "/app/documents" && path.startsWith("/app/entreprise"));
  const isOff = (href: string) => discovery && href !== "/app/explorer";

  return (
    <>
      {/* Téléphone et tablette : bandeau, puis quatre raccourcis. */}
      <div className="sticky top-0 z-40 border-b border-encre bg-ivoire lg:hidden">
        <div className="flex h-14 items-center justify-between px-[var(--marge)]">
          <Logo href="/app" encre className="h-6" />
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="sommaire" className="-mr-2 px-2 py-2.5 text-[15px] font-semibold text-encre" data-menu>
            {open ? "Fermer" : "Menu"}
          </button>
        </div>
        <nav aria-label="Raccourcis" className="grid grid-cols-4 border-t border-encre/15 text-center text-[13px]">
          {SHORT.map((it) => {
            const active = isActive(it.href);
            const cls = `block border-t-4 pt-2 pb-2.5 ${active ? "border-cuivre font-semibold text-encre" : "border-transparent font-medium text-encre/70"}`;
            return isOff(it.href) ? <span key={it.href} aria-disabled="true" className={`${cls} opacity-40`}>{it.label}</span> : <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={cls}>{it.label}</Link>;
          })}
        </nav>
      </div>

      <aside
        id="sommaire"
        className={`${open ? "flex" : "hidden"} fixed inset-x-0 top-14 bottom-0 z-50 flex-col overflow-y-auto bg-ivoire text-encre lg:sticky lg:top-0 lg:z-30 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:border-r lg:border-encre`}
      >
        <div className="hidden h-[var(--bar)] shrink-0 items-center border-b border-encre px-6 lg:flex">
          <Logo href="/app" encre className="h-[1.65rem]" />
        </div>
        <div className={`px-[var(--marge)] pt-4 lg:hidden ${discovery ? "pointer-events-none opacity-30" : ""}`} aria-hidden={discovery || undefined} inert={discovery || undefined}><GlobalSearch /></div>
        {discovery && (
          <p className="mx-[var(--marge)] mt-4 border-l-4 border-cuivre pl-3 text-sm leading-snug text-encre lg:mx-6" data-decouverte>
            <strong className="font-semibold">Pour commencer :</strong> cherchez un commerce dans l&apos;explorateur, puis créez son site.
          </p>
        )}
        <nav aria-label="Sommaire" className="px-[var(--marge)] pt-1 pb-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-6 lg:pb-3">
          {GROUPS.map((group) => {
            const items = list.filter((it) => it.group === group);
            if (!items.length) return null;
            return (
              <div key={group} className="pt-4 lg:pt-3">
                <p className="border-b border-encre/15 pb-1 text-[13px] text-encre/60">{group}</p>
                <ul className="grid grid-cols-2 gap-x-6 pt-1 lg:block">
                  {items.map((it) => {
                    const active = isActive(it.href);
                    if (isOff(it.href))
                      return (
                        <li key={it.href}>
                          <span aria-disabled="true" title="Disponible avec un abonnement" className="block cursor-not-allowed py-2 text-[17px] tracking-[-0.015em] text-encre/35 select-none lg:py-[0.2rem] lg:text-[15px]" data-nav-floute>{it.label}</span>
                        </li>
                      );
                    return (
                      <li key={it.href}>
                        <Link
                          href={it.href}
                          aria-current={active ? "page" : undefined}
                          className={`relative flex items-center gap-2 py-2 text-[17px] leading-[1.35] tracking-[-0.015em] whitespace-nowrap transition-colors lg:py-[0.2rem] lg:text-[15px] ${active ? "font-semibold text-encre before:absolute before:top-1/2 before:-left-3.5 before:size-2 before:-translate-y-1/2 before:bg-cuivre" : "text-encre hover:text-cuivre"}`}
                        >
                          {it.href === "/app/prospects" && memberName ? "Mes prospects" : it.label}
                          {locked.includes(it.href) && <Lock />}
                          {it.href === "/app/prospects" && dueCount > 0 && <span className="ml-auto bg-cuivre px-1.5 text-xs leading-[1.15rem] font-semibold text-[#fff] tabular-nums" title="Relances à faire">{dueCount}</span>}
                          {it.href === "/app/prospects" && <span className={`text-[13px] font-normal text-encre/60 tabular-nums ${dueCount > 0 ? "" : "ml-auto"}`}>{prospectCount}</span>}
                          {it.href === "/app/clients" && clientCount > 0 && <span className="ml-auto text-[13px] font-normal text-encre/60 tabular-nums">{clientCount}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
        <div className="mt-auto shrink-0 border-t border-encre px-[var(--marge)] py-4 text-sm lg:px-6 lg:py-3">
          {memberName && <p className="truncate font-semibold">Espace de {memberName}{teamName && <span className="block truncate font-normal text-encre/60">{teamName}</span>}</p>}
          {demo ? (
            <p className="text-[13px] leading-snug text-encre/70">
              <strong className="font-semibold text-encre">Mode démo.</strong> Essai sans inscription. {backend === "local" ? "Données enregistrées sur ce serveur." : "Données liées à cette session, effacées après 30 jours sans utilisation."}
            </p>
          ) : (
            <p className="truncate text-[13px] text-encre/60">{email}</p>
          )}
          <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1">
            <Link href="/app/entreprise" className="font-medium underline-offset-4 hover:text-cuivre hover:underline" data-lien-compte>Mon compte</Link>
            <form action={signOut}>
              <button className="font-medium underline-offset-4 hover:text-cuivre hover:underline">{demo ? "Quitter la démo" : "Se déconnecter"}</button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
