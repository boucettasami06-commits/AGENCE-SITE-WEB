"use client";

import { useEffect, useRef } from "react";

/**
 * Curseur personnalisé : petit point qui suit la souris avec inertie,
 * s'agrandit et affiche un libellé (data-cursor="Voir" / "Réserver")
 * sur les éléments interactifs. Désactivé sur écrans tactiles.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = ref.current!;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, visible = false;

    const loop = () => {
      const k = reduced ? 1 : 0.2;
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        visible = true;
        cx = x;
        cy = y;
        el.classList.remove("is-hidden");
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const labelled = t.closest<HTMLElement>("[data-cursor]");
      const link = t.closest("a, button, [role='tab'], summary, input, label");
      const dark = t.closest("[data-theme='dark']");
      el.classList.toggle("is-active", !!labelled);
      el.classList.toggle("is-link", !labelled && !!link);
      el.classList.toggle("on-dark", !!dark);
      if (labelled && label.current) label.current.textContent = labelled.dataset.cursor ?? "";
    };

    const onLeave = () => {
      visible = false;
      el.classList.add("is-hidden");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="cursor is-hidden" aria-hidden="true">
      <div className="cursor__dot">
        <span ref={label} className="cursor__label" />
      </div>
    </div>
  );
}
