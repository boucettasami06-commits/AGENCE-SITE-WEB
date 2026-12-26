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
  searching = false,
  points,
  activeId,
  onSelect,
  onHover,
}: {
  target: GlobeTarget | null;
  /** Une recherche est en cours : la planète prend du recul, avant de repartir vers la nouvelle zone. */
  searching?: boolean;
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
    im.src = "/galactic/terre.jpg";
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
    if (searching) {
      // Nouvelle recherche : on dézoome d'abord, sur place, pour revoir la planète entière.
      controls.autoRotate = false;
      const here = g.pointOfView();
      if (here.altitude < 1.6) g.pointOfView({ lat: here.lat, lng: here.lng, altitude: 2.1 }, 900);
    } else if (target) {
      controls.autoRotate = false;
      g.pointOfView({ lat: target.lat, lng: target.lng, altitude: target.scope === "pays" ? 0.5 : 0.22 }, 2400);
    } else {
      controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      g.pointOfView({ lat: 28, lng: 8, altitude: 2.1 }, 1200);
    }
  }, [target, ready, searching]);

  // Éclairage de la variante Galactic : une lumière bleu-violet rasante et une pénombre indigo.
  // Le système solaire animé de la version d'origine n'est pas chargé ici (moins de textures, pas de boucle d'animation en plus).
  useEffect(() => {
    const g = globe.current;
    if (!g || !ready) return;
    let stop = false;
    import("three")
      .then((THREE) => {
        const lights = (g as unknown as { lights?: (l: import("three").Light[]) => void }).lights;
        if (stop || typeof lights !== "function") return;
        const key = new THREE.DirectionalLight("#dfe2ff", 3.2);
        key.position.set(-260, 240, 160);
        const rim = new THREE.DirectionalLight("#7657ff", 1.6);
        rim.position.set(260, -120, -60);
        lights.call(g, [new THREE.AmbientLight("#a5aaff", 1.5), key, rim]);
      })
      .catch(() => undefined);
    return () => {
      stop = true;
    };
  }, [ready]);

  useEffect(() => {
    dots.current.forEach((el, id) => el.classList.toggle("is-active", id === activeId));
  }, [activeId, points]);

  const rings = useMemo(() => (target ? [target] : []), [target]);

  if (!supported) {
    return (
      <div ref={box} className="grid h-full w-full place-items-center">
        <div className="aspect-square h-[70%] max-h-[520px] rounded-full bg-[radial-gradient(circle_at_32%_30%,#a9a4ff,#4a45b8_45%,#1c1d5c_75%,#080a16)] shadow-[0_0_120px_10px_rgb(118_87_255/0.35)]" />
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
          globeImageUrl="/galactic/terre.jpg"
          bumpImageUrl="/globe/earth-topology.png"
          showGraticules
          atmosphereColor="#8570ff"
          atmosphereAltitude={0.14}
          animateIn={false}
          onGlobeReady={() => setReady(true)}
          ringsData={rings}
          ringLat="lat"
          ringLng="lng"
          ringColor={() => (t: number) => `rgba(169,155,255,${1 - t})`}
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
