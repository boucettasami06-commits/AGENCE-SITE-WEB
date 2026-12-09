"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Racine d'un site généré : active les apparitions au défilement.
 * Sans JavaScript (ou sans IntersectionObserver), tout reste visible.
 */
export function SiteShell({ className = "", style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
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

  // À chaque rendu (l'éditeur ajoute des blocs) : suivre les nouveaux éléments.
  useEffect(() => {
    const root = ref.current;
    if (!root || !io.current) return;
    root.querySelectorAll<HTMLElement>("[data-rv]:not([data-in]):not([data-seen])").forEach((el) => {
      el.setAttribute("data-seen", "");
      io.current?.observe(el);
    });
  });

  return (
    <div ref={ref} className={`st-root @container ${className}`} style={style}>
      {children}
    </div>
  );
}
