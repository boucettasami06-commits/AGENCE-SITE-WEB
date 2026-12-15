"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import GlobeGL, { type GlobeMethods } from "react-globe.gl";
import type { SiteStatus } from "@/lib/types";

export interface GlobePoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  status: SiteStatus;
}

export interface GlobeTarget {
  lat: number;
  lng: number;
  scope: "ville" | "pays";
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Planète en 3D : tourne sur elle-même au repos, vole vers la zone cherchée, affiche un point par commerce. */
export default function Globe({
  target,
  points,
  activeId,
  onSelect,
  onHover,
}: {
  target: GlobeTarget | null;
  points: GlobePoint[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const globe = useRef<GlobeMethods | undefined>(undefined);
  const dots = useRef(new Map<string, HTMLElement>());
  const handlers = useRef({ onSelect, onHover });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  // Tant que la photo de la Terre n'est pas chargée, la sphère serait noire : on ne la montre qu'ensuite.
  const [textured, setTextured] = useState(false);
  useEffect(() => {
    const im = new Image();
    im.onload = im.onerror = () => setTextured(true);
    im.src = "/globe/earth-blue-marble.jpg";
  }, []);
  const [supported] = useState(webglAvailable);

  useEffect(() => {
    handlers.current = { onSelect, onHover };
  }, [onSelect, onHover]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Rotation au repos, vol vers la zone dès qu'il y a une recherche.
  useEffect(() => {
    const g = globe.current;
    if (!g || !ready) return;
    const controls = g.controls();
    controls.enableZoom = Boolean(target);
    controls.autoRotateSpeed = 0.55;
    if (target) {
      controls.autoRotate = false;
      g.pointOfView({ lat: target.lat, lng: target.lng, altitude: target.scope === "pays" ? 0.5 : 0.22 }, 2400);
    } else {
      controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      g.pointOfView({ lat: 28, lng: 8, altitude: 2.1 }, 1200);
    }
  }, [target, ready]);

  // Le système solaire autour de la planète : Soleil, Lune et les sept autres planètes, sur leurs orbites.
  useEffect(() => {
    const g = globe.current;
    if (!g || !ready) return;
    let stop = false;
    let raf = 0;
    let system: { tick: (s: number) => void; dispose: () => void } | undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Promise.all([import("three"), import("./solar")])
      .then(([THREE, { addSolarSystem }]) => {
        if (stop) return;
        system = addSolarSystem(THREE, g.scene() as unknown as import("three").Scene);
        // Le ciel est très loin : la caméra doit voir jusque-là.
        const camera = g.camera() as unknown as import("three").PerspectiveCamera;
        camera.far = 90000;
        camera.updateProjectionMatrix();
        const t0 = performance.now();
        const frame = (now: number) => {
          raf = requestAnimationFrame(frame);
          system?.tick((now - t0) / 1000);
        };
        if (!still) raf = requestAnimationFrame(frame);
      })
      .catch(() => undefined);
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      system?.dispose();
    };
  }, [ready]);

  useEffect(() => {
    dots.current.forEach((el, id) => el.classList.toggle("is-active", id === activeId));
  }, [activeId, points]);

  const rings = useMemo(() => (target ? [target] : []), [target]);

  if (!supported) {
    return (
      <div ref={box} className="grid h-full w-full place-items-center">
        <div className="aspect-square h-[70%] max-h-[520px] rounded-full bg-[radial-gradient(circle_at_32%_30%,#6fa8ff,#1d4ed8_45%,#0b1d5c_75%,#04050c)] shadow-[0_0_120px_10px_rgb(61_123_240/0.45)]" />
      </div>
    );
  }

  return (
    <div ref={box} className={`h-full w-full transition-opacity duration-700 ${textured ? "opacity-100" : "opacity-0"}`}>
      {size.w > 0 && size.h > 0 && (
        <GlobeGL
          ref={globe}
          width={size.w}
          height={size.h}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl="/globe/earth-blue-marble.jpg"
          bumpImageUrl="/globe/earth-topology.png"
          atmosphereColor="#7fb0ff"
          atmosphereAltitude={0.2}
          animateIn={false}
          onGlobeReady={() => setReady(true)}
          ringsData={rings}
          ringLat="lat"
          ringLng="lng"
          ringColor={() => (t: number) => `rgba(140,190,255,${1 - t})`}
          ringMaxRadius={target?.scope === "pays" ? 5 : 1.2}
          ringPropagationSpeed={target?.scope === "pays" ? 2 : 0.6}
          ringRepeatPeriod={1400}
          htmlElementsData={points}
          htmlLat="lat"
          htmlLng="lng"
          htmlAltitude={0.004}
          htmlElement={(d: object) => {
            const p = d as GlobePoint;
            const el = document.createElement("button");
            el.type = "button";
            el.className = `dv-dot is-${p.status}`;
            el.title = p.name;
            el.setAttribute("aria-label", p.name);
            el.style.pointerEvents = "auto";
            el.onclick = () => handlers.current.onSelect(p.id);
            el.onmouseenter = () => handlers.current.onHover(p.id);
            el.onmouseleave = () => handlers.current.onHover(null);
            dots.current.set(p.id, el);
            return el;
          }}
        />
      )}
    </div>
  );
}
