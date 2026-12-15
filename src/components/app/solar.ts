import type * as T from "three";

/**
 * Le système solaire autour de la planète de l'explorateur. La Terre (le globe) est à l'origine ;
 * le Soleil, la Lune et les sept autres planètes sont placés sur leurs orbites, dans le bon ordre,
 * et tournent lentement. Les distances et les tailles sont resserrées pour que tout soit visible
 * (à l'échelle réelle, on ne verrait que des points). Les surfaces sont dessinées ici, sans fichier d'image.
 */

type Three = typeof T;

/** Générateur reproductible : le même ciel à chaque visite. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Texture dessinée sur une toile (512 × 256, projection équirectangulaire). */
function paint(THREE: Three, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 256) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d");
  if (c) draw(c, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Bandes horizontales irrégulières (géantes gazeuses, Vénus). */
function bands(colors: string[], seed: number, turbulence = 6) {
  return (c: CanvasRenderingContext2D, w: number, h: number) => {
    const r = rng(seed);
    let y = 0;
    while (y < h) {
      const t = 4 + r() * 22;
      c.fillStyle = colors[Math.floor(r() * colors.length)];
      c.fillRect(0, y, w, t + 1);
      y += t;
    }
    // Remous : de fins filets ondulés qui cassent la régularité des bandes.
    c.globalAlpha = 0.18;
    for (let i = 0; i < 260; i++) {
      c.strokeStyle = colors[Math.floor(r() * colors.length)];
      c.lineWidth = 1 + r() * 2;
      const y0 = r() * h;
      const ph = r() * 6;
      c.beginPath();
      for (let x = 0; x <= w; x += 8) c.lineTo(x, y0 + Math.sin(x / (18 + r() * 4) + ph) * turbulence * r());
      c.stroke();
    }
    c.globalAlpha = 1;
  };
}

/** Sol rocheux : teinte de base, grandes taches, cratères. */
function rock(base: string, dark: string, light: string, seed: number, craters = 140) {
  return (c: CanvasRenderingContext2D, w: number, h: number) => {
    const r = rng(seed);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      c.globalAlpha = 0.1 + r() * 0.22;
      c.fillStyle = r() < 0.5 ? dark : light;
      c.beginPath();
      c.ellipse(r() * w, r() * h, 10 + r() * 60, 6 + r() * 30, r() * 3, 0, 6.283);
      c.fill();
    }
    for (let i = 0; i < craters; i++) {
      const x = r() * w;
      const y = r() * h;
      const s = 1 + r() * r() * 9;
      c.globalAlpha = 0.35;
      c.fillStyle = dark;
      c.beginPath();
      c.arc(x, y, s, 0, 6.283);
      c.fill();
      c.globalAlpha = 0.3;
      c.strokeStyle = light;
      c.lineWidth = 1;
      c.beginPath();
      c.arc(x - s * 0.15, y - s * 0.15, s, 3.6, 5.8);
      c.stroke();
    }
    c.globalAlpha = 1;
  };
}

interface Body {
  name: string;
  /** Rayon affiché (la Terre vaut 100). */
  size: number;
  /** Rayon de l'orbite autour du Soleil (la Terre vaut 1). */
  orbit: number;
  /** Durée d'une révolution, en années terrestres. */
  year: number;
  /** Position de départ sur l'orbite, en tours. */
  start: number;
  tilt: number;
  spin: number;
  texture: (c: CanvasRenderingContext2D, w: number, h: number) => void;
}

const BODIES: Body[] = [
  { name: "Mercure", size: 40, orbit: 0.42, year: 0.24, start: 0.62, tilt: 0.01, spin: 0.2, texture: rock("#8d8782", "#57524e", "#b9b2aa", 11) },
  { name: "Vénus", size: 85, orbit: 0.7, year: 0.62, start: 0.1, tilt: 0.05, spin: -0.1, texture: bands(["#e8d5a6", "#dcc188", "#f1e3c0", "#cfae75"], 22, 10) },
  { name: "Mars", size: 70, orbit: 1.42, year: 1.88, start: 0.87, tilt: 0.44, spin: 0.9, texture: rock("#b5532f", "#6f2c18", "#d98a5c", 33, 90) },
  { name: "Jupiter", size: 270, orbit: 2.0, year: 11.9, start: 0.93, tilt: 0.05, spin: 2.2, texture: bands(["#d9b38c", "#c08a5e", "#eadbc4", "#a9744e", "#e6c9a4", "#8f5d3f"], 44, 8) },
  { name: "Saturne", size: 220, orbit: 2.7, year: 29.5, start: 0.17, tilt: 0.47, spin: 2.0, texture: bands(["#e3cf9f", "#d2b986", "#efe2bd", "#c2a56f"], 55, 4) },
  { name: "Uranus", size: 135, orbit: 3.3, year: 84, start: 0.04, tilt: 1.7, spin: -1.3, texture: bands(["#a8e0e3", "#93d3d8", "#b9eaec"], 66, 2) },
  { name: "Neptune", size: 130, orbit: 3.85, year: 165, start: 0.88, tilt: 0.49, spin: 1.4, texture: bands(["#3457c9", "#2946ad", "#4a6fe0", "#223b96"], 77, 5) },
];

/** Distance Terre–Soleil dans la scène (le globe a un rayon de 100). */
const AU = 1050;
/** Une année terrestre dure 240 secondes : les planètes proches bougent à vue d'œil, les lointaines presque pas. */
const YEAR = 240;

export function addSolarSystem(THREE: Three, scene: T.Scene): { tick: (seconds: number) => void; dispose: () => void } {
  const root = new THREE.Group();
  // Le plan des orbites est légèrement incliné par rapport à l'équateur du globe, comme l'écliptique.
  root.rotation.set(0.41, 0, 0.08);
  const owned: { dispose: () => void }[] = [];
  const keep = <X extends { dispose: () => void }>(x: X) => (owned.push(x), x);

  // La Terre est sur son orbite : le Soleil se trouve à une unité astronomique, et tout le système tourne autour de lui.
  const earthAngle = 0.35 * Math.PI * 2;
  const sunPos = new THREE.Vector3(-Math.cos(earthAngle) * AU, 0, -Math.sin(earthAngle) * AU);

  // Soleil : sphère lumineuse et halo.
  const sun = new THREE.Mesh(
    keep(new THREE.SphereGeometry(330, 48, 32)),
    keep(new THREE.MeshBasicMaterial({ map: keep(paint(THREE, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#ffd97a");
      g.addColorStop(0.5, "#fff3c4");
      g.addColorStop(1, "#ffb648");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      const r = rng(5);
      for (let i = 0; i < 500; i++) {
        c.globalAlpha = 0.08 + r() * 0.14;
        c.fillStyle = r() < 0.5 ? "#ff9a2e" : "#fffbe6";
        c.beginPath();
        c.arc(r() * w, r() * h, 2 + r() * 10, 0, 6.283);
        c.fill();
      }
    })) })),
  );
  sun.position.copy(sunPos);
  root.add(sun);
  const halo = new THREE.Sprite(
    keep(new THREE.SpriteMaterial({ map: keep(paint(THREE, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, "rgba(255,244,200,1)");
      g.addColorStop(0.18, "rgba(255,214,120,0.85)");
      g.addColorStop(0.45, "rgba(255,160,60,0.28)");
      g.addColorStop(1, "rgba(255,140,40,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }, 256, 256)), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })),
  );
  halo.scale.setScalar(2000);
  halo.position.copy(sunPos);
  root.add(halo);
  // La lumière vient du Soleil : chaque planète a son côté jour et son côté nuit.
  const sunlight = new THREE.PointLight("#fff2d6", 1.5, 0, 0);
  sunlight.position.copy(sunPos);
  root.add(sunlight);

  // Orbites : de fins cercles autour du Soleil (celle de la Terre passe par le globe).
  const orbitMat = keep(new THREE.LineBasicMaterial({ color: "#9fc0ff", transparent: true, opacity: 0.22 }));
  const orbitLine = (radius: number) => {
    const pts = Array.from({ length: 257 }, (_, i) => new THREE.Vector3(Math.cos((i / 256) * 6.2832) * radius, 0, Math.sin((i / 256) * 6.2832) * radius));
    const line = new THREE.Line(keep(new THREE.BufferGeometry().setFromPoints(pts)), orbitMat);
    line.position.copy(sunPos);
    root.add(line);
  };
  orbitLine(AU);

  const planets = BODIES.map((b) => {
    orbitLine(b.orbit * AU);
    const pivot = new THREE.Group();
    const mesh = new THREE.Mesh(keep(new THREE.SphereGeometry(b.size, 48, 32)), keep(new THREE.MeshStandardMaterial({ map: keep(paint(THREE, b.texture)), roughness: 1, metalness: 0 })));
    mesh.rotation.z = b.tilt;
    pivot.add(mesh);
    if (b.name === "Saturne" || b.name === "Uranus") {
      // Anneaux : une couronne plate, striée, inclinée comme la planète.
      const inner = b.size * (b.name === "Saturne" ? 1.25 : 1.5);
      const outer = b.size * (b.name === "Saturne" ? 2.3 : 1.85);
      const ringTex = keep(paint(THREE, (c, w, h) => {
        const r = rng(99);
        for (let x = 0; x < w; x++) {
          const a = b.name === "Saturne" ? 0.25 + r() * 0.65 : 0.1 + r() * 0.25;
          c.fillStyle = b.name === "Saturne" ? `rgba(${200 + Math.floor(r() * 40)},${180 + Math.floor(r() * 35)},${140 + Math.floor(r() * 30)},${x > w * 0.56 && x < w * 0.62 ? 0.04 : a})` : `rgba(190,235,240,${a})`;
          c.fillRect(x, 0, 1, h);
        }
      }, 256, 4));
      const geo = keep(new THREE.RingGeometry(inner, outer, 96, 1));
      // Les rayures suivent le rayon de la couronne.
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - inner) / (outer - inner), 0.5);
      const ring = new THREE.Mesh(geo, keep(new THREE.MeshBasicMaterial({ map: ringTex, side: THREE.DoubleSide, transparent: true, depthWrite: false })));
      ring.rotation.x = Math.PI / 2;
      const tilted = new THREE.Group();
      tilted.rotation.z = b.tilt;
      tilted.add(ring);
      pivot.add(tilted);
    }
    root.add(pivot);
    return { b, pivot, mesh };
  });

  // La Lune tourne autour de la Terre.
  const moon = new THREE.Mesh(keep(new THREE.SphereGeometry(27, 32, 24)), keep(new THREE.MeshStandardMaterial({ map: keep(paint(THREE, rock("#a8a6a3", "#6d6b69", "#d3d1ce", 7, 220))), roughness: 1 })));
  root.add(moon);

  // Étoiles : deux nuages de points, très loin, de tailles et de teintes légèrement différentes.
  const r = rng(2026);
  const starField = (count: number, size: number, opacity: number) => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = r() * 2 - 1;
      const th = r() * 6.2832;
      const d = 30000;
      const s = Math.sqrt(1 - u * u);
      pos.set([d * s * Math.cos(th), d * u, d * s * Math.sin(th)], i * 3);
      const warm = r();
      col.set(warm < 0.15 ? [1, 0.82, 0.7] : warm < 0.4 ? [0.75, 0.85, 1] : [1, 1, 1], i * 3);
    }
    const geo = keep(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const points = new THREE.Points(geo, keep(new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, transparent: true, opacity, depthWrite: false })));
    root.add(points);
  };
  starField(2600, 1.2, 0.8);
  starField(420, 2.2, 0.95);

  scene.add(root);

  const place = (seconds: number) => {
    for (const { b, pivot, mesh } of planets) {
      const a = (b.start + seconds / (YEAR * b.year)) * Math.PI * 2;
      pivot.position.set(sunPos.x + Math.cos(a) * b.orbit * AU, 0, sunPos.z + Math.sin(a) * b.orbit * AU);
      mesh.rotation.y = seconds * 0.05 * b.spin;
    }
    const m = seconds / 60 + 0.9;
    moon.position.set(Math.cos(m) * 330, Math.sin(m * 0.4) * 30, Math.sin(m) * 330);
    moon.rotation.y = -m;
    sun.rotation.y = seconds * 0.01;
  };
  place(0);

  return {
    tick: place,
    dispose: () => {
      scene.remove(root);
      owned.forEach((x) => x.dispose());
    },
  };
}
