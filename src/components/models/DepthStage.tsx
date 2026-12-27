"use client";

import { useEffect, useRef } from "react";
import { depthFor, photoAt } from "@/lib/catalog/photos";
import { createDepthView, depthAllowed, focusPoint, loadImage, touchDevice, type DepthSource } from "./depth-gl";

export interface StageShot {
  src: string;
  focus?: string;
}

async function source(shot: StageShot, width: number): Promise<DepthSource | null> {
  const depthSrc = depthFor(shot.src);
  const [img, depth] = await Promise.all([loadImage(photoAt(shot.src, width)), depthSrc ? loadImage(depthSrc) : Promise.resolve(null)]);
  return img ? { img, depth, focus: focusPoint(shot.focus) } : null;
}

/**
 * Toile de la mise en scène, posée par-dessus les photos ordinaires (qui restent dans la page : c'est le repli
 * quand WebGL manque, que l'appareil est modeste ou que l'utilisateur réduit les animations).
 * - une seule photo : la caméra suit le curseur, respire au repos et avance quand on défile (`progress` de l'élément [data-sc] parent) ;
 * - plusieurs photos : parcours en chapitres, la progression du défilement passe de l'une à l'autre.
 * Le chargement démarre après le contenu principal, quand la scène approche de l'écran.
 */
export function DepthStage({ shots, className = "", strength }: { shots: StageShot[]; className?: string; strength?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = shots.map((s) => s.src).join("|");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !depthAllowed() || !shots.length) return;
    // Dans un aperçu réduit (éditeur), la page n'occupe pas l'écran : pas de scène.
    const root = canvas.closest<HTMLElement>(".st-root");
    let stopped = false;
    let raf = 0;
    let view: ReturnType<typeof createDepthView> = null;
    let visible = false;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let tx = 0;
    let ty = 0;
    let lx = 0;
    let ly = 0;
    let moved = -1e9;
    const move = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      moved = performance.now();
    };
    const pin = canvas.closest<HTMLElement>("[data-sc]");
    const loaded: (DepthSource | null)[] = shots.map(() => null);
    const slots: [number, number] = [-1, -1];

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!view || !visible || !view.resize()) return;
      const p = Math.min(1, Math.max(0, Number(pin?.style.getPropertyValue("--p") || 0)));
      const t = now / 1000;
      const idle = Math.min(1, Math.max(0, (now - moved - 1200) / 1500));
      const ax = Math.sin(t * 0.42) * 0.8;
      const ay = Math.cos(t * 0.31) * 0.5;
      lx += ((fine ? tx * (1 - idle) : 0) + ax * (fine ? idle : 1) - lx) * 0.06;
      ly += ((fine ? ty * (1 - idle) : 0) + ay * (fine ? idle : 1) - ly) * 0.06;
      if (shots.length === 1) {
        view.draw({ look: [lx, ly], near: [p, 0], blend: 0, strength });
        return;
      }
      // Parcours : chaque chapitre occupe une part égale du défilement ; fondu sur le dernier quart.
      const x = p * shots.length;
      const i = Math.min(shots.length - 1, Math.floor(x));
      const q = x - i;
      const j = Math.min(shots.length - 1, i + 1);
      const want: [number, number] = i % 2 === 0 ? [i, j] : [j, i];
      for (const s of [0, 1] as const) {
        if (slots[s] !== want[s] && loaded[want[s]]) {
          view.set(s, loaded[want[s]]!);
          slots[s] = want[s];
        }
      }
      const fade = i === j ? 0 : Math.min(1, Math.max(0, (q - 0.72) / 0.28));
      const toB = i % 2 === 0 ? fade : 1 - fade;
      const nearI = q * 0.9;
      const nearJ = Math.max(0, fade * 0.15);
      view.draw({ look: [lx, ly], near: i % 2 === 0 ? [nearI, nearJ] : [nearJ, nearI], blend: slots[0] < 0 || slots[1] < 0 ? (slots[0] < 0 ? 1 : 0) : toB, strength });
    };

    const start = async () => {
      if (stopped || view) return;
      if (root?.getAttribute("data-scroll") === "lite") return;
      // Photos de la scène : à la taille de la toile, sans dépasser 1280 px sur un appareil tactile.
      const width = Math.min(touchDevice() ? 1280 : 2560, Math.max(960, Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1))));
      const first = await source(shots[0], width);
      if (stopped || !first) return;
      view = createDepthView(canvas);
      if (!view) return;
      loaded[0] = first;
      view.set(0, first);
      slots[0] = 0;
      if (shots.length === 1) view.set(1, first);
      if (fine) window.addEventListener("pointermove", move, { passive: true });
      view.resize();
      canvas.setAttribute("data-ready", "");
      raf = requestAnimationFrame(frame);
      // Les chapitres suivants arrivent ensuite, un par un.
      for (let k = 1; k < shots.length && !stopped; k++) loaded[k] = await source(shots[k], width);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) {
          // Après le contenu principal : au repos du navigateur.
          const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
          if (idle) idle(() => void start(), { timeout: 1500 });
          else setTimeout(() => void start(), 300);
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(canvas);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      view?.destroy();
      canvas.removeAttribute("data-ready");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, strength]);

  return <canvas key={key} ref={ref} className={`md-depth ${className}`} aria-hidden />;
}
