"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useGsap, FULL, REDUCED, prefersReducedMotion } from "@/lib/gsap";
import { scrollState, scrollToTarget } from "@/lib/scroll";

/**
 * Cœur du motion design :
 *  - défilement fluide Lenis synchronisé avec le ticker GSAP / ScrollTrigger ;
 *  - interception des ancres (#section) et des liens internes (rideau nude) ;
 *  - animations déclaratives pilotées par attributs data-* :
 *      data-split="lines"   → titres révélés ligne par ligne (SplitText + masque)
 *      data-reveal          → fondu + montée
 *      data-reveal="clip"   → image révélée par masque (clip-path) + dézoom
 *      data-line            → filet 1px qui se trace
 *      data-parallax="0.15" → parallaxe verticale au scroll
 *  - prefers-reduced-motion : simples fondus, pas de Lenis ni de parallaxe.
 */
/**
 * Joue une fois, sans jamais revenir en arrière. Préféré à `once: true` :
 * un déclencheur `once` déjà dépassé se supprime pendant sa propre création
 * (page rechargée au milieu), ce qui casse la boucle interne de ScrollTrigger.
 */
const PLAY_ONCE = "play none none none";

export default function MotionProvider() {
  const pathname = usePathname();
  const first = useRef(true);
  const navigating = useRef(false);
  const g = useGsap();

  /* ── Lenis ── */
  useEffect(() => {
    if (!g || prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = g;
    let alive = true;
    let cleanup = () => {};
    // Lenis est chargé à la demande, avec GSAP
    import("lenis").then(({ default: Lenis }) => {
      if (!alive) return;
      const lenis = new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.95, anchors: false });
      scrollState.lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        scrollState.lenis = null;
      };
    });
    return () => {
      alive = false;
      cleanup();
    };
  }, [g]);

  /* ── Liens : ancres + rideau entre les pages ── */
  useEffect(() => {
    const curtain = document.getElementById("page-curtain");
    const gsap = g?.gsap;
    if (curtain && gsap) gsap.set(curtain, { yPercent: 100, y: 0 });
    // Fin de l'ouverture CSS du rideau (arrivée depuis une autre page)
    const html = document.documentElement;
    const endIn = () => html.classList.remove("curtain-in");
    if (html.classList.contains("curtain-in")) curtain?.addEventListener("animationend", endIn, { once: true });

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;

      const samePage = url.pathname === location.pathname;
      if (samePage && url.hash) {
        e.preventDefault();
        scrollToTarget(url.hash);
        history.replaceState(null, "", url.hash);
        return;
      }
      if (samePage) return;

      e.preventDefault();
      if (navigating.current) return;
      navigating.current = true;
      // Chargement complet de la page (et non navigation client) : les
      // épinglages GSAP de l'accueil déplacent des nœuds du DOM, ce qui fait
      // planter React au démontage (« removeChild »). Le rideau reste fermé
      // pendant le chargement, puis s'ouvre en CSS sur la nouvelle page.
      const go = () => {
        try {
          sessionStorage.setItem("an-curtain", "1");
        } catch {}
        window.location.assign(url.pathname + url.search + url.hash);
      };
      if (!curtain || !gsap || prefersReducedMotion()) {
        go();
        return;
      }
      scrollState.lenis?.stop();
      gsap.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.75, ease: "expo.inOut", onComplete: go });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [g]);

  /* ── Changement de page : ouverture du rideau ── */
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (location.hash) requestAnimationFrame(() => scrollToTarget(location.hash, true));
      return;
    }
    const curtain = document.getElementById("page-curtain");
    scrollState.lenis?.start();
    if (location.hash) {
      requestAnimationFrame(() => scrollToTarget(location.hash, true));
    } else {
      scrollState.lenis?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    }
    navigating.current = false;
    if (curtain && g && !prefersReducedMotion()) {
      const { gsap } = g;
      gsap.to(curtain, {
        yPercent: -100,
        duration: 0.9,
        ease: "expo.inOut",
        delay: 0.1,
        onComplete: () => void gsap.set(curtain, { yPercent: 100 }),
      });
    }
    g?.ScrollTrigger.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  /* ── Arrivée avec une ancre (/#galerie depuis une autre page) : les
        épinglages GSAP allongent la page après le premier rendu, on vise
        donc à nouveau la section une fois les ScrollTrigger recalculés.
        Abandonné dès que la visiteuse fait défiler elle-même. ── */
  useEffect(() => {
    if (!g || !location.hash) return;
    const { ScrollTrigger } = g;
    const hash = location.hash;
    let t = 0;
    const aim = () => {
      clearTimeout(t);
      t = window.setTimeout(() => scrollToTarget(hash, true), 150);
    };
    const stop = () => {
      clearTimeout(t);
      clearTimeout(end);
      ScrollTrigger.removeEventListener("refresh", aim);
      ["wheel", "touchstart", "keydown"].forEach((e) => window.removeEventListener(e, stop));
    };
    const end = window.setTimeout(stop, 2500);
    ScrollTrigger.addEventListener("refresh", aim);
    ["wheel", "touchstart", "keydown"].forEach((e) => window.addEventListener(e, stop, { passive: true }));
    aim();
    return stop;
  }, [g]);

  /* ── Animations déclaratives ── */
  useEffect(() => {
    if (!g) return;
    const { gsap, ScrollTrigger, SplitText } = g;
    const mm = gsap.matchMedia();
    let cancelled = false;

    const setup = () => {
      if (cancelled) return;
      mm.add({ full: FULL, reduced: REDUCED }, (ctx) => {
        const { reduced } = ctx.conditions as { full: boolean; reduced: boolean };

        // Titres
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          if (reduced) {
            gsap.from(el, { autoAlpha: 0, duration: 0.9, ease: "power1.out", scrollTrigger: { trigger: el, start: "top 88%", toggleActions: PLAY_ONCE } });
            return;
          }
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "split-line",
            autoSplit: true,
            // aria-label n'est permis que sur les titres/éléments interactifs
            aria: el.matches("h1,h2,h3,h4,h5,h6") ? "auto" : "none",
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 115,
                rotate: 2.5,
                transformOrigin: "0 100%",
                duration: 1.5,
                stagger: 0.09,
                ease: "expo.out",
                scrollTrigger: { trigger: el, start: "top 86%", toggleActions: PLAY_ONCE },
              }),
          });
        });

        // Fondus
        gsap.utils.toArray<HTMLElement>("[data-reveal]:not([data-reveal='clip'])").forEach((el) => {
          const delay = Number(el.dataset.delay ?? 0);
          gsap.from(el, {
            autoAlpha: 0,
            y: reduced ? 0 : 36,
            duration: reduced ? 0.8 : 1.4,
            delay,
            ease: reduced ? "power1.out" : "expo.out",
            scrollTrigger: { trigger: el, start: "top 90%", toggleActions: PLAY_ONCE },
          });
        });

        // Images en masque
        gsap.utils.toArray<HTMLElement>("[data-reveal='clip']").forEach((el) => {
          const inner = el.querySelector("img");
          if (reduced) {
            gsap.from(el, { autoAlpha: 0, duration: 1, scrollTrigger: { trigger: el, start: "top 88%", toggleActions: PLAY_ONCE } });
            return;
          }
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", toggleActions: PLAY_ONCE } });
          tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" });
          if (inner) tl.fromTo(inner, { scale: 1.25 }, { scale: 1, duration: 2.2, ease: "expo.out" }, 0.1);
        });

        // Filets
        gsap.utils.toArray<HTMLElement>("[data-line]").forEach((el) => {
          gsap.fromTo(
            el,
            { scaleX: 0, transformOrigin: "0 50%" },
            { scaleX: 1, duration: reduced ? 0.01 : 1.6, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 92%", toggleActions: PLAY_ONCE } },
          );
        });

        // Parallaxe
        if (!reduced) {
          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
            const amount = Number(el.dataset.parallax ?? 0.15);
            gsap.fromTo(
              el,
              { yPercent: -amount * 50 },
              {
                yPercent: amount * 50,
                ease: "none",
                scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
              },
            );
          });
        }
      });
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    // Attendre les polices (découpage des lignes exact) puis un moment d'inactivité :
    // le premier affichage n'est pas ralenti par la préparation des animations.
    let idle = 0;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 120));
    document.fonts.ready.then(() => {
      if (!cancelled) idle = ric(setup, { timeout: 1200 }) as number;
    });

    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(idle);
      mm.revert();
    };
  }, [pathname, g]);

  return null;
}
