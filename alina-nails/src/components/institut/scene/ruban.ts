/**
 * Scène WebGL « ruban de vernis » — géométrie procédurale, sans modèle externe.
 * Un ruban de gel laqué se déploie, réagit au pointeur (ordinateur) ou ondule seul (mobile),
 * et pivote au premier défilement pour révéler la tranche brillante du vernis.
 *
 * Chargé dynamiquement après le contenu essentiel (voir HeroStage.tsx).
 */
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type RubanOptions = {
  canvas: HTMLCanvasElement;
  nuances: readonly string[];
  /** Pointeur fin (souris) : réaction au curseur. Sinon : mouvement autonome. */
  pointeurFin: boolean;
  /** Rendu fixe (affiche directement la pose finale, sans intro) — utilisé pour générer l’affiche. */
  fixe?: boolean;
  onPremiereImage?: () => void;
};

export type RubanScene = {
  setScroll: (p: number) => void;
  setPointer: (x: number, y: number, actif: boolean) => void;
  setActive: (actif: boolean) => void;
  resize: () => void;
  dispose: () => void;
};

const SEGMENTS = 320;
const RADIAL = 40;

/** Trajectoire du ruban : une courbe souple comme un trait de pinceau qui s’enroule. */
function trajectoire() {
  return new CatmullRomCurve3(
    [
      new Vector3(-2.05, -0.95, 0.25),
      new Vector3(-1.3, -0.35, 0.8),
      new Vector3(-0.35, 0.4, 0.55),
      new Vector3(0.45, 0.65, -0.3),
      new Vector3(0.85, 0.05, -0.85),
      new Vector3(0.45, -0.65, -0.45),
      new Vector3(-0.15, -0.45, 0.35),
      new Vector3(0.15, 0.3, 0.95),
      new Vector3(0.95, 0.85, 0.55),
      new Vector3(1.75, 1.05, -0.1),
      new Vector3(2.2, 0.8, -0.6),
    ],
    false,
    "centripetal",
  );
}

function degrade(nuances: readonly string[], t: number, out: Color) {
  const n = nuances.length - 1;
  const x = Math.min(0.9999, Math.max(0, t)) * n;
  const i = Math.floor(x);
  const a = new Color(nuances[i]);
  const b = new Color(nuances[Math.min(n, i + 1)]);
  return out.copy(a).lerp(b, x - i);
}

/** Section elliptique aplatie, effilée aux extrémités, avec une torsion progressive. */
function geometrieRuban(nuances: readonly string[]) {
  const courbe = trajectoire();
  const frames = courbe.computeFrenetFrames(SEGMENTS, false);
  const nbVert = (SEGMENTS + 1) * (RADIAL + 1);
  const pos = new Float32Array(nbVert * 3);
  const nor = new Float32Array(nbVert * 3);
  const col = new Float32Array(nbVert * 3);
  const uv = new Float32Array(nbVert * 2);
  const p = new Vector3();
  const n = new Vector3();
  const c = new Color();
  const tmpN = new Vector3();
  const tmpB = new Vector3();
  let k = 0;
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    courbe.getPointAt(t, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const torsion = t * Math.PI * 2.1 + Math.sin(t * Math.PI * 2) * 0.4;
    const ct = Math.cos(torsion);
    const st = Math.sin(torsion);
    // repère tourné
    tmpN.copy(N).multiplyScalar(ct).addScaledVector(B, st);
    tmpB.copy(B).multiplyScalar(ct).addScaledVector(N, -st);
    // effilement doux aux extrémités (goutte de vernis)
    const eff = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.0)), 0.55);
    const largeur = 0.4 * eff * (0.85 + 0.15 * Math.sin(t * 9.0));
    const epaisseur = 0.1 * eff + 0.014;
    degrade(nuances, t, c);
    for (let j = 0; j <= RADIAL; j++) {
      const a = (j / RADIAL) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const x = p.x + tmpB.x * ca * largeur + tmpN.x * sa * epaisseur;
      const y = p.y + tmpB.y * ca * largeur + tmpN.y * sa * epaisseur;
      const z = p.z + tmpB.z * ca * largeur + tmpN.z * sa * epaisseur;
      // normale de l’ellipse
      n.copy(tmpB).multiplyScalar(ca / Math.max(largeur, 1e-4)).addScaledVector(tmpN, sa / Math.max(epaisseur, 1e-4)).normalize();
      pos[k * 3] = x;
      pos[k * 3 + 1] = y;
      pos[k * 3 + 2] = z;
      nor[k * 3] = n.x;
      nor[k * 3 + 1] = n.y;
      nor[k * 3 + 2] = n.z;
      col[k * 3] = c.r;
      col[k * 3 + 1] = c.g;
      col[k * 3 + 2] = c.b;
      uv[k * 2] = t;
      uv[k * 2 + 1] = j / RADIAL;
      k++;
    }
  }
  const index: number[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    for (let j = 0; j < RADIAL; j++) {
      const a = i * (RADIAL + 1) + j;
      const b = (i + 1) * (RADIAL + 1) + j;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("normal", new BufferAttribute(nor, 3));
  g.setAttribute("color", new BufferAttribute(col, 3));
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const easeInOut = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function creerScene(opts: RubanOptions): RubanScene {
  const { canvas, nuances, pointeurFin, fixe } = opts;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.035);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.85;

  const camera = new PerspectiveCamera(30, 1, 0.1, 50);

  // Lumières : clé chaude douce, contre-jour rosé, ambiance ivoire.
  const hemi = new HemisphereLight(0xfff4ec, 0xd9b8a8, 0.55);
  scene.add(hemi);
  const cle = new DirectionalLight(0xfff1e4, 2.2);
  cle.position.set(3.5, 5, 4);
  cle.castShadow = true;
  cle.shadow.mapSize.set(1024, 1024);
  cle.shadow.radius = 9;
  cle.shadow.blurSamples = 16;
  cle.shadow.bias = -0.0006;
  const sc = cle.shadow.camera;
  sc.left = -4;
  sc.right = 4;
  sc.top = 4;
  sc.bottom = -4;
  sc.near = 1;
  sc.far = 16;
  scene.add(cle);
  const rim = new DirectionalLight(0xffd6cf, 1.4);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  // Ruban de vernis
  const geo = geometrieRuban(nuances);
  const mat = new MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.14,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    sheen: 0.25,
    sheenColor: new Color(0xffe7de),
    sheenRoughness: 0.4,
    specularIntensity: 0.9,
  });
  const uTime = { value: 0 };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float s = uv.x;
        float env = sin(3.14159 * s);
        transformed.y += sin(s * 7.0 + uTime * 0.9) * 0.045 * env;
        transformed.z += cos(s * 5.0 + uTime * 0.7) * 0.05 * env;`,
      );
  };
  const ruban = new Mesh(geo, mat);
  ruban.castShadow = true;
  const indexTotal = geo.index!.count;
  const triParSegment = RADIAL * 6;

  const pivot = new Group();
  pivot.add(ruban);
  scene.add(pivot);

  // Ombre portée douce sur un « plateau » invisible
  const sol = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: 0.11, color: 0x5a3328 }));
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = -1.7;
  sol.receiveShadow = true;
  scene.add(sol);

  // --- État ---
  let largeur = 1;
  let hauteur = 1;
  let scrollCible = 0;
  let scroll = 0;
  const ptr = { x: 0, y: 0, cx: 0, cy: 0, actif: false };
  let actif = true;
  let raf = 0;
  let t0 = performance.now();
  let dernier = t0;
  let premiere = false;
  let dpr = 1;
  /** plafond abaissé automatiquement si l’animation n’est pas fluide */
  let plafond = Infinity;
  // mesure de fluidité pour ajuster la résolution
  let accum = 0;
  let images = 0;

  function calculerDpr() {
    const appareil = Math.min(window.devicePixelRatio || 1, 2);
    // budget de pixels : ~ 2560×1440 au maximum (couvre la 4K sans saturer le GPU)
    const budget = fixe ? 3840 * 2400 : 2560 * 1440;
    const parBudget = Math.sqrt(budget / Math.max(1, largeur * hauteur));
    return Math.max(0.6, Math.min(appareil, parBudget));
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    largeur = Math.max(1, r.width);
    hauteur = Math.max(1, r.height);
    dpr = Math.min(plafond, calculerDpr());
    renderer.setPixelRatio(dpr);
    renderer.setSize(largeur, hauteur, false);
    camera.aspect = largeur / hauteur;
    camera.updateProjectionMatrix();
  }

  function cadrage(p: number) {
    const portrait = camera.aspect < 0.9;
    const etroit = camera.aspect < 1.35;
    // Pose 0 : ruban à droite du texte (ordinateur) ou en haut (mobile).
    // Pose 1 : autre angle, rapproché, qui révèle la tranche laquée.
    const e = easeInOut(p);
    // tablette verticale : texte à gauche, ruban à droite
    const tablette = portrait && camera.aspect >= 0.62;
    const dist0 = tablette ? 14 : portrait ? 15.5 : etroit ? 11.5 : 9.6;
    const dist1 = tablette ? 12 : portrait ? 13 : etroit ? 9.6 : 8.4;
    const decalX0 = tablette ? -2.3 : portrait ? 0 : etroit ? -1.3 : -1.7;
    const decalX1 = tablette ? -2.0 : portrait ? 0 : etroit ? -1.4 : -2.3;
    const decalY0 = tablette ? 1.2 : portrait ? 1.6 : 0.1;
    const decalY1 = tablette ? 1.0 : portrait ? 1.9 : 0.05;
    const angle = mix(0.18, -0.95, e);
    const haut = mix(1.25, 0.35, e);
    const d = mix(dist0, dist1, e);
    camera.position.set(Math.sin(angle) * d, haut, Math.cos(angle) * d);
    camera.lookAt(0, 0, 0);
    // décalage optique (garde le ruban hors du texte)
    camera.setViewOffset(
      largeur,
      hauteur,
      mix(decalX0, decalX1, e) * largeur * 0.1,
      mix(decalY0, decalY1, e) * hauteur * 0.1,
      largeur,
      hauteur,
    );
    return e;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - dernier) / 1000);
    dernier = now;
    const t = fixe ? 6 : (now - t0) / 1000;

    // Intro : déploiement du ruban + balayage lent de la lumière
    const deploiement = fixe ? 1 : ease((t - 0.15) / 2.4);
    const segs = Math.max(1, Math.round(SEGMENTS * deploiement));
    geo.setDrawRange(0, Math.min(indexTotal, segs * triParSegment));
    const balayage = fixe ? 1 : easeInOut(t / 3.2);
    cle.position.set(mix(-5, 3.5, balayage), 5, mix(1, 4, balayage));
    cle.intensity = mix(0.9, 2.2, balayage);
    uTime.value = t;

    // Défilement (amorti)
    scroll += (scrollCible - scroll) * (fixe ? 1 : Math.min(1, dt * 6));
    const e = cadrage(scroll);

    // Pointeur avec inertie et retour progressif
    let rx = 0;
    let ry = 0;
    if (pointeurFin && !fixe) {
      const k = Math.min(1, dt * (ptr.actif ? 3.2 : 1.6));
      ptr.cx += ((ptr.actif ? ptr.x : 0) - ptr.cx) * k;
      ptr.cy += ((ptr.actif ? ptr.y : 0) - ptr.cy) * k;
      ry = ptr.cx * 0.32;
      rx = ptr.cy * 0.18;
    } else if (!fixe) {
      ry = Math.sin(t * 0.32) * 0.12;
      rx = Math.sin(t * 0.21 + 1.2) * 0.05;
    }
    const inclinaison = camera.aspect < 0.9 ? 0.62 : 0;
    pivot.rotation.set(rx + e * 0.25, ry + e * 0.55 - 0.12, mix(-0.06, 0.18, e) + inclinaison);
    pivot.position.y = fixe ? 0 : Math.sin(t * 0.6) * 0.04;

    renderer.render(scene, camera);

    if (!premiere) {
      premiere = true;
      opts.onPremiereImage?.();
    }

    // Ajustement de la résolution si l’animation peine (≈ < 45 i/s)
    if (!fixe && t > 3) {
      accum += dt;
      images++;
      if (images >= 90) {
        const moy = accum / images;
        if (moy > 1 / 45 && dpr > 0.75) {
          dpr = Math.max(0.75, dpr * 0.8);
          plafond = dpr;
          renderer.setPixelRatio(dpr);
          renderer.setSize(largeur, hauteur, false);
        }
        accum = 0;
        images = 0;
      }
    }
  }

  function demarrer() {
    if (raf) return;
    dernier = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function arreter() {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
  }

  resize();
  t0 = performance.now();
  demarrer();

  return {
    setScroll(p) {
      scrollCible = Math.min(1, Math.max(0, p));
    },
    setPointer(x, y, a) {
      ptr.x = x;
      ptr.y = y;
      ptr.actif = a;
    },
    setActive(a) {
      if (a === actif) return;
      actif = a;
      if (a) demarrer();
      else arreter();
    },
    resize,
    dispose() {
      arreter();
      geo.dispose();
      mat.dispose();
      sol.geometry.dispose();
      (sol.material as ShadowMaterial).dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
