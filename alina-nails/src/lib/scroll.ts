"use client";

import type Lenis from "lenis";

/** Instance Lenis partagée (null si mouvement réduit / avant montage). */
export const scrollState: { lenis: Lenis | null } = { lenis: null };

export function scrollToTarget(target: string | HTMLElement | number, immediate = false) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (el === null) return;
  const header = 0;
  if (scrollState.lenis) {
    scrollState.lenis.scrollTo(el as HTMLElement | number, {
      offset: header,
      immediate,
      duration: 1.6,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else if (typeof el === "number") {
    window.scrollTo({ top: el, behavior: immediate ? "auto" : "smooth" });
  } else {
    el.scrollIntoView({ behavior: immediate ? "auto" : "smooth", block: "start" });
  }
  if (typeof el !== "number" && el.id) {
    // Accessibilité : déplacer le focus vers la section atteinte
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
}
