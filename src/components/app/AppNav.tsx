"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/actions";
import { Logo } from "@/components/ui/Logo";
import { GxIcon, type GxIconName } from "@/components/galactic/icons";
import { GlobalSearch } from "./GlobalSearch";

type Sub = { href: string; label: string };
/** Les neuf modules de la station. Chaque page existante de Websolt garde son adresse ; les écrans du CRM sont regroupés sous leur module. */
const MODULES: { href: string; label: string; icon: GxIconName; section?: string; subs?: Sub[] }[] = [
  { href: "/app/tableau", label: "Tableau de bord", icon: "tableau", subs: [{ href: "/app/tableau", label: "Vue d'ensemble" }, { href: "/app/objectifs", label: "Objectifs" }] },
  { href: "/app/explorer", label: "Prospection", icon: "prospection", subs: [{ href: "/app/explorer", label: "Explorateur" }, { href: "/app/carte", label: "Carte des prospects" }] },
  { href: "/app/prospects", label: "Mes prospects", icon: "prospects" },
  { href: "/app/sites", label: "Mes démonstrations", icon: "demos" },
  { href: "/app/modeles", label: "Génération de sites", icon: "sites" },
  {
    href: "/app/suivi", label: "CRM", icon: "crm",
    subs: [
      { href: "/app/suivi", label: "Suivi des affaires" },
      { href: "/app/aujourdhui", label: "Aujourd'hui" },
      { href: "/app/appels", label: "Appels" },
      { href: "/app/communications", label: "Communications" },
      { href: "/app/calendrier", label: "Calendrier" },
      { href: "/app/documents", label: "Devis et factures" },
      { href: "/app/clients", label: "Clients" },
      { href: "/app/commissions", label: "Commissions" },
      { href: "/app/scripts", label: "Scripts d'appel" },
      { href: "/app/automatisations", label: "Automatisations" },
      { href: "/app/equipe", label: "Équipe" },
    ],
  },
  { href: "/app/offres", label: "Abonnement", icon: "abonnement", section: "Compte" },
  { href: "/app/credits", label: "Crédits", icon: "credits" },
  { href: "/app/entreprise", label: "Paramètres", icon: "parametres" },
];
const inside = (path: string, href: string) => path === href || path.startsWith(`${href}/`) || (href === "/app/offres" && path.startsWith("/app/abonnement"));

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
  locked = [],
  discovery = false,
}: {
  demo: boolean;
  email: string | null;
  backend: "supabase" | "local";
  prospectCount: number;
  clientCount: number;
  dueCount: number;
  /** Pages non incluses dans l'offre (cadenas ; la page explique et propose les offres). */
  locked?: string[];
  /** Compte en découverte : seul l'explorateur est ouvert, le reste du menu est flouté. */
  discovery?: boolean;
  teamEnabled: boolean;
  teamName: string | null;
  memberName: string | null;
}) {
  const path = usePathname() ?? "";
  // Sur téléphone, le menu s'ouvre par-dessus la page et se referme dès qu'on change d'écran.
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(path);
  if (seen !== path) {
    setSeen(path);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  const quit = demo ? "Quitter la démo" : "Se déconnecter";

  return (
    <>
      <div className="gx-nav gx-nav-plein sticky top-0 z-40 flex items-center justify-between border-b px-4 py-2.5 lg:hidden">
        <Logo href="/app" light className="h-7" />
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="gx-menu" className="grid h-11 w-11 place-items-center rounded-[10px] text-white hover:bg-white/10" aria-label="Ouvrir le menu">
          <GxIcon name="menu" className="h-6 w-6" />
        </button>
      </div>
      {open && <button type="button" aria-label="Fermer le menu" tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 z-[2000] bg-[#05060f]/70 lg:hidden" />}
      <aside
        id="gx-menu"
        className={`gx-nav fixed inset-y-0 left-0 z-[2001] flex w-[min(19rem,88vw)] shrink-0 flex-col border-r text-white transition-[translate,visibility] duration-300 lg:visible lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:w-64 lg:translate-x-0 ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-3 lg:px-5 lg:pt-6 lg:pb-4">
          <Logo href="/app" light className="h-8" />
          <button type="button" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-[10px] text-white/80 hover:bg-white/10 lg:hidden" aria-label="Fermer le menu"><GxIcon name="fermer" className="h-5 w-5" /></button>
        </div>
        <div className={`dv-day px-3 pb-3 ${discovery ? "pointer-events-none blur-[3px] select-none" : ""}`} aria-hidden={discovery || undefined} inert={discovery || undefined}><GlobalSearch /></div>
        {discovery && (
          <p className="mx-3 mb-3 rounded-xl bg-[#7657ff]/15 px-3 py-2.5 text-xs leading-relaxed text-white/85 ring-1 ring-[#7657ff]/40" data-decouverte>
            <strong className="font-semibold text-white">Pour commencer :</strong> cherchez un commerce dans l&apos;explorateur, puis créez son site.
          </p>
        )}
        <nav aria-label="Modules" className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 pb-3">
          {MODULES.map((it) => {
            const subs = it.subs?.filter((x) => teamEnabled || x.href !== "/app/equipe");
            const active = inside(path, it.href) || Boolean(subs?.some((x) => inside(path, x.href)));
            const head = it.section && <p className="px-3 pt-4 pb-1.5 text-xs font-medium text-[#8a91b4]">{it.section}</p>;
            if (discovery && it.href !== "/app/explorer") {
              return (
                <Fragment key={it.href}>
                  {head}
                  <span aria-disabled="true" title="Disponible avec un abonnement" className="gx-lien cursor-not-allowed opacity-60 select-none" data-nav-floute>
                    <GxIcon name={it.icon} className="blur-[2px]" />
                    <span className="blur-[3px]">{it.label}</span>
                  </span>
                </Fragment>
              );
            }
            const closed = locked.includes(it.href);
            return (
              <Fragment key={it.href}>
                {head}
                <Link href={it.href} aria-current={path === it.href && !subs ? "page" : undefined} data-actif={active ? "" : undefined} className="gx-lien">
                  <GxIcon name={it.icon} />
                  <span className="mr-auto">{it.label}</span>
                  {closed && <Lock />}
                  {it.href === "/app/prospects" && dueCount > 0 && <span className="gx-badge !bg-[#7657ff] !text-white" title="Relances à faire">{dueCount}</span>}
                  {it.href === "/app/prospects" && <span className="gx-badge">{prospectCount.toLocaleString("fr-FR")}</span>}
                </Link>
                {active && subs && !discovery && (
                  <div className="gx-sous">
                    {subs.map((x) => (
                      <Link key={x.href} href={x.href} aria-current={inside(path, x.href) ? "page" : undefined}>
                        <span className="mr-auto">{x.label}</span>
                        {locked.includes(x.href) && <Lock />}
                        {x.href === "/app/clients" && clientCount > 0 && <span className="gx-badge">{clientCount}</span>}
                      </Link>
                    ))}
                  </div>
                )}
              </Fragment>
            );
          })}
        </nav>
        <div className="border-t border-[#a3a9dc]/14 p-3">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#393a8f] text-sm font-semibold text-white uppercase" aria-hidden>{(memberName ?? email ?? "D").slice(0, 1)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{memberName ? `Espace de ${memberName}` : demo ? "Espace de démonstration" : email}</span>
              <span className="block truncate text-xs text-[#a3a9c9]" title={demo && backend !== "local" ? "Données liées à cette session, effacées après 30 jours sans utilisation." : undefined}>{memberName ? teamName : demo ? (backend === "local" ? "Données gardées sur ce serveur" : "Effacé après 30 jours sans utilisation") : "Connecté"}</span>
            </span>
          </div>
          <form action={signOut}>
            <button className="mt-1 min-h-9 w-full rounded-[10px] px-2 text-left text-sm text-[#a3a9c9] hover:bg-white/5 hover:text-white">{quit}</button>
          </form>
        </div>
      </aside>
    </>
  );
}

const Lock = () => <span aria-label="Non inclus dans votre offre" title="Non inclus dans votre offre" data-nav-verrou><GxIcon name="verrou" className="!h-4 !w-4 opacity-70" /></span>;
