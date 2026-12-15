"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Racine d'un site généré : active les apparitions au défilement.
 * Sans JavaScript (ou sans IntersectionObserver), tout reste visible.
 */
export function SiteShell({
  className = "",
  style,
  still = false,
  font,
  motion = 0,
  seed = 0,
  children,
}: {
  /** Graine du site : les balayages d'images en découlent (0 : site créé avant, sans balayage). */
  seed?: number;
  /** Style de mouvement du site (apparitions, titre). */
  motion?: number;
  className?: string;
  style?: CSSProperties;
  /** Vignette : pas de mouvement lié au défilement. */
  still?: boolean;
  /** Famille de la police de titre (ajuste graisse et italiques). */
  font?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const io = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    root.setAttribute("data-motion", "");
    io.current = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).setAttribute("data-in", "");
          io.current?.unobserve(e.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -5% 0px" },
    );
    return () => {
      io.current?.disconnect();
      io.current = null;
      root.removeAttribute("data-motion");
    };
  }, []);

  // Mouvement piloté par le défilement : chaque élément [data-sc] reçoit sa progression (--p, de 0 à 1).
  // Fait en JavaScript pour fonctionner partout (Safari compris), y compris dans l'aperçu de l'éditeur.
  useEffect(() => {
    const root = ref.current;
    if (still || !root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Dans un cadre rogné ou mis à l'échelle (aperçu de l'éditeur), l'épinglage est impossible : mouvement allégé.
    let full = true;
    let sc: HTMLElement | null = root.parentElement;
    for (; sc; sc = sc.parentElement) {
      const cs = getComputedStyle(sc);
      if (/(auto|scroll)/.test(cs.overflowY)) break;
      if (sc !== document.body && sc !== document.documentElement && (/(hidden|clip)/.test(cs.overflowX + cs.overflowY) || cs.transform !== "none")) full = false;
    }
    if (sc === document.body || sc === document.documentElement) sc = null;
    const target: HTMLElement | Window = sc ?? window;
    const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
    let raf = 0;
    let lastVh = 0;
    const update = () => {
      raf = 0;
      const vh = sc ? sc.clientHeight : window.innerHeight;
      const off = sc ? sc.getBoundingClientRect().top : 0;
      if (vh !== lastVh) {
        lastVh = vh;
        root.style.setProperty("--vh", `${vh}px`);
      }
      const rr = root.getBoundingClientRect();
      root.style.setProperty("--sp", clamp((off - rr.top) / Math.max(1, rr.height - vh)).toFixed(4));
      root.querySelectorAll<HTMLElement>("[data-sc], .st-px, .st-px-slow").forEach((el) => {
        const mode = el.dataset.sc;
        // Les éléments déplacés sont mesurés sur leur cadre, pour ne pas fausser la mesure.
        const r = (mode === undefined ? (el.parentElement ?? el) : el).getBoundingClientRect();
        const top = r.top - off;
        const p = mode === "pin" ? -top / Math.max(1, r.height - vh) : mode === "out" ? -top / Math.max(1, r.height) : (vh - top) / (vh + r.height);
        el.style.setProperty("--p", clamp(p).toFixed(4));
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    root.setAttribute("data-scroll", full ? "full" : "lite");
    target.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(on);
    ro?.observe(root);
    update();
    return () => {
      cancelAnimationFrame(raf);
      target.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      ro?.disconnect();
      root.removeAttribute("data-scroll");
    };
  }, [still]);

  // À chaque rendu (l'éditeur ajoute des blocs) : suivre les nouveaux éléments.
  useEffect(() => {
    const root = ref.current;
    if (!root || !io.current) return;
    // Balayages : chaque image hors séquence épinglée reçoit sa façon d'apparaître, tirée de la graine du site.
    if (seed) {
      let n = 0;
      root.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
        const box = img.parentElement;
        if (!box || box === root || box.hasAttribute("data-wp") || box.hasAttribute("data-rv")) return;
        if (img.closest("header, .st-pin, .st-jr, .st-zr, .st-sp, .st-marquee") || /st-(px|kenburns)/.test(img.className)) return;
        box.setAttribute("data-wp", String((seed + n++ * 3) % 7));
        box.setAttribute("data-seen", "");
        io.current?.observe(box);
      });
    }
    root.querySelectorAll<HTMLElement>("[data-rv]:not([data-in]):not([data-seen])").forEach((el) => {
      el.setAttribute("data-seen", "");
      // Medley : chaque bloc du site a son propre style d'apparition, dans un ordre propre au site.
      let block: HTMLElement = el;
      while (block.parentElement && block.parentElement !== root) block = block.parentElement;
      // Rang du bloc parmi ceux qui s'animent : les quatre mouvements se suivent sans trou.
      const blocks = Array.from(root.children).filter((b) => b.matches("[data-rv]") || b.querySelector("[data-rv]"));
      el.setAttribute("data-mx", String((motion + 1 + Math.max(0, blocks.indexOf(block))) % 4));
      io.current?.observe(el);
    });
  });

  return (
    <div ref={ref} className={`st-root @container ${className}`} style={style} data-font={font} data-mv={motion} data-gen={seed ? 2 : undefined}>
      {!still && <div className="st-progress" aria-hidden />}
      {children}
    </div>
  );
}
