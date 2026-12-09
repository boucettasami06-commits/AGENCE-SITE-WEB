"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Affiche un contenu à une largeur « réelle » (ex. 1280 px) réduit pour tenir dans son conteneur.
 * Les modèles utilisant des container queries, le rendu correspond à l'écran simulé.
 */
export function ScaledFrame({
  width,
  children,
  className = "",
  maxHeight,
  interactive = true,
}: {
  width: number;
  children: ReactNode;
  className?: string;
  /** Hauteur max (px, à l'échelle réduite) : coupe le contenu (vignettes). */
  maxHeight?: number;
  interactive?: boolean;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [h, setH] = useState(0);

  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const update = () => {
      setScale(Math.min(1, o.clientWidth / width));
      setH(i.offsetHeight);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [width]);

  const height = maxHeight ? Math.min(h * scale, maxHeight) : h * scale;
  return (
    <div ref={outer} className={`relative w-full overflow-hidden ${className}`} style={{ height: scale ? height : (maxHeight ?? 0) }}>
      <div
        ref={inner}
        style={{ width, transform: `scale(${scale})`, transformOrigin: "top left", opacity: scale ? 1 : 0 }}
        className={interactive ? "" : "pointer-events-none select-none"}
        onClickCapture={(e) => {
          // Dans un aperçu, les liens ne quittent pas la page.
          const a = (e.target as HTMLElement).closest("a");
          if (a) {
            e.preventDefault();
            const hash = a.getAttribute("href");
            if (hash?.startsWith("#")) {
              const el = inner.current?.querySelector(hash);
              el?.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}
