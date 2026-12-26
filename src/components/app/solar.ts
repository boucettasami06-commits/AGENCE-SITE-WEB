import type * as T from "three";

/**
 * Le système solaire autour de la planète de l'explorateur. La Terre (le globe) est à l'origine ;
 * le Soleil, la Lune et les sept autres planètes sont placés sur leurs orbites, dans le bon ordre,
 * et tournent lentement. Les distances et les tailles sont resserrées pour que tout soit visible
 * (à l'échelle réelle, on ne verrait que des points). Les surfaces sont de vraies images : cartes des planètes,
 * du Soleil, de la Lune et de la Voie lactée (Solar System Scope, d'après les données de la NASA, licence CC BY 4.0).
 */

type Three = typeof T;

/** Petite texture dessinée sur une toile (halo du Soleil). */
function paint(THREE: Three, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, w = 256, h = 256) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d");
  if (c) draw(c, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
  /** Photo de la surface, dans public/space. */
  file: string;
}

const BODIES: Body[] = [
  { name: "Mercure", size: 40, orbit: 0.42, year: 0.24, start: 0.62, tilt: 0.01, spin: 0.2, file: "mercury" },
  { name: "Vénus", size: 85, orbit: 0.7, year: 0.62, start: 0.1, tilt: 0.05, spin: -0.1, file: "venus" },
  { name: "Mars", size: 70, orbit: 1.42, year: 1.88, start: 0.87, tilt: 0.44, spin: 0.9, file: "mars" },
  { name: "Jupiter", size: 270, orbit: 2.0, year: 11.9, start: 0.93, tilt: 0.05, spin: 2.2, file: "jupiter" },
  { name: "Saturne", size: 220, orbit: 2.7, year: 29.5, start: 0.17, tilt: 0.47, spin: 2.0, file: "saturn" },
  { name: "Uranus", size: 135, orbit: 3.3, year: 84, start: 0.04, tilt: 1.7, spin: -1.3, file: "uranus" },
  { name: "Neptune", size: 130, orbit: 3.85, year: 165, start: 0.88, tilt: 0.49, spin: 1.4, file: "neptune" },
];

/** Distance Terre–Soleil dans la scène (le globe a un rayon de 100). */
const AU = 1050;
/** Une année terrestre dure 240 secondes : les planètes proches bougent à vue d'œil, les lointaines presque pas. */
const YEAR = 240;

export function addSolarSystem(THREE: Three, scene: T.Scene): { tick: (seconds: number) => void; dispose: () => void; sun: T.Vector3 } {
  const root = new THREE.Group();
  // Le plan des orbites est légèrement incliné par rapport à l'équateur du globe, comme l'écliptique.
  root.rotation.set(0.41, 0, 0.08);
  const owned: { dispose: () => void }[] = [];
  const keep = <X extends { dispose: () => void }>(x: X) => (owned.push(x), x);

  // La Terre est sur son orbite : le Soleil se trouve à une unité astronomique, et tout le système tourne autour de lui.
  const earthAngle = 0.35 * Math.PI * 2;
  const sunPos = new THREE.Vector3(-Math.cos(earthAngle) * AU, 0, -Math.sin(earthAngle) * AU);

  const loader = new THREE.TextureLoader();
  /** Photo d'une surface ; `ready` est appelé quand elle est chargée (l'astre n'apparaît qu'à ce moment). */
  const photo = (file: string, ready?: () => void) => {
    const tex = keep(loader.load(`/space/${file}`, ready));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };
  const show = (mesh: T.Object3D) => {
    mesh.visible = false;
    return () => {
      mesh.visible = true;
    };
  };

  // Ciel : la vraie Voie lactée, sur une sphère immense qui entoure toute la scène.
  /* Websolt C : le globe flotte dans la lumière du jour. Le ciel étoilé, le Soleil visible et les autres planètes
     ne sont pas ajoutés à la scène ; l'éclairage, la Lune et les nuages restent. */
  const JOUR = true;
  const sky = JOUR ? null : new THREE.Mesh(keep(new THREE.SphereGeometry(42000, 64, 40)), keep(new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false })));
  if (sky) {
    (sky.material as T.MeshBasicMaterial).map = photo("voie-lactee.jpg", show(sky));
    sky.rotation.set(1.05, 0.4, 0);
    root.add(sky);
  }

  // Soleil : sa surface réelle, et un halo.
  const sun = new THREE.Mesh(keep(new THREE.SphereGeometry(330, 64, 40)), keep(new THREE.MeshBasicMaterial({ color: "#fff4dc" })));
  if (JOUR) sun.visible = false;
  else (sun.material as T.MeshBasicMaterial).map = photo("sun.jpg", show(sun));
  sun.position.copy(sunPos);
  root.add(sun);
  const halo = new THREE.Sprite(
    keep(new THREE.SpriteMaterial({ map: keep(paint(THREE, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, "rgba(255,246,214,1)");
      g.addColorStop(0.16, "rgba(255,222,150,0.8)");
      g.addColorStop(0.4, "rgba(255,170,80,0.22)");
      g.addColorStop(1, "rgba(255,140,40,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    })), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })),
  );
  halo.scale.setScalar(1900);
  halo.position.copy(sunPos);
  if (!JOUR) root.add(halo);
  // La lumière vient du Soleil : chaque planète a son côté jour et son côté nuit.
  const sunlight = new THREE.PointLight("#fff6e6", 2.4, 0, 0);
  sunlight.position.copy(sunPos);
  root.add(sunlight);

  const planets = (JOUR ? [] : BODIES).map((b) => {
    const pivot = new THREE.Group();
    const mat = keep(new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }));
    const mesh = new THREE.Mesh(keep(new THREE.SphereGeometry(b.size, 96, 64)), mat);
    mat.map = photo(`${b.file}.jpg`, show(pivot));
    mesh.rotation.z = b.tilt;
    pivot.add(mesh);
    if (b.name === "Saturne") {
      // Anneaux : la vraie coupe des anneaux de Saturne, enroulée en couronne et inclinée comme la planète.
      const inner = b.size * 1.24;
      const outer = b.size * 2.27;
      const geo = keep(new THREE.RingGeometry(inner, outer, 160, 1));
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - inner) / (outer - inner), 0.5);
      const ring = new THREE.Mesh(geo, keep(new THREE.MeshStandardMaterial({ map: photo("anneaux.png"), side: THREE.DoubleSide, transparent: true, depthWrite: false, roughness: 1 })));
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
  const moonMat = keep(new THREE.MeshStandardMaterial({ roughness: 1 }));
  const moon = new THREE.Mesh(keep(new THREE.SphereGeometry(27, 64, 40)), moonMat);
  moonMat.map = photo("moon.jpg", show(moon));
  root.add(moon);

  // Les nuages de la Terre : une fine couche au-dessus du globe, qui dérive lentement.
  const clouds = new THREE.Mesh(keep(new THREE.SphereGeometry(100.9, 96, 64)), keep(new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, depthWrite: false, roughness: 1, opacity: 0.9 })));
  (clouds.material as T.MeshStandardMaterial).alphaMap = keep(loader.load("/space/nuages.jpg", show(clouds)));
  scene.add(clouds);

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
    clouds.rotation.y = seconds * 0.004;
  };
  place(0);

  root.updateMatrixWorld(true);
  return {
    sun: sun.getWorldPosition(new THREE.Vector3()),
    tick: place,
    dispose: () => {
      scene.remove(root);
      scene.remove(clouds);
      owned.forEach((x) => x.dispose());
    },
  };
}
