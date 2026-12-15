"use client";

import { useEffect, useRef } from "react";

/**
 * Attente de la recherche : une nuée de petites étoiles blanches en orbite autour de la planète.
 * Chaque point a sa taille, son éclat et sa vitesse ; ceux qui passent derrière la Terre disparaissent.
 */
export function StarSwirl() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Suite pseudo-aléatoire fixe : la nuée est la même à chaque fois.
    let seed = 4263;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const stars = Array.from({ length: 1500 }, () => {
      const band = rnd();
      return {
        r: 0.41 + 0.36 * Math.pow(band, 1.3) + (rnd() - 0.5) * 0.04, // rayon de l'orbite (fraction de la hauteur)
        a: rnd() * Math.PI * 2,
        lift: (rnd() - 0.5) * 0.05,
        size: 0.55 + Math.pow(rnd(), 3) * 1.7,
        light: 0.5 + rnd() * 0.5,
        blink: 0.6 + rnd() * 2.4,
        phase: rnd() * 6.283,
        warm: rnd(),
      };
    });
    const tilt = -0.3;
    const flat = 0.34;
    let raf = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const t = still ? 0 : (now - t0) / 1000;
      const cx = w / 2;
      const cy = h / 2;
      const unit = Math.min(h, w * 0.8);
      const earth = unit * 0.365; // rayon apparent de la planète au repos
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      for (const s of stars) {
        // Les orbites proches tournent plus vite, comme autour d'un astre.
        const a = s.a + (t * 0.55) / Math.pow(s.r, 1.5);
        const x0 = Math.cos(a) * s.r * unit;
        const depth = Math.sin(a); // > 0 : devant la planète
        const y0 = depth * s.r * unit * flat + s.lift * unit;
        const x = cx + x0 * ct - y0 * st;
        const y = cy + x0 * st + y0 * ct;
        if (depth < 0 && Math.hypot(x - cx, y - cy) < earth) continue;
        const glow = s.light * (0.55 + 0.45 * Math.sin(t * s.blink + s.phase)) * (depth < 0 ? 0.8 : 1);
        const size = s.size * (1 + depth * 0.25);
        ctx.fillStyle = s.warm > 0.85 ? `rgba(255,236,214,${glow})` : s.warm < 0.2 ? `rgba(206,224,255,${glow})` : `rgba(255,255,255,${glow})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, 6.283);
        ctx.fill();
        if (s.size > 1.25) {
          ctx.fillStyle = `rgba(200,220,255,${glow * 0.16})`;
          ctx.beginPath();
          ctx.arc(x, y, size * 3.2, 0, 6.283);
          ctx.fill();
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className="h-full w-full" aria-hidden />;
}
