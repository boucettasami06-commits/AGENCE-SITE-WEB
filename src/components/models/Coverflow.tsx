"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Vitrine en volume : des cartes disposées en arc, que l'on fait défiler au doigt, à la souris ou au clavier.
 * Elle avance seule au repos (sauf si l'utilisateur réduit les animations) et s'arrête dès qu'on y touche.
 */
export function Coverflow({ children, labels }: { children: ReactNode[]; labels: string[] }) {
  const n = children.length;
  const [active, setActive] = useState(0);
  const touched = useRef(false);
  const drag = useRef<{ x: number; at: number } | null>(null);
  const go = (d: number) => setActive((a) => (a + d + n) % n);

  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!touched.current && !document.hidden) setActive((a) => (a + 1) % n);
    }, 3800);
    return () => clearInterval(id);
  }, [n]);

  return (
    <div
      className="md-flow"
      role="group"
      aria-roledescription="carrousel"
      aria-label="Réalisations"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        touched.current = true;
        go(e.key === "ArrowLeft" ? -1 : 1);
      }}
      onPointerDown={(e) => {
        touched.current = true;
        drag.current = { x: e.clientX, at: active };
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        if (d && Math.abs(e.clientX - d.x) > 36) go(e.clientX < d.x ? 1 : -1);
      }}
      onPointerCancel={() => (drag.current = null)}
    >
      <div className="md-flow-stage">
        {children.map((child, i) => {
          // Écart au centre, par le plus court chemin (le carrousel boucle).
          let off = i - active;
          if (off > n / 2) off -= n;
          if (off < -n / 2) off += n;
          return (
            <div key={i} className="md-flow-card" data-active={off === 0 || undefined} style={{ "--off": off, "--abs": Math.abs(off) } as CSSProperties} aria-hidden={off !== 0} onClick={() => off !== 0 && (touched.current = true, setActive(i))}>
              {child}
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex items-center justify-center gap-4">
        <button type="button" className="md-flow-arrow" aria-label="Précédent" onClick={() => (touched.current = true, go(-1))}>←</button>
        <p className="min-w-[11rem] text-center text-[14px] font-medium text-white/80" aria-live="polite" data-flow-label>
          <span className="mr-2 text-white/45 tabular-nums">{String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
          {labels[active]}
        </p>
        <button type="button" className="md-flow-arrow" aria-label="Suivant" onClick={() => (touched.current = true, go(1))}>→</button>
      </div>
    </div>
  );
}
