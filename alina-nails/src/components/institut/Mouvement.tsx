"use client";

import { useEffect } from "react";

/**
 * Mouvements du site (hors scène 3D), désactivés si l’utilisateur préfère réduire les animations :
 * - [data-rv] : apparition en cascade à l’entrée dans l’écran (--i = rang dans la cascade) ;
 * - [data-magnet] : boutons qui suivent légèrement le curseur (souris uniquement) ;
 * - [data-parallax="0.15"] : léger décalage vertical au défilement.
 */
export default function Mouvement() {
  useEffect(() => {
    const html = document.documentElement;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduit) {
      html.classList.add("rv-off");
      return;
    }
    const nettoyages: (() => void)[] = [];

    // Apparitions
    const io = new IntersectionObserver(
      (entrees) => {
        for (const e of entrees) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    document.querySelectorAll("[data-rv]").forEach((el) => io.observe(el));
    nettoyages.push(() => io.disconnect());

    // Boutons magnétiques
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll<HTMLElement>("[data-magnet]").forEach((el) => {
        const bouge = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - (r.left + r.width / 2)) / r.width;
          const y = (e.clientY - (r.top + r.height / 2)) / r.height;
          el.style.transform = `translate(${x * 10}px, ${y * 8}px)`;
        };
        const sort = () => (el.style.transform = "");
        el.addEventListener("pointermove", bouge);
        el.addEventListener("pointerleave", sort);
        nettoyages.push(() => {
          el.removeEventListener("pointermove", bouge);
          el.removeEventListener("pointerleave", sort);
        });
      });
    }

    // Parallaxe
    const elems = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];
    if (elems.length) {
      let raf = 0;
      const maj = () => {
        raf = 0;
        const h = window.innerHeight;
        for (const el of elems) {
          const r = el.parentElement!.getBoundingClientRect();
          if (r.bottom < -100 || r.top > h + 100) continue;
          const f = parseFloat(el.dataset.parallax || "0.12");
          const centre = r.top + r.height / 2 - h / 2;
          el.style.transform = `translate3d(0, ${(-centre * f).toFixed(1)}px, 0) scale(1.12)`;
        }
      };
      const surScroll = () => {
        if (!raf) raf = requestAnimationFrame(maj);
      };
      maj();
      window.addEventListener("scroll", surScroll, { passive: true });
      window.addEventListener("resize", surScroll);
      nettoyages.push(() => {
        window.removeEventListener("scroll", surScroll);
        window.removeEventListener("resize", surScroll);
      });
    }

    return () => nettoyages.forEach((f) => f());
  }, []);

  return null;
}
