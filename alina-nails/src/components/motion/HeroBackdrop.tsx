"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * Fond du hero : dégradé CSS animé immédiatement, puis shader WebGL
 * « vernis liquide » chargé en différé (après le chargement de la page,
 * quand le navigateur est inactif). Parallaxe souris sur les calques [data-depth].
 */
export default function HeroBackdrop({ backdrop }: { backdrop?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    // Mobile / tactile : pas de WebGL (batterie et fluidité) — dégradé animé + photo floutée
    if (conn?.saveData || coarse) return;

    let stop: (() => void) | null = null;
    let cancelled = false;
    let idleId = 0;

    const boot = async () => {
      const { startLiquid } = await import("./liquidShader");
      if (cancelled || !canvas.current) return;
      try {
        stop = startLiquid(canvas.current, { still: reduced, lite: coarse });
        if (stop) requestAnimationFrame(() => setReady(true));
      } catch {
        /* WebGL indisponible : on garde le dégradé CSS */
      }
    };

    const schedule = () => {
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
      // Laisse passer le preloader et le premier rendu avant d'allumer le GPU
      window.setTimeout(() => {
        idleId = ric(() => void boot(), { timeout: 2500 }) as number;
      }, 1600);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(idleId);
      window.removeEventListener("load", schedule);
      stop?.();
    };
  }, []);

  // Parallaxe souris (desktop)
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    const hero = document.getElementById("hero");
    if (!hero) return;
    const layers = Array.from(hero.querySelectorAll<HTMLElement>("[data-depth]"));
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      for (const l of layers) {
        const d = Number(l.dataset.depth);
        l.style.translate = `${(x * d).toFixed(2)}px ${(y * d).toFixed(2)}px`;
      }
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    hero.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="hero-fallback absolute inset-0" />
      {/* Photo du salon, floutée : profondeur et lumière réelles, sans exiger la 4K */}
      {backdrop && (
        <div data-depth="5" className="absolute -inset-[8%] opacity-30 md:opacity-35 md:mix-blend-multiply">
          <Image
            src={backdrop}
            alt=""
            fill
            quality={70}
            // Vignette minuscule étirée : déjà floue, le filtre CSS peut rester léger
            sizes="96px"
            className="photo-grade scale-125 object-cover blur-2xl saturate-50"
          />
        </div>
      )}
      <canvas
        ref={canvas}
        className={`absolute inset-0 h-full w-full mix-blend-soft-light transition-opacity duration-[2000ms] ease-out ${ready ? "opacity-90" : "opacity-0"}`}
      />
      {/* voile pour la lisibilité du texte */}
      <div className="absolute inset-0 bg-linear-to-r from-porcelain/70 via-porcelain/25 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-b from-porcelain/40 via-transparent to-porcelain/85" />
    </div>
  );
}
