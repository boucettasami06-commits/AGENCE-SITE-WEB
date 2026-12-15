"use client";

import { useEffect, useRef, useState } from "react";
import type { ManucureScene } from "./scene/manucure";

function webglDisponible() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Scène 3D du premier écran. Le visuel fixe (affiche) est rendu côté serveur et reste en place
 * tant que la scène n’a pas produit sa première image — ou définitivement si WebGL est absent
 * ou si l’utilisateur préfère réduire les animations.
 */
export default function Scene3D({ nuances }: { nuances: readonly string[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const params = new URLSearchParams(window.location.search);
    const modeAffiche = params.has("affiche"); // génération du visuel fixe (scripts/affiche-institut.mjs)
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if ((reduit && !modeAffiche) || !webglDisponible()) return;

    const hero = canvas.closest<HTMLElement>("[data-hero]");
    const affiche = hero?.querySelector<HTMLElement>("[data-affiche]");
    let scene: ManucureScene | null = null;
    let annule = false;
    let enVue = true;
    const nettoyages: (() => void)[] = [];

    const appliquerActivite = () => scene?.setActive(enVue && document.visibilityState === "visible");

    const lancer = async () => {
      const { creerScene } = await import("./scene/manucure");
      if (annule) return;
      try {
        scene = creerScene({
          canvas,
          nuances,
          pointeurFin: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
          fixe: modeAffiche,
          onPremiereImage: () => {
            setVisible(true);
            if (modeAffiche) {
              affiche?.classList.add("is-cachee");
              document.documentElement.dataset.afficheprete = "1";
            } else {
              // l’affiche disparaît une fois la scène installée
              window.setTimeout(() => affiche?.classList.add("is-cachee"), 1700);
            }
          },
        });
      } catch {
        return; // contexte WebGL refusé : on garde le visuel fixe
      }

      // Défilement : progression sur la hauteur du premier écran (défilement natif conservé)
      let rafScroll = 0;
      const majScroll = () => {
        rafScroll = 0;
        if (!hero || !scene) return;
        const r = hero.getBoundingClientRect();
        scene.setScroll(-r.top / Math.max(1, window.innerHeight));
      };
      const surScroll = () => {
        if (!rafScroll) rafScroll = requestAnimationFrame(majScroll);
      };
      window.addEventListener("scroll", surScroll, { passive: true });
      majScroll();
      nettoyages.push(() => window.removeEventListener("scroll", surScroll));

      // Pointeur (ordinateur) : position normalisée, retour au repos quand il quitte la fenêtre
      const surPointeur = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1, true);
      };
      const surSortie = () => scene?.setPointer(0, 0, false);
      window.addEventListener("pointermove", surPointeur, { passive: true });
      document.documentElement.addEventListener("pointerleave", surSortie);
      window.addEventListener("blur", surSortie);
      nettoyages.push(() => {
        window.removeEventListener("pointermove", surPointeur);
        document.documentElement.removeEventListener("pointerleave", surSortie);
        window.removeEventListener("blur", surSortie);
      });

      // Pause hors écran et onglet masqué
      if (hero) {
        const io = new IntersectionObserver(([entree]) => {
          enVue = entree.isIntersecting;
          appliquerActivite();
        });
        io.observe(hero);
        nettoyages.push(() => io.disconnect());
      }
      document.addEventListener("visibilitychange", appliquerActivite);
      nettoyages.push(() => document.removeEventListener("visibilitychange", appliquerActivite));

      const ro = new ResizeObserver(() => scene?.resize());
      ro.observe(canvas);
      nettoyages.push(() => ro.disconnect());
    };

    // Charger la 3D après le contenu essentiel
    let idle = 0;
    let minuterie = 0;
    const planifier = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(() => void lancer(), { timeout: 1500 });
      else minuterie = window.setTimeout(() => void lancer(), 300);
    };
    if (document.readyState === "complete" || modeAffiche) planifier();
    else window.addEventListener("load", planifier, { once: true });

    return () => {
      annule = true;
      window.removeEventListener("load", planifier);
      if (idle) window.cancelIdleCallback(idle);
      if (minuterie) window.clearTimeout(minuterie);
      nettoyages.forEach((f) => f());
      scene?.dispose();
    };
  }, [nuances]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`alina-canvas${visible ? " is-visible" : ""}`} />;
}
