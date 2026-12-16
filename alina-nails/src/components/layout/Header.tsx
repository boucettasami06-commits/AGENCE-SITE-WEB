"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@content/site";
import Monogram from "@/components/ui/Monogram";
import { Instagram } from "@/components/ui/Icons";
import { scrollState } from "@/lib/scroll";

export default function Header() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      // Passe en version sombre au-dessus des sections « soirée »
      const under = document.elementsFromPoint(window.innerWidth / 2, 36).find((el) => !el.closest("header"));
      setDark(!!under?.closest("[data-theme='dark']"));
      const delta = y - last;
      if (Math.abs(delta) < 6) return;
      setHidden(delta > 0 && y > 300);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu mobile : bloque le défilement + Échap pour fermer
  useEffect(() => {
    if (!open) return;
    scrollState.lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      scrollState.lenis?.start();
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Ferme le menu au changement de page (état dérivé, sans effet)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const href = (h: string) => (home ? h : `/${h}`);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-700 ease-[var(--ease-out-expo)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled && !open
            ? dark
              ? "border-b border-porcelain/10 bg-ink/70 text-porcelain backdrop-blur-xl"
              : "border-b border-ink/[0.07] bg-porcelain/75 backdrop-blur-xl"
            : "border-b border-transparent"
        }`}
        data-theme={dark && !open ? "dark" : undefined}
      >
        <div className="shell flex h-[4.5rem] items-center justify-between md:h-20">
          <a href={home ? "#hero" : "/"} className="group flex items-center gap-3" aria-label="Alina Nails — accueil">
            <Monogram className="size-10 text-rose-ink in-data-[theme=dark]:text-nude transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:rotate-[20deg]" />
            <span className="font-display text-[1.45rem] leading-none tracking-[-0.01em]">
              Alina <em className="text-rose-ink in-data-[theme=dark]:text-nude">Nails</em>
            </span>
          </a>

          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-9 text-[0.78rem] uppercase tracking-[0.18em]">
              {site.nav.map((n) => (
                <li key={n.href}>
                  <a href={href(n.href)} className="link-underline py-1">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={site.contact.booking}
              target="_blank"
              rel="noopener"
              data-cursor="Réserver"
              className={`hidden h-11 items-center rounded-full px-6 text-[0.72rem] font-medium uppercase tracking-[0.18em] transition-colors duration-500 sm:inline-flex ${
                dark && !open ? "bg-porcelain text-ink hover:bg-nude" : "bg-ink text-porcelain hover:bg-rose-ink"
              }`}
            >
              Réserver<span className="sr-only"> (nouvel onglet)</span>
            </a>
            <a
              href={site.contact.instagram}
              target="_blank"
              rel="noopener"
              data-cursor="Voir"
              aria-label={`Instagram ${site.contact.instagramHandle} (nouvel onglet)`}
              className={`grid size-11 place-items-center rounded-full border transition-colors duration-500 ${
                dark && !open
                  ? "border-porcelain/25 hover:bg-porcelain hover:text-ink"
                  : "border-ink/15 bg-porcelain/80 hover:border-ink hover:bg-ink hover:text-porcelain"
              }`}
            >
              <Instagram className="size-[18px]" />
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className={`relative grid size-11 place-items-center rounded-full border lg:hidden ${dark && !open ? "border-porcelain/25" : "border-ink/15"}`}
            >
              <span className="sr-only">{open ? "Fermer le menu" : "Ouvrir le menu"}</span>
              <span aria-hidden="true" className={`absolute h-px w-4 bg-current transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span aria-hidden="true" className={`absolute h-px w-4 bg-current transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Menu mobile : rideau en clip-path, liens en cascade (CSS) */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className={`fixed inset-0 z-40 flex flex-col bg-nude-soft px-[var(--gutter)] pb-10 pt-28 transition-[clip-path,visibility] duration-[800ms] ease-[var(--ease-silk)] lg:hidden ${
          open ? "visible [clip-path:inset(0_0_0%_0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <nav aria-label="Navigation mobile">
          <ul className="space-y-1">
            {site.nav.map((n, i) => (
              <li key={n.href} className="overflow-hidden">
                <a
                  href={href(n.href)}
                  onClick={() => setOpen(false)}
                  className={`font-display block py-1 text-[clamp(2.8rem,12vw,4.5rem)] transition-transform duration-[900ms] ease-[var(--ease-out-expo)] ${
                    open ? "translate-y-0" : "translate-y-[110%]"
                  }`}
                  style={{ transitionDelay: open ? `${250 + i * 60}ms` : "0ms" }}
                >
                  <span className="mr-4 align-top font-sans text-xs tracking-[0.2em] text-rose-ink">0{i + 1}</span>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div
          className={`mt-auto space-y-3 text-sm transition-opacity duration-500 ${open ? "opacity-100 delay-500" : "opacity-0"}`}
        >
          <a href={site.contact.phoneHref} className="block">{site.contact.phone}</a>
          <a href={site.contact.instagram} target="_blank" rel="noopener" className="block">{site.contact.instagramHandle}</a>
          <p className="text-ink-soft">{site.address.street}, {site.address.postalCode} {site.address.city}</p>
        </div>
      </div>
    </>
  );
}
