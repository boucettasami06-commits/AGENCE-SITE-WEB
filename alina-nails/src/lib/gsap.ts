"use client";

import { useEffect, useState } from "react";

/**
 * GSAP (+ ScrollTrigger, SplitText) est chargé à la demande, dans un
 * fichier séparé : il ne ralentit pas le premier affichage ni l'hydratation.
 */
export type GsapKit = typeof import("./gsap-core");

let promise: Promise<GsapKit> | null = null;
export const loadGsap = () => (promise ??= import("./gsap-core"));

/**
 * Les animations au scroll ne servent qu'une fois que l'on fait défiler :
 * on les prépare à la première interaction (ou 3,5 s après le chargement),
 * pour que le premier affichage reste instantané, surtout sur mobile.
 */
let ready: Promise<GsapKit> | null = null;
function whenNeeded(): Promise<GsapKit> {
  if (ready) return ready;
  ready = new Promise<void>((resolve) => {
    const events = ["wheel", "touchstart", "pointerdown", "keydown", "scroll"] as const;
    let timer = 0;
    const go = () => {
      events.forEach((e) => window.removeEventListener(e, go));
      window.clearTimeout(timer);
      resolve();
    };
    events.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }));
    const arm = () => (timer = window.setTimeout(go, 3500));
    if (window.scrollY > 0 || location.hash) go();
    else if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
  }).then(loadGsap);
  return ready;
}

export function useGsap(): GsapKit | null {
  const [kit, setKit] = useState<GsapKit | null>(null);
  useEffect(() => {
    let alive = true;
    whenNeeded().then((k) => alive && setKit(k));
    return () => {
      alive = false;
    };
  }, []);
  return kit;
}

export const REDUCED = "(prefers-reduced-motion: reduce)";
export const FULL = "(prefers-reduced-motion: no-preference)";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(REDUCED).matches;
}
