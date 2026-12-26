"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { GlobalSearch } from "./GlobalSearch";

const ITEMS: { group: string; href: string; label: string; icon: IconName }[] = [
  { group: "Ma journée", href: "/app/objectifs", label: "Objectifs", icon: "target" },
  { group: "Ma journée", href: "/app/aujourdhui", label: "Aujourd'hui", icon: "today" },
  { group: "Ma journée", href: "/app/appels", label: "Appels", icon: "phone" },
  { group: "Ventes", href: "/app/explorer", label: "Explorateur", icon: "search" },
  { group: "Ventes", href: "/app/prospects", label: "Prospects", icon: "users" },
  { group: "Ventes", href: "/app/modeles", label: "Modèles de sites", icon: "layout" },
  { group: "Ventes", href: "/app/sites", label: "Mes démos", icon: "monitor" },
  { group: "Ventes", href: "/app/suivi", label: "Suivi des affaires", icon: "pipeline" },
  { group: "Ventes", href: "/app/communications", label: "Communications", icon: "message" },
  { group: "Ventes", href: "/app/carte", label: "Carte", icon: "pin" },
  { group: "Ventes", href: "/app/calendrier", label: "Calendrier", icon: "calendar" },
  { group: "Argent", href: "/app/documents", label: "Devis & factures", icon: "file" },
  { group: "Argent", href: "/app/clients", label: "Clients", icon: "handshake" },
  { group: "Argent", href: "/app/commissions", label: "Commissions", icon: "percent" },
  { group: "Argent", href: "/app/credits", label: "Mes crédits", icon: "coins" },
  { group: "Équipe", href: "/app/tableau", label: "Tableau de bord", icon: "chart" },
  { group: "Équipe", href: "/app/scripts", label: "Scripts d'appel", icon: "script" },
  { group: "Équipe", href: "/app/automatisations", label: "Automatisations", icon: "bolt" },
  { group: "Équipe", href: "/app/equipe", label: "Équipe", icon: "team" },
];

/** Écrans les plus utilisés, toujours sous le pouce sur téléphone. */
const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/app/objectifs", label: "Objectifs", icon: "target" },
  { href: "/app/explorer", label: "Explorer", icon: "search" },
  { href: "/app/prospects", label: "Prospects", icon: "users" },
  { href: "/app/sites", label: "Démos", icon: "monitor" },
  { href: "/app/suivi", label: "Suivi", icon: "pipeline" },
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
  // Le menu mobile se referme dès qu'on change de page.
  const [seen, setSeen] = useState(path);
  if (seen !== path) {
    setSeen(path);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const items = ITEMS.filter((it) => (teamEnabled || it.href !== "/app/equipe") && (billing || it.href !== "/app/credits"));
  const isActive = (href: string) => path.startsWith(href) || (href === "/app/documents" && path.startsWith("/app/entreprise"));
  const groups = [...new Set(items.map((i) => i.group))];

  /** Contenu commun à la barre latérale (ordinateur) et au menu (mobile). */
  const menu = (
    <>
      <div className={`px-3 pb-2 ${discovery ? "pointer-events-none blur-[3px] select-none" : ""}`} aria-hidden={discovery || undefined} inert={discovery || undefined}><GlobalSearch /></div>
      {discovery && (
        <p className="mx-3 mb-2 rounded-lg bg-cuivre-100 px-3 py-2.5 text-xs leading-relaxed text-encre-600" data-decouverte>
          <strong className="font-semibold text-encre">Pour commencer :</strong> cherchez un commerce dans l&apos;explorateur, puis créez son site.
        </p>
      )}
      <nav className="cp-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-3" aria-label="Navigation principale">
        {groups.map((g) => (
          <div key={g} className="pt-2.5 first:pt-1">
            <p className={`px-2.5 pb-1 text-xs font-medium text-encre-500 ${discovery ? "blur-[2px] select-none" : ""}`} aria-hidden={discovery || undefined}>{g}</p>
            {items.filter((it) => it.group === g).map((it) => {
              const active = isActive(it.href);
              if (discovery && it.href !== "/app/explorer") {
                return (
                  <span key={it.href} aria-disabled="true" title="Disponible avec un abonnement" className="flex cursor-not-allowed items-center gap-2.5 rounded-lg px-2.5 py-[5.5px] text-[13.5px] font-medium text-encre-500 select-none" data-nav-floute>
                    <Icon name={it.icon} className="h-[17px] w-[17px] blur-[2px]" />
                    <span className="blur-[3px]">{it.label}</span>
                  </span>
                );
              }
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium whitespace-nowrap transition-colors duration-150 lg:py-[5.5px] ${active ? "bg-white text-encre shadow-[0_0_0_1px_rgb(22_24_29/0.07),0_1px_2px_rgb(22_24_29/0.05)]" : "text-encre-600 hover:bg-encre/[0.045] hover:text-encre"}`}
                >
                  <Icon name={it.icon} className={`h-[17px] w-[17px] transition-colors ${active ? "text-cuivre" : "text-encre-500 group-hover:text-encre"}`} />
                  <span className="truncate">{it.href === "/app/prospects" && memberName ? "Mes prospects" : it.label}</span>
                  <span className="ml-auto flex items-center gap-1.5">
                    {locked.includes(it.href) && <span role="img" aria-label="Non inclus dans votre offre" data-nav-verrou><Icon name="lock" className="h-3.5 w-3.5 text-encre-300" /></span>}
                    {it.href === "/app/prospects" && dueCount > 0 && (
                      <span className="grid h-[18px] min-w-[18px] place-items-center rounded-lg bg-cuivre px-1 text-[11px] font-medium text-white tabular-nums" title="Relances à faire">{dueCount}</span>
                    )}
                    {it.href === "/app/prospects" && <span className="text-xs text-encre-500 tabular-nums">{prospectCount.toLocaleString("fr-FR")}</span>}
                    {it.href === "/app/clients" && clientCount > 0 && <span className="text-xs text-encre-500 tabular-nums">{clientCount.toLocaleString("fr-FR")}</span>}
                  </span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="space-y-0.5 border-t border-encre/8 p-3">
        {memberName ? (
          <div className="flex items-center gap-2.5 px-2.5 py-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cuivre-100 text-sm font-semibold text-cuivre-800">{memberName.slice(0, 1).toLocaleUpperCase("fr-FR")}</span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold">Espace de {memberName}</span>
              <span className="block truncate text-xs text-encre-500">{teamName}</span>
            </span>
          </div>
        ) : null}
        {demo ? (
          <p className="px-2.5 pt-1 pb-2 text-xs leading-relaxed text-encre-500">
            <strong className="font-semibold text-encre">Mode démo.</strong> Espace d&apos;essai sans inscription. {backend === "local" ? "Données enregistrées sur ce serveur." : "Données liées à cette session, effacées après 30 jours sans utilisation."}
          </p>
        ) : (
          <p className="truncate px-2.5 pt-1 pb-1.5 text-xs text-encre-500">{email}</p>
        )}
        <Link href="/app/entreprise" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-encre-600 transition-colors hover:bg-encre/[0.045] hover:text-encre lg:py-[5.5px]" data-lien-compte>
          <Icon name="settings" className="h-[17px] w-[17px] text-encre-500" /> <span className="truncate text-[13px] tracking-[-0.01em]">Mon compte et mon entreprise</span>
        </Link>
        <form action={signOut}>
          <button className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] font-medium text-encre-600 transition-colors hover:bg-encre/[0.045] hover:text-encre lg:py-[5.5px]">
            <Icon name="logout" className="h-[17px] w-[17px] text-encre-500" /> {demo ? "Quitter la démo" : "Se déconnecter"}
          </button>
        </form>
      </div>
    </>
  );

  return (
    <>
      <aside className="sticky top-0 z-30 hidden h-screen w-64 shrink-0 flex-col border-r border-encre/8 bg-ivoire-200 lg:flex">
        <div className="px-5 pt-5 pb-4"><Logo href="/app" light={false} className="h-6" /></div>
        {menu}
      </aside>

      {/* Mobile : une barre en haut, les écrans principaux en bas, tout le reste dans le menu. */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-encre/8 bg-white/90 px-4 backdrop-blur-md lg:hidden">
        <Logo href="/app" light={false} className="h-6" />
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-label="Ouvrir le menu et la recherche" className="-mr-2 grid h-11 w-11 place-items-center rounded-lg text-encre transition active:bg-encre/5" data-menu-mobile>
          <Icon name="menu" className="h-[22px] w-[22px]" />
        </button>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-encre/8 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden" aria-label="Accès rapide">
        {TABS.map((t) => {
          const active = isActive(t.href);
          const off = discovery && t.href !== "/app/explorer";
          const cls = `relative flex min-w-0 flex-col items-center gap-1 pt-2 pb-1.5 text-[11px] font-medium transition-colors ${active ? "text-cuivre" : "text-encre-500"}`;
          return off ? (
            <span key={t.href} aria-disabled="true" className={`${cls} opacity-40`}><Icon name={t.icon} className="h-[21px] w-[21px]" />{t.label}</span>
          ) : (
            <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined} className={cls}>
              <Icon name={t.icon} className="h-[21px] w-[21px]" />
              <span className="max-w-full truncate px-0.5">{t.label}</span>
              {t.href === "/app/prospects" && dueCount > 0 && <span className="absolute top-1 left-[calc(50%+5px)] grid h-4 min-w-4 place-items-center rounded-full bg-cuivre px-1 text-[10px] text-white tabular-nums" title="Relances à faire">{dueCount}</span>}
            </Link>
          );
        })}
      </nav>
      {open && (
        <div className="fixed inset-0 z-[90] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Fermer le menu" className="cp-fade absolute inset-0 bg-encre-950/35" onClick={() => setOpen(false)} />
          <div className="cp-sheet absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col bg-ivoire-200 pb-[env(safe-area-inset-bottom)] shadow-2xl">
            <div className="flex items-center justify-between py-2 pr-2 pl-5">
              <Logo href="/app" light={false} className="h-6" />
              <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="grid h-11 w-11 place-items-center rounded-lg text-encre-600"><Icon name="close" className="h-5 w-5" /></button>
            </div>
            {menu}
          </div>
        </div>
      )}
    </>
  );
}
