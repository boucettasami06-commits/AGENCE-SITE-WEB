"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { signOut } from "@/app/actions";
import { LogoMark } from "@/components/ui/Logo";
import { CommandPalette } from "./CommandPalette";
import { Icon, NAV } from "./nav-items";

const noop = () => () => undefined;

function Pending() {
  return useLinkStatus().pending ? <span className="wb-pending" aria-hidden /> : null;
}

/**
 * Navigation de Websolt B : barre latérale compacte (repliable en icônes), palette de commandes, menu plein écran sur mobile.
 * Droits inchangés : pages d'équipe, pages hors offre (cadenas) et compte en découverte suivent les mêmes règles.
 */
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
  rail = false,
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
  /** Barre repliée en icônes (préférence gardée dans un cookie). */
  rail?: boolean;
}) {
  const path = usePathname();
  const [cmd, setCmd] = useState(false);
  const [folded, setFolded] = useState(rail);
  const drawer = useRef<HTMLDialogElement>(null);
  const items = NAV.filter((it) => teamEnabled || it.href !== "/app/equipe");
  const openCmd = useCallback((v: boolean) => { drawer.current?.close(); setCmd(v); }, []);

  // Page ouverte : le menu mobile se ferme, et l'entrée active reste visible dans la barre.
  useEffect(() => {
    drawer.current?.close();
    document.querySelector("aside.wb-side nav [aria-current]")?.scrollIntoView({ block: "nearest" });
  }, [path]);
  const fold = () => {
    const next = !folded;
    setFolded(next);
    document.cookie = `wsb_rail=${next ? 1 : 0}; path=/app; max-age=31536000; samesite=lax`;
    document.querySelector(".wb-shell")?.setAttribute("data-rail", next ? "1" : "0");
  };

  const links = items.map((it, i) => {
    const active = path === it.href || path.startsWith(`${it.href}/`) || (it.href === "/app/offres" && path.startsWith("/app/abonnement"));
    const label = it.href === "/app/prospects" && memberName ? "Mes prospects" : it.label;
    const head = it.group && it.group !== items[i - 1]?.group ? <p className={`wb-group ${discovery ? "blur-[2px] select-none" : ""}`} aria-hidden={discovery || undefined}>{it.group}</p> : null;
    if (discovery && it.href !== "/app/explorer") {
      return (
        <Fragment key={it.href}>
          {head}
          <span aria-disabled="true" title="Disponible avec un abonnement" className="wb-link cursor-not-allowed select-none" data-nav-floute>
            <Icon name={it.icon} className="blur-[2px]" />
            <span className="wb-label blur-[3px]">{label}</span>
          </span>
        </Fragment>
      );
    }
    return (
      <Fragment key={it.href}>
        {head}
        <Link href={it.href} aria-current={active ? "page" : undefined} className="wb-link" title={folded ? label : undefined} aria-label={label}>
          <Icon name={it.icon} />
          <span className="wb-label">{label}</span>
          {locked.includes(it.href) && <span className="wb-lock ml-auto" role="img" aria-label="Non inclus dans votre offre" data-nav-verrou><Icon name="lock" className="!h-3.5 !w-3.5" /></span>}
          {it.href === "/app/prospects" && <span className="wb-count">{prospectCount}</span>}
          {it.href === "/app/clients" && clientCount > 0 && !locked.includes(it.href) && <span className="wb-count">{clientCount}</span>}
          {it.href === "/app/aujourdhui" && dueCount > 0 && <span className="wb-due ml-auto" title="Relances à faire">{dueCount}</span>}
          <Pending />
        </Link>
      </Fragment>
    );
  });

  const mac = useSyncExternalStore(noop, () => /Mac|iPhone|iPad/.test(navigator.platform), () => true);
  const search = (
    <button type="button" onClick={() => openCmd(true)} disabled={discovery} title="Recherche et navigation rapide" aria-label="Recherche et navigation rapide" className="wb-link w-full border border-white/8 bg-black/20 disabled:opacity-40" data-recherche>
      <Icon name="search" />
      <span className="wb-label flex-1 text-left">Rechercher…</span>
      <kbd className="wb-kbd wb-kbd-side">{mac ? "⌘K" : "Ctrl K"}</kbd>
    </button>
  );
  const hint = discovery && (
    <p className="wb-foot-text mx-3 my-2 rounded-lg border border-[#5b8cff]/30 bg-[#5b8cff]/10 px-3 py-2.5 text-xs leading-relaxed text-[#cfd3db]" data-decouverte>
      <strong className="font-semibold text-white">Pour commencer :</strong> cherchez un commerce dans l&apos;explorateur, puis créez son site.
    </p>
  );
  const foot = (
    <div className="space-y-0.5 border-t border-white/7 p-2">
      {memberName ? (
        <p className="wb-foot-text truncate px-2.5 pt-1 pb-1.5 text-xs text-[#a0a6b1]"><b className="font-medium text-[#eceef2]">{memberName}</b> · {teamName}</p>
      ) : demo ? (
        <p className="wb-foot-text px-2.5 pt-1 pb-1.5 text-[11.5px] leading-snug text-[#a0a6b1]">
          <b className="block font-medium text-[#8fb0ff]">Mode démo</b> Espace d&apos;essai sans inscription. {backend === "local" ? "Données enregistrées sur ce serveur." : "Données liées à cette session, effacées après 30 jours sans utilisation."}
        </p>
      ) : (
        <p className="wb-foot-text truncate px-2.5 pt-1 pb-1.5 text-xs text-[#a0a6b1]">{email}</p>
      )}
      <Link href="/app/entreprise" className="wb-link" aria-current={path.startsWith("/app/entreprise") ? "page" : undefined} title="Mon compte et mon entreprise" data-lien-compte>
        <Icon name="user" /><span className="wb-label text-[12.5px] tracking-[-0.02em]">Mon compte et mon entreprise</span>
      </Link>
      <form action={signOut}>
        <button className="wb-link w-full" title={demo ? "Quitter la démo" : "Se déconnecter"}><Icon name="out" /><span className="wb-label">{demo ? "Quitter la démo" : "Se déconnecter"}</span></button>
      </form>
    </div>
  );
  const brand = (
    <Link href="/app" aria-label="Websolt — accueil" className="flex min-w-0 items-center gap-2">
      <LogoMark className="h-6 w-6 shrink-0 object-contain" />
      <span className="wb-wordmark truncate text-[15px] font-semibold tracking-tight text-white">Websolt</span>
    </Link>
  );

  return (
    <>
      {/* Mobile : bandeau et menu */}
      <header className="wb-side sticky top-0 z-30 flex h-13 shrink-0 items-center gap-1 border-b px-3 lg:hidden">
        <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Ouvrir le menu" className="grid h-10 w-10 place-items-center rounded-lg text-[#cfd3db] active:bg-[#23262b]"><Icon name="menu" className="h-5 w-5" /></button>
        {brand}
        <button type="button" onClick={() => openCmd(true)} disabled={discovery} aria-label="Rechercher" className="ml-auto grid h-10 w-10 place-items-center rounded-lg text-[#cfd3db] active:bg-[#23262b] disabled:opacity-40"><Icon name="search" className="h-5 w-5" /></button>
      </header>
      <dialog ref={drawer} className="wb-drawer lg:hidden" aria-label="Menu" onClick={(e) => { if (e.target === drawer.current) drawer.current?.close(); }}>
        <div className="flex h-14 shrink-0 items-center justify-between px-4">
          {brand}
          <button type="button" onClick={() => drawer.current?.close()} aria-label="Fermer le menu" className="grid h-10 w-10 place-items-center rounded-lg text-[#cfd3db] active:bg-[#23262b]"><Icon name="close" className="h-5 w-5" /></button>
        </div>
        {hint}
        <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-4" aria-label="Navigation">{links}</nav>
        {foot}
      </dialog>

      {/* Ordinateur : barre compacte */}
      <aside className="wb-side sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r lg:flex">
        <div className={`flex h-13 shrink-0 items-center px-3.5 ${folded ? "justify-center" : "justify-between"}`}>
          {!folded && brand}
          <button type="button" onClick={fold} aria-pressed={folded} aria-label={folded ? "Déplier le menu" : "Réduire le menu"} title={folded ? "Déplier le menu" : "Réduire le menu"} className="grid h-7 w-7 place-items-center rounded-md text-[#868c98] transition hover:bg-white/6 hover:text-white">
            {folded ? <LogoMark className="h-6 w-6 object-contain" /> : <Icon name="rail" className="h-4 w-4" />}
          </button>
        </div>
        <div className="px-2 pb-2">{search}</div>
        {hint}
        <nav className="wb-nav min-h-0 flex-1 overflow-y-auto px-2 pb-6" aria-label="Navigation">{links}</nav>
        {foot}
      </aside>
      {!discovery && <CommandPalette items={items} locked={locked} open={cmd} onOpen={openCmd} />}
    </>
  );
}
