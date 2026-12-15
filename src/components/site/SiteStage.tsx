"use client";

import Lenis from "lenis";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scène d'un site publié : la couche « sur mesure » appliquée à chaque site généré.
 * Ouverture, défilement fluide, curseur, boutons magnétiques, profondeur des images,
 * halo de lumière et particules. Tout s'adapte à l'appareil : rien de tout cela au doigt
 * ni quand le visiteur a demandé moins d'animations, et le site reste entièrement lisible sans.
 */
export function SiteStage({ name, kicker, accent, motion = 0, seed = 0, activity = "", template = "", children }: { name: string; kicker: string; accent: string; motion?: number; seed?: number; activity?: string; template?: string; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HTMLCanvasElement>(null);

  // Scène 3D : seulement si l'appareil peut la tenir, chargée après le premier affichage.
  useEffect(() => {
    const cv = scene.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator.hardwareConcurrency ?? 8) <= 4) return;
    let off: (() => void) | undefined;
    let gone = false;
    const start = () =>
      import("./scene3d")
        .then((m) => m.mountScene(cv, { accent, seed: seed || 1, activity, template }))
        .then((stop) => {
          if (gone) stop();
          else off = stop;
        })
        .catch(() => undefined);
    // Après l'ouverture : la 3D ne retarde pas l'apparition du site.
    const timer = window.setTimeout(start, 1800);
    return () => {
      gone = true;
      window.clearTimeout(timer);
      off?.();
    };
  }, [accent, seed, activity, template]);

  useEffect(() => {
    const root = stage.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const off: (() => void)[] = [];
    let raf = 0;

    // Défilement fluide (ordinateur uniquement : au doigt, le défilement natif est déjà le bon).
    const lenis = fine ? new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 }) : null;
    if (lenis) {
      const onClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
        const id = a?.getAttribute("href")?.slice(1);
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -24, duration: 1.3 });
      };
      root.addEventListener("click", onClick);
      off.push(() => root.removeEventListener("click", onClick), () => lenis.destroy());
    }

    // Curseur, halo, boutons magnétiques et profondeur des images.
    let mx = -100, my = -100, rx = -100, ry = -100;
    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;
    if (fine) {
      root.setAttribute("data-cursor", "");
      const release = () => {
        if (magnet) magnet.style.transform = "";
        magnet = null;
      };
      const flat = () => {
        if (tilt) tilt.style.transform = "";
        tilt = null;
      };
      const move = (e: PointerEvent) => {
        mx = e.clientX;
        my = e.clientY;
        const t = e.target as HTMLElement;
        const m = t.closest<HTMLElement>(".st-shine, [data-magnet]");
        if (m !== magnet) release();
        if (m) {
          magnet = m;
          const r = m.getBoundingClientRect();
          m.style.transform = `translate3d(${((mx - r.left - r.width / 2) * 0.28).toFixed(1)}px, ${((my - r.top - r.height / 2) * 0.34).toFixed(1)}px, 0)`;
        }
        const z = t.closest<HTMLElement>(".st-zoom, [data-tilt]");
        if (z !== tilt) flat();
        if (z) {
          tilt = z;
          const r = z.getBoundingClientRect();
          const x = (mx - r.left) / r.width - 0.5;
          const y = (my - r.top) / r.height - 0.5;
          z.style.transform = `perspective(1100px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) scale(1.015)`;
        }
        ring.current?.toggleAttribute("data-on", Boolean(t.closest("a, button")));
      };
      const leave = () => {
        release();
        flat();
        mx = my = -100;
      };
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      off.push(() => window.removeEventListener("pointermove", move), () => document.documentElement.removeEventListener("pointerleave", leave), release, flat, () => root.removeAttribute("data-cursor"));
    }

    // Particules de lumière sur l'ouverture, allégées selon l'appareil et arrêtées hors écran.
    const cv = canvas.current;
    const ctx = cv?.getContext("2d") ?? null;
    const weak = (navigator.hardwareConcurrency ?? 8) <= 4;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0;
    const n = weak ? 0 : window.innerWidth < 768 ? 16 : 38;
    const parts = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.4, v: 0.012 + Math.random() * 0.03, a: 0.15 + Math.random() * 0.5, ph: Math.random() * 6.28 }));
    const size = () => {
      if (!cv) return;
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
    };
    size();
    window.addEventListener("resize", size);
    off.push(() => window.removeEventListener("resize", size));

    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      lenis?.raf(now);
      if (fine) {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        if (dot.current) dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
        if (ring.current) ring.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        if (light.current) light.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      }
      if (ctx && n && window.scrollY < h) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = accent;
        for (const p of parts) {
          p.y -= p.v * dt;
          p.ph += dt * 0.6;
          if (p.y < -0.05) {
            p.y = 1.05;
            p.x = Math.random();
          }
          ctx.globalAlpha = p.a * (0.55 + 0.45 * Math.sin(p.ph));
          ctx.beginPath();
          ctx.arc((p.x + Math.sin(p.ph) * 0.012) * w, p.y * h, p.r, 0, 6.283);
          ctx.fill();
        }
      }
    };
    raf = requestAnimationFrame(frame);
    const vis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", vis);
    off.push(() => document.removeEventListener("visibilitychange", vis), () => cancelAnimationFrame(raf));
    return () => off.forEach((f) => f());
  }, [accent]);

  return (
    <div ref={stage} className="st-stage" data-mv={motion} style={{ "--stage-accent": accent } as React.CSSProperties}>
      {/* Ouverture : le nom du commerce, puis le rideau se lève. */}
      <div className="st-intro" aria-hidden>
        <p className="st-intro-kicker">{kicker}</p>
        <p className="st-intro-name">
          {name.split(" ").map((word, i) => (
            <span key={i} className="st-intro-word"><span style={{ animationDelay: `${120 + i * 90}ms` }}>{word}</span></span>
          ))}
        </p>
        <span className="st-intro-line" />
      </div>
      <canvas ref={canvas} className="st-dust" aria-hidden />
      <canvas ref={scene} className="st-3d" aria-hidden />
      {children}
      <div ref={light} className="st-light" aria-hidden />
      <div ref={ring} className="st-cursor-ring" aria-hidden />
      <div ref={dot} className="st-cursor-dot" aria-hidden />
    </div>
  );
}
