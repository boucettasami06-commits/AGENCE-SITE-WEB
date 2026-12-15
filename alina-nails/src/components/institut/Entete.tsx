"use client";

import { useEffect, useRef, useState } from "react";

type Lien = { href: string; libelle: string };
type Action = { href: string; libelle: string; externe: boolean } | null;

export function BoutonReservation({ action, className = "", libelle }: { action: Action; className?: string; libelle?: string }) {
  if (!action) return null;
  return (
    <a
      href={action.href}
      className={`alina-btn alina-btn-plein ${className}`}
      data-magnet
      {...(action.externe ? { target: "_blank", rel: "noopener" } : {})}
    >
      {libelle ?? action.libelle}
      {action.externe && <span className="sr-only"> (nouvel onglet)</span>}
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

export default function Entete({
  nom,
  logo,
  liens,
  action,
}: {
  nom: string;
  logo: string;
  liens: Lien[];
  action: Action;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [defile, setDefile] = useState(false);
  const [barre, setBarre] = useState(false);
  const boutonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      setDefile(window.scrollY > 24);
      // barre de réservation mobile : après le premier écran, masquée près du pied de page
      const fin = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      setBarre(window.scrollY > window.innerHeight * 0.9 && fin > 160);
    };
    const surScroll = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", surScroll, { passive: true });
    return () => window.removeEventListener("scroll", surScroll);
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    const html = document.documentElement;
    const avant = html.style.overflow;
    html.style.overflow = "hidden";
    const premier = menuRef.current?.querySelector<HTMLElement>("a, button");
    premier?.focus();
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOuvert(false);
        boutonRef.current?.focus();
      }
      if (e.key === "Tab" && menuRef.current) {
        const f = [boutonRef.current, ...menuRef.current.querySelectorAll<HTMLElement>("a")].filter(Boolean) as HTMLElement[];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    const surLargeur = () => window.innerWidth >= 900 && setOuvert(false);
    document.addEventListener("keydown", surTouche);
    window.addEventListener("resize", surLargeur);
    return () => {
      html.style.overflow = avant;
      document.removeEventListener("keydown", surTouche);
      window.removeEventListener("resize", surLargeur);
    };
  }, [ouvert]);

  const fermer = () => setOuvert(false);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          defile || ouvert ? "bg-[rgba(20,14,12,0.78)] shadow-[0_1px_0_var(--ligne)] backdrop-blur-xl" : ""
        }`}
      >
        <div className="alina-wrap flex h-16 items-center justify-between gap-6 md:h-20">
          <a href="#accueil" className="flex items-center gap-3" aria-label={`${nom} — retour en haut`}>
            {logo ? (
              <img src={logo} alt={nom} className="h-9 w-auto md:h-11" />
            ) : (
              <span className="alina-titre text-[1.7rem] leading-none md:text-[2rem]">
                {nom.split(" ")[0]}
                <span className="ml-1.5 align-middle font-sans text-[0.62rem] font-semibold tracking-[0.32em] uppercase text-[var(--bordeaux)]">
                  {nom.split(" ").slice(1).join(" ")}
                </span>
              </span>
            )}
          </a>

          <nav aria-label="Navigation principale" className="hidden min-[900px]:block">
            <ul className="flex items-center gap-8 text-[0.95em]">
              {liens.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-[var(--encre)]/80 transition-colors hover:text-[var(--bordeaux)]">
                    {l.libelle}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <BoutonReservation action={action} className="hidden !min-h-11 !px-5 sm:inline-flex" />
            <button
              ref={boutonRef}
              type="button"
              className="relative grid h-11 w-11 place-items-center rounded-full border border-[var(--ligne)] bg-[rgba(20,14,12,0.35)] backdrop-blur min-[900px]:hidden"
              aria-expanded={ouvert}
              aria-controls="menu-mobile"
              onClick={() => setOuvert((o) => !o)}
            >
              <span className="sr-only">{ouvert ? "Fermer le menu" : "Ouvrir le menu"}</span>
              <span aria-hidden="true" className="relative block h-3 w-5">
                <span
                  className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${ouvert ? "top-1.5 rotate-45" : "top-0"}`}
                />
                <span
                  className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${ouvert ? "top-1.5 -rotate-45" : "top-3"}`}
                />
              </span>
            </button>
          </div>
        </div>

        <div
          id="menu-mobile"
          ref={menuRef}
          hidden={!ouvert}
          className="h-[calc(100svh-4rem)] overflow-y-auto border-t border-[var(--ligne)] bg-[var(--creme)] min-[900px]:hidden"
        >
          <nav aria-label="Navigation mobile" className="alina-wrap flex min-h-full flex-col justify-between py-10">
            <ul className="space-y-1">
              {liens.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={fermer} className="alina-titre block py-2 text-[2.6rem]">
                    {l.libelle}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-10" onClick={fermer}>
              <BoutonReservation action={action} className="w-full" />
            </div>
          </nav>
        </div>
      </header>

      {/* Réservation toujours à portée de pouce sur mobile */}
      {action && (
        <div
          className={`alina-barre fixed inset-x-0 bottom-0 z-40 border-t border-[var(--ligne)] bg-[rgba(20,14,12,0.88)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden ${
            barre && !ouvert ? "is-visible" : ""
          }`}
          aria-hidden={!barre || ouvert}
          inert={!barre || ouvert}
        >
          <BoutonReservation action={action} className="w-full" />
        </div>
      )}
    </>
  );
}
