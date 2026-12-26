"use client";

import Link from "next/link";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { Logo } from "@/components/ui/Logo";
import { Icone } from "@/components/verre/Icone";
import { GlobalSearch } from "./GlobalSearch";

const ITEMS = [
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
  { group: "Équipe", href: "/app/tableau", label: "Tableau de bord" },
  { group: "Équipe", href: "/app/scripts", label: "Scripts d'appel" },
  { group: "Équipe", href: "/app/automatisations", label: "Automatisations" },
  { group: "Équipe", href: "/app/equipe", label: "Équipe" },
];

/** Accès rapide sur téléphone : les quatre modules du parcours, le reste dans « Menu ». */
const DOCK = [
  { href: "/app/objectifs", label: "Objectifs" },
  { href: "/app/explorer", label: "Explorer" },
  { href: "/app/prospects", label: "Prospects" },
  { href: "/app/suivi", label: "Affaires" },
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
  const [menu, setMenu] = useState(false);
  const liste = useRef<HTMLElement>(null);
  const [pastille, setPastille] = useState<{ y: number; h: number } | null>(null);
  const items = ITEMS.filter((it) => (teamEnabled || it.href !== "/app/equipe") && (billing || it.href !== "/app/credits"));
  const isActive = (href: string) => path.startsWith(href) || (href === "/app/documents" && path.startsWith("/app/entreprise")) || (href === "/app/credits" && path.startsWith("/app/abonnement"));
  const nom = (href: string) => href.slice(5);

  // La pastille glisse jusqu'à l'entrée active, qui reste visible dans le menu.
  useLayoutEffect(() => {
    const place = () => {
      const a = liste.current?.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!a || !a.offsetHeight) return setPastille(null);
      setPastille({ y: a.offsetTop, h: a.offsetHeight });
      const n = liste.current!;
      if (a.offsetTop < n.scrollTop + 24 || a.offsetTop + a.offsetHeight > n.scrollTop + n.clientHeight - 24) n.scrollTo({ top: a.offsetTop - n.clientHeight / 2 });
    };
    place();
    const ro = new ResizeObserver(place);
    const n = liste.current;
    if (n) for (const el of [n, ...n.children]) ro.observe(el);
    return () => ro.disconnect();
  }, [path]);

  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", key);
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.documentElement.style.overflow = before;
    };
  }, [menu]);

  const quitter = demo ? "Quitter la démo" : "Se déconnecter";

  /** Entrées du menu, par groupe. « sombre » : l'entrée active est posée sur la pastille encre. */
  const entries = (mobile: boolean) =>
    items.map((it, i) => {
      const active = isActive(it.href);
      const off = discovery && it.href !== "/app/explorer";
      const title = it.group !== items[i - 1]?.group && (
        <p className={`px-3 pt-4 pb-1.5 text-xs font-medium text-encre/60 ${mobile ? "col-span-2 first:pt-0" : "first:pt-1"} ${off ? "blur-[2px] select-none" : ""}`} aria-hidden={off || undefined}>{it.group}</p>
      );
      if (off) {
        return (
          <Fragment key={it.href}>
            {title}
            <span aria-disabled="true" title="Disponible avec un abonnement" className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap text-encre/55 select-none" data-nav-floute>
              <Icone nom={nom(it.href)} className="h-[18px] w-[18px] blur-[2px]" />
              <span className="blur-[3px]">{it.label}</span>
            </span>
          </Fragment>
        );
      }
      const plein = active && (mobile || !pastille);
      return (
        <Fragment key={it.href}>
          {title}
          <Link
            href={it.href}
            onClick={() => setMenu(false)}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-0 items-center gap-3 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition-colors duration-300 ${mobile ? "min-h-12 bg-white/70 ring-1 ring-encre/8" : "py-2"} ${active ? "text-ivoire" : "text-encre-700 hover:text-encre"} ${plein ? "bg-encre!" : mobile ? "" : active ? "" : "hover:bg-white/70"}`}
          >
            <Icone nom={nom(it.href)} />
            <span className="truncate">{it.href === "/app/prospects" && memberName ? "Mes prospects" : it.label}</span>
            {locked.includes(it.href) && <span className="ml-auto opacity-65" aria-label="Non inclus dans votre offre" role="img" data-nav-verrou><Icone nom="verrou" className="h-3.5 w-3.5" /></span>}
            {it.href === "/app/prospects" && dueCount > 0 && (
              <span className="ml-auto rounded-full bg-cuivre px-2 text-xs leading-5 font-semibold text-white tabular-nums" title="Relances à faire">{dueCount}</span>
            )}
            {it.href === "/app/prospects" && !(mobile && dueCount > 0) && (
              <span className={`${dueCount > 0 ? "-ml-1.5" : "ml-auto"} rounded-full px-2 text-xs leading-5 tabular-nums ${active ? "bg-white/18" : "bg-encre/7"}`}>{prospectCount}</span>
            )}
            {it.href === "/app/clients" && clientCount > 0 && (
              <span className={`ml-auto rounded-full px-2 text-xs leading-5 tabular-nums ${active ? "bg-white/18" : "bg-encre/7"}`}>{clientCount}</span>
            )}
          </Link>
        </Fragment>
      );
    });

  const account = (
    <>
      {memberName && (
        <div className="flex items-center gap-3 rounded-2xl bg-white/70 p-2.5 ring-1 ring-encre/6">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cuivre text-sm font-bold text-white uppercase">{memberName.slice(0, 1)}</span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">Espace de {memberName}</span>
            <span className="block truncate text-xs text-encre/60">{teamName}</span>
          </span>
        </div>
      )}
      {demo ? (
        <div className="rounded-2xl bg-white/70 p-3 text-xs leading-relaxed text-encre/70 ring-1 ring-encre/6">
          <p className="text-sm font-semibold text-encre">Mode démo</p>
          <p className="mt-0.5">Espace d&apos;essai sans inscription. {backend === "local" ? "Données enregistrées sur ce serveur." : "Données liées à cette session, effacées après 30 jours sans utilisation."}</p>
        </div>
      ) : (
        <p className="truncate px-3 text-xs text-encre/60">{email}</p>
      )}
      <div>
        <Link href="/app/entreprise" onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-encre-700 transition-colors hover:bg-white/70 hover:text-encre" data-lien-compte>
          <Icone nom="entreprise" /> Mon compte et mon entreprise
        </Link>
        <form action={signOut}>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-encre-700 transition-colors hover:bg-white/70 hover:text-encre">
            <Icone nom="quitter" /> {quitter}
          </button>
        </form>
      </div>
    </>
  );

  return (
    <>
      {/* Ordinateur : panneau de verre flottant */}
      <aside className="vr-verre sticky top-3 z-30 m-3 mr-0 hidden h-[calc(100dvh-1.5rem)] w-[16.25rem] shrink-0 flex-col rounded-[1.75rem] lg:flex">
        <div className="px-5 pt-5 pb-4"><Logo href="/app" clair className="h-8" /></div>
        <div className={`px-3 pb-2 ${discovery ? "pointer-events-none blur-[3px] select-none" : ""}`} aria-hidden={discovery || undefined} inert={discovery || undefined}><GlobalSearch /></div>
        {discovery && (
          <p className="mx-3 mb-2 rounded-2xl bg-cuivre-100 px-3.5 py-3 text-xs leading-relaxed text-encre-700" data-decouverte>
            <strong className="font-semibold text-encre">Pour commencer :</strong> cherchez un commerce dans l&apos;explorateur, puis créez son site.
          </p>
        )}
        <nav ref={liste} aria-label="Navigation principale" className="vr-nav relative mx-3 min-h-0 flex-1 overflow-y-auto pb-4">
          {pastille && <span aria-hidden className="vr-pastille" style={{ transform: `translateY(${pastille.y}px)`, height: pastille.h }} />}
          {entries(false)}
        </nav>
        <div className="space-y-1.5 border-t border-encre/8 p-3">{account}</div>
      </aside>

      {/* Téléphone et tablette : barre du haut, et barre d'accès rapide au pouce */}
      <header className="vr-verre sticky top-2 z-40 mx-2 mt-2 flex items-center gap-3 rounded-[1.3rem] px-3.5 py-2 lg:hidden">
        <Logo href="/app" clair className="h-6" />
        <div className={`ml-auto w-[46%] max-w-xs ${discovery ? "pointer-events-none blur-[3px] select-none" : ""}`} aria-hidden={discovery || undefined} inert={discovery || undefined}><GlobalSearch /></div>
      </header>
      <nav aria-label="Accès rapide" className="vr-verre vr-dock fixed inset-x-2 bottom-2 z-40 grid grid-cols-5 gap-1 rounded-[1.6rem] p-1.5 lg:hidden">
        {DOCK.map((d) => {
          const active = isActive(d.href) && !menu;
          const cls = "relative flex flex-col items-center gap-1 rounded-[1.15rem] px-1 py-1.5 text-[11px] leading-none font-medium transition-colors duration-300";
          if (discovery && d.href !== "/app/explorer") return <span key={d.href} aria-disabled="true" title="Disponible avec un abonnement" className={`${cls} text-encre/55 blur-[2px] select-none`}><Icone nom={nom(d.href)} className="h-5 w-5" />{d.label}</span>;
          return (
            <Link key={d.href} href={d.href} aria-current={active ? "page" : undefined} onClick={() => setMenu(false)} className={`${cls} ${active ? "bg-encre text-ivoire" : "text-encre-700"}`}>
              <Icone nom={nom(d.href)} className="h-5 w-5" />
              {d.label}
              {d.href === "/app/prospects" && dueCount > 0 && <span className="absolute top-0.5 right-[22%] min-w-4 rounded-full bg-cuivre px-1 text-center text-[10px] leading-4 font-bold text-white" title="Relances à faire">{dueCount}</span>}
            </Link>
          );
        })}
        <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-controls="menu-complet" className={`flex flex-col items-center gap-1 rounded-[1.15rem] px-1 py-1.5 text-[11px] leading-none font-medium transition-colors duration-300 ${menu ? "bg-encre text-ivoire" : "text-encre-700"}`}>
          <Icone nom={menu ? "fermer" : "menu"} className="h-5 w-5" />Menu
        </button>
      </nav>
      {menu && (
        <div className="fixed inset-0 z-[35] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu" id="menu-complet">
          <button type="button" aria-label="Fermer le menu" onClick={() => setMenu(false)} className="absolute inset-0 bg-encre-950/25" />
          <div className="vr-menu absolute inset-x-2 bottom-[5.4rem] max-h-[calc(100dvh-10.5rem)] overflow-y-auto overscroll-contain rounded-[1.75rem] bg-ivoire-50 p-3 shadow-[0_-10px_60px_-10px_rgb(35_48_92/0.45)]">
            {discovery && <p className="mb-3 rounded-2xl bg-cuivre-100 px-3.5 py-3 text-xs leading-relaxed text-encre-700"><strong className="font-semibold text-encre">Pour commencer :</strong> cherchez un commerce dans l&apos;explorateur, puis créez son site.</p>}
            <nav aria-label="Tous les modules" className="grid grid-cols-2 gap-1.5">{entries(true)}</nav>
            <div className="mt-4 space-y-2 border-t border-encre/8 pt-3">{account}</div>
          </div>
        </div>
      )}
    </>
  );
}
