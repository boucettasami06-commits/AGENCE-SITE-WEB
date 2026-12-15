/**
 * Scène WebGL « manucure & pédicure » : une main posée et un pied sur une serviette roulée.
 * Un pinceau de vernis peint chaque ongle de la main en trois passages (centre, gauche, droite),
 * retourne se charger dans le flacon, peint les ongles du pied, puis tout recommence avec la
 * nuance suivante. Tout est procédural (aucun modèle à télécharger).
 *
 * Ordinateur : la main suit le pointeur avec inertie. Mobile : léger balancement autonome.
 * Premier défilement : la caméra plonge en macro sur l’ongle en cours — la précision de la manucure russe.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { champ, champPied, geometrieOngle, maillage, pointOngle, squelette, squelettePied, type RepereOngle } from "./main";

export type ManucureOptions = {
  canvas: HTMLCanvasElement;
  nuances: readonly string[];
  pointeurFin: boolean;
  fixe?: boolean;
  onPremiereImage?: () => void;
};

export type ManucureScene = {
  setScroll: (p: number) => void;
  setPointer: (x: number, y: number, actif: boolean) => void;
  setActive: (actif: boolean) => void;
  resize: () => void;
  dispose: () => void;
};

const NATUREL = new Color("#e2ae9f");
const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Matériau d’ongle : laque qui recouvre progressivement l’ongle naturel, passage par passage. */
function materiauOngle() {
  const u = {
    uAncien: { value: NATUREL.clone() },
    uNouveau: { value: NATUREL.clone() },
    uProgres: { value: 0 },
  };
  const m = new MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    side: DoubleSide,
    specularIntensity: 1,
  });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vOngle;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvOngle = uv;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec2 vOngle;
        uniform vec3 uAncien; uniform vec3 uNouveau; uniform float uProgres;
        float passage(float centre, float demi, float p) {
          float dans = 1.0 - smoothstep(demi - 0.12, demi + 0.05, abs(vOngle.x - centre));
          float lng = 1.0 - smoothstep(p * 1.08 - 0.04, p * 1.08 + 0.02, vOngle.y);
          return dans * lng * step(0.001, p);
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float p1 = clamp(uProgres * 3.0, 0.0, 1.0);
        float p2 = clamp(uProgres * 3.0 - 1.0, 0.0, 1.0);
        float p3 = clamp(uProgres * 3.0 - 2.0, 0.0, 1.0);
        float couvert = max(passage(0.0, 0.42, p1), max(passage(-0.6, 0.45, p2), passage(0.6, 0.45, p3)));
        // fine lunule claire de l’ongle naturel visible près de la cuticule
        vec3 base = uAncien;
        diffuseColor.rgb = mix(base, uNouveau, couvert);`,
      );
  };
  return { m, u };
}

function textureEtincelle() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, "rgba(255,255,255,1)");
  d.addColorStop(0.25, "rgba(255,236,228,0.6)");
  d.addColorStop(1, "rgba(255,236,228,0)");
  g.fillStyle = d;
  g.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

type Pose = { pos: Vector3; axe: Vector3 };
type Etape = { duree: number; de: () => Pose; vers: () => Pose; arc?: number; ongle?: number; p0?: number; p1?: number; trempe?: boolean };

export function creerScene(opts: ManucureOptions): ManucureScene {
  const { canvas, nuances, pointeurFin, fixe } = opts;
  const mobile = !pointeurFin;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.75;

  const camera = new PerspectiveCamera(28, 1, 0.05, 60);

  scene.add(new HemisphereLight(0xfff4ee, 0xe0bfb0, 0.6));
  const cle = new DirectionalLight(0xfff0e6, 2.4);
  cle.position.set(2.5, 6, 3);
  cle.castShadow = true;
  cle.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  cle.shadow.radius = 10;
  cle.shadow.blurSamples = 16;
  cle.shadow.bias = -0.0004;
  cle.shadow.normalBias = 0.02;
  Object.assign(cle.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 16 });
  scene.add(cle);
  const contre = new DirectionalLight(0xffd9d0, 1.3);
  contre.position.set(-4, 2.5, -3);
  scene.add(contre);

  // --- Main ---
  const sq = squelette();
  const pas = mobile ? 0.028 : 0.02;
  const geoMain = maillage(champ(sq), new Vector3(-1.15, -0.34, -3.3), new Vector3(0.75, 0.32, 1.65), pas);
  const peau = new MeshPhysicalMaterial({
    color: new Color("#d99f86"),
    roughness: 0.5,
    sheen: 0.45,
    sheenColor: new Color("#ffb59c"),
    sheenRoughness: 0.55,
    specularIntensity: 0.35,
    clearcoat: 0.08,
    clearcoatRoughness: 0.6,
  });
  const main = new Mesh(geoMain, peau);
  main.castShadow = true;
  main.receiveShadow = true;

  // --- Pied, posé à droite de la main sur une serviette roulée (repère de la main) ---
  const PIED_POS = new Vector3(1.95, 0, -0.5);
  const PIED_ROT = 0.1;
  const pq = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), PIED_ROT);
  const pm = new Matrix4().compose(PIED_POS, pq, new Vector3(1, 1, 1));
  const sqPied = squelettePied();
  const pasPied = mobile ? 0.03 : 0.022;
  const geoPied = maillage(champPied(sqPied), new Vector3(-0.56, -0.24, -1.45), new Vector3(0.62, 0.52, 0.95), pasPied);
  const pied = new Mesh(geoPied, peau);
  pied.castShadow = true;
  pied.receiveShadow = true;
  pied.position.copy(PIED_POS);
  pied.quaternion.copy(pq);
  const onglesPied: RepereOngle[] = sqPied.ongles.map((o) => ({
    ...o,
    bout: o.bout.clone().applyMatrix4(pm),
    axe: o.axe.clone().applyQuaternion(pq),
    dessus: o.dessus.clone().applyQuaternion(pq),
    cote: o.cote.clone().applyQuaternion(pq),
  }));
  /** tous les ongles, dans le repère de la main : 0–4 main, 5–9 pied */
  const reperes = [...sq.ongles, ...onglesPied];

  const serviette = new Group();
  const tissu = new MeshPhysicalMaterial({
    color: new Color("#f7f1ec"),
    roughness: 0.95,
    sheen: 1,
    sheenColor: new Color("#ffffff"),
    sheenRoughness: 0.8,
  });
  const rouleau = new Mesh(new CylinderGeometry(0.31, 0.31, 1.3, 56, 1), tissu);
  rouleau.rotation.z = Math.PI / 2;
  const bords = [-0.65, 0.65].map((x) => {
    const b = new Mesh(new TorusGeometry(0.3, 0.025, 10, 56), tissu);
    b.rotation.y = Math.PI / 2;
    b.position.x = x;
    return b;
  });
  const spirale = [-0.655, 0.655].map((x) => {
    const sp = new Mesh(new TorusGeometry(0.17, 0.012, 8, 40), new MeshPhysicalMaterial({ color: new Color("#e9dcd3"), roughness: 1 }));
    sp.rotation.y = Math.PI / 2;
    sp.position.x = x;
    return sp;
  });
  serviette.add(rouleau, ...bords, ...spirale);
  serviette.traverse((o) => {
    (o as Mesh).castShadow = true;
    (o as Mesh).receiveShadow = true;
  });
  serviette.position.set(0.02, 0.105, -1.02).applyQuaternion(pq).add(PIED_POS);
  serviette.quaternion.copy(pq);

  const ongles = reperes.map((o) => {
    const { m, u } = materiauOngle();
    const mesh = new Mesh(geometrieOngle(o), m);
    mesh.castShadow = true;
    return { o, mesh, u };
  });

  const groupeMain = new Group();
  groupeMain.add(main, pied, serviette);
  ongles.forEach((x) => groupeMain.add(x.mesh));

  // --- Flacon ---
  const flacon = new Group();
  const verre = new MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 1,
    roughness: 0.04,
    thickness: 0.35,
    ior: 1.5,
    clearcoat: 1,
    attenuationDistance: 1.2,
    attenuationColor: new Color("#fff4f0"),
  });
  const corps = new Mesh(new RoundedBoxGeometry(0.46, 0.48, 0.46, 4, 0.08), verre);
  corps.position.y = 0.24;
  const laque = new MeshPhysicalMaterial({ color: new Color(nuances[0]), roughness: 0.25, clearcoat: 1 });
  const liquide = new Mesh(new RoundedBoxGeometry(0.38, 0.34, 0.38, 3, 0.06), laque);
  liquide.position.y = 0.2;
  const col = new Mesh(new CylinderGeometry(0.075, 0.085, 0.12, 32), verre);
  col.position.y = 0.53;
  const pasVis = new Mesh(new TorusGeometry(0.072, 0.008, 8, 32), new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, transmission: 0.6 }));
  pasVis.rotation.x = Math.PI / 2;
  pasVis.position.y = 0.56;
  [corps, liquide, col].forEach((m) => (m.castShadow = true));
  flacon.add(liquide, corps, col, pasVis);
  flacon.position.set(0.98, -0.2, 0.55);
  flacon.scale.setScalar(0.8);
  flacon.rotation.y = 0.5;
  groupeMain.add(flacon);
  /** sortie du goulot, en coordonnées de la main (le pinceau y est aussi rattaché) */
  const goulot = () => new Vector3(0, 0.6, 0).multiplyScalar(0.8).applyEuler(flacon.rotation).add(flacon.position);

  // --- Pinceau (bouchon + tige + poils) : origine à la pointe des poils ---
  const pinceau = new Group();
  const bouchonMat = new MeshPhysicalMaterial({ color: new Color("#241818"), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
  const orMat = new MeshPhysicalMaterial({ color: new Color("#d8b28a"), metalness: 1, roughness: 0.22 });
  const poilsMat = new MeshPhysicalMaterial({ color: new Color(nuances[0]), roughness: 0.3, clearcoat: 0.8 });
  const poils = new Mesh(new ConeGeometry(0.03, 0.12, 20, 1, false), poilsMat);
  poils.scale.set(1.5, 1, 0.55);
  poils.rotation.x = Math.PI; // pointe vers le bas
  poils.position.y = 0.06;
  const goutte = new Mesh(new SphereGeometry(0.018, 16, 12), poilsMat);
  goutte.position.y = 0.012;
  goutte.scale.set(1.4, 0.8, 0.7);
  const tige = new Mesh(new CylinderGeometry(0.011, 0.011, 0.42, 12), new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transmission: 0.7, thickness: 0.05 }));
  tige.position.y = 0.12 + 0.21;
  const bague = new Mesh(new CylinderGeometry(0.1, 0.1, 0.035, 40), orMat);
  bague.position.y = 0.56;
  const bouchon = new Mesh(new CylinderGeometry(0.095, 0.1, 0.52, 40), bouchonMat);
  bouchon.position.y = 0.56 + 0.27;
  const sommet = new Mesh(new SphereGeometry(0.095, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bouchonMat);
  sommet.scale.y = 0.35;
  sommet.position.y = 0.56 + 0.53;
  [poils, tige, bague, bouchon, sommet].forEach((m) => (m.castShadow = true));
  pinceau.add(poils, goutte, tige, bague, bouchon, sommet);
  groupeMain.add(pinceau);

  // Orientation générale de la main dans la scène (doigts vers la droite, légèrement vers nous)
  const pivot = new Group();
  pivot.add(groupeMain);
  groupeMain.rotation.y = -0.55;
  groupeMain.position.set(0.1, 0, -0.1);
  scene.add(pivot);

  // Ombre portée douce
  const sol = new Mesh(new PlaneGeometry(16, 16), new ShadowMaterial({ opacity: 0.13, color: 0x5a3328 }));
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = -0.205;
  sol.receiveShadow = true;
  scene.add(sol);

  // Paillettes en suspension
  const nbEtincelles = mobile ? 40 : 80;
  const etPos = new Float32Array(nbEtincelles * 3);
  const etBase = new Float32Array(nbEtincelles * 3);
  for (let i = 0; i < nbEtincelles; i++) {
    etBase[i * 3] = (Math.random() - 0.5) * 6;
    etBase[i * 3 + 1] = Math.random() * 2.2 - 0.1;
    etBase[i * 3 + 2] = (Math.random() - 0.5) * 4;
  }
  const etGeo = new BufferGeometry();
  etGeo.setAttribute("position", new BufferAttribute(etPos, 3));
  const etTex = textureEtincelle();
  const etMat = new PointsMaterial({
    size: 0.05,
    map: etTex,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    color: new Color("#ffe1d6"),
    opacity: 0.85,
  });
  const etincelles = new Points(etGeo, etMat);
  scene.add(etincelles);

  // --- Chorégraphie du pinceau ----------------------------------------------------------
  // main : majeur, index, annulaire, auriculaire, pouce — puis pied : du gros orteil au petit
  const ORDRE_MAIN = [1, 0, 2, 3, 4];
  const ORDRE_PIED = [5, 6, 7, 8, 9];
  const ORDRE = [...ORDRE_MAIN, ...ORDRE_PIED];
  const PASSAGES = [0, -0.6, 0.6];
  const tmpQ = new Quaternion();
  const Yv = new Vector3(0, 1, 0);

  function poseSurOngle(o: RepereOngle, u: number, v: number, hauteur: number): Pose {
    const { p, n } = pointOngle(o, u, v, 0.02);
    const pos = p.addScaledVector(n, hauteur);
    // manche relevé vers l’arrière et l’extérieur, comme tenu par une main droite
    const axe = n.clone().multiplyScalar(0.78).addScaledVector(o.axe, -0.5).addScaledVector(o.cote, 0.22).normalize();
    return { pos, axe };
  }
  const poseRepos = (): Pose => ({ pos: goulot().add(new Vector3(0, 0.35, 0)), axe: new Vector3(0.1, 1, 0.15).normalize() });
  const poseDansFlacon = (): Pose => ({ pos: goulot().add(new Vector3(0, -0.3, 0)), axe: Yv.clone() });

  const etapes: Etape[] = [];
  let prec: () => Pose = poseRepos;
  const peindre = (idx: number) => {
    const o = reperes[idx];
    const au = (u: number, v: number, h: number) => () => poseSurOngle(o, u, v, h);
    etapes.push({ duree: 0.62, de: prec, vers: au(0, 0.04, 0.16), arc: 0.28 });
    etapes.push({ duree: 0.18, de: au(0, 0.04, 0.16), vers: au(0, 0.04, 0) });
    PASSAGES.forEach((u, k) => {
      etapes.push({ duree: 0.42, de: au(u, 0.04, 0), vers: au(u, 1.0, 0), ongle: idx, p0: k / 3, p1: (k + 1) / 3 });
      if (k < 2) etapes.push({ duree: 0.2, de: au(u, 1.0, 0), vers: au(PASSAGES[k + 1], 0.06, 0), arc: 0.07 });
    });
    etapes.push({ duree: 0.2, de: au(0.6, 1.0, 0), vers: au(0.2, 0.9, 0.18) });
    prec = au(0.2, 0.9, 0.18);
  };
  const tremper = () => {
    etapes.push({ duree: 0.75, de: prec, vers: poseRepos, arc: 0.25 });
    etapes.push({ duree: 0.38, de: poseRepos, vers: poseDansFlacon, trempe: true });
    etapes.push({ duree: 0.3, de: poseDansFlacon, vers: poseDansFlacon, trempe: true });
    etapes.push({ duree: 0.38, de: poseDansFlacon, vers: poseRepos });
    prec = poseRepos;
  };
  ORDRE_MAIN.forEach(peindre);
  tremper();
  ORDRE_PIED.forEach(peindre);
  tremper();
  const debuts: number[] = [];
  let cumul = 0;
  for (const e of etapes) {
    debuts.push(cumul);
    cumul += e.duree;
  }
  const CYCLE = cumul;

  const cA = new Color();
  const cB = new Color();
  function couleurs(cycle: number) {
    const n = nuances.length;
    cB.set(nuances[cycle % n]);
    if (cycle === 0) cA.copy(NATUREL);
    else cA.set(nuances[(cycle - 1) % n]);
  }

  function animerPinceau(T: number) {
    const cycle = Math.floor(T / CYCLE);
    const t = T - cycle * CYCLE;
    couleurs(cycle);
    // progression de chaque ongle dans ce cycle
    const progres = new Map<number, number>();
    let courant = etapes.length - 1;
    for (let i = 0; i < etapes.length; i++) {
      if (t >= debuts[i] && t < debuts[i] + etapes[i].duree) courant = i;
      const e = etapes[i];
      if (e.ongle !== undefined) {
        const k = Math.min(1, Math.max(0, (t - debuts[i]) / e.duree));
        if (t >= debuts[i]) progres.set(e.ongle, mix(e.p0!, e.p1!, k));
      }
    }
    ongles.forEach((x, i) => {
      x.u.uAncien.value.copy(cA);
      x.u.uNouveau.value.copy(cB);
      x.u.uProgres.value = progres.get(i) ?? 0;
    });
    poilsMat.color.copy(cB);
    laque.color.copy(cB);

    const e = etapes[courant];
    const k = Math.min(1, Math.max(0, (t - debuts[courant]) / e.duree));
    const kk = e.ongle !== undefined ? k : ease(k);
    const a = e.de();
    const b = e.vers();
    const pos = a.pos.clone().lerp(b.pos, kk);
    if (e.arc) pos.y += Math.sin(Math.PI * kk) * e.arc;
    const axe = a.axe.clone().lerp(b.axe, kk).normalize();
    pinceau.position.copy(pos);
    pinceau.quaternion.copy(tmpQ.setFromUnitVectors(Yv, axe));
    // légère pression des poils pendant les passages
    const pression = e.ongle !== undefined ? 0.82 : 1;
    poils.scale.set(1.5 / Math.sqrt(pression), pression, 0.55);
    goutte.visible = e.ongle === undefined;
    return reperes[ORDRE.find((i) => (progres.get(i) ?? 0) < 1) ?? 1];
  }

  // --- Boucle de rendu -------------------------------------------------------------------
  let largeur = 1;
  let hauteur = 1;
  let scrollCible = 0;
  let scroll = 0;
  const ptr = { x: 0, y: 0, cx: 0, cy: 0, actif: false };
  let raf = 0;
  const t0 = performance.now();
  let dernier = t0;
  let premiere = false;
  let dpr = 1;
  let plafond = Infinity;
  let accum = 0;
  let images = 0;
  const cibleMacro = new Vector3();
  const cibleLissee = new Vector3(0.15, 0, 0.1);

  function calculerDpr() {
    const appareil = Math.min(window.devicePixelRatio || 1, 2);
    const budget = fixe ? 3840 * 2400 : mobile ? 1600 * 1000 : 2560 * 1440;
    return Math.max(0.6, Math.min(appareil, Math.sqrt(budget / Math.max(1, largeur * hauteur))));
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

  function cadrer(e: number, ongle: RepereOngle, t: number) {
    const asp = camera.aspect;
    const portrait = asp < 0.9;
    const tablette = portrait && asp >= 0.62;
    const etroit = asp < 1.35;
    // vue d’ensemble
    const d0 = tablette ? 12.5 : portrait ? 17 : etroit ? 12 : 11.2;
    const vue0 = new Vector3(0.9, 2.6, 2.9).normalize().multiplyScalar(d0);
    // centre de la composition main + flacon + pied
    const cible0 = new Vector3(portrait ? 1.2 : 1.45, -0.05, portrait ? 0.3 : 0.35);
    // macro sur l’ongle en cours
    groupeMain.updateWorldMatrix(true, false);
    const w = groupeMain.localToWorld(pointOngle(ongle, 0, 0.3).p.clone());
    cibleMacro.lerp(w, fixe || cibleMacro.lengthSq() === 0 ? 1 : 0.03);
    const vue1 = new Vector3(-0.2, 1.5, 1.6).normalize().multiplyScalar(portrait ? 3.2 : 2.5);
    const cible = cible0.clone().lerp(cibleMacro, e);
    cibleLissee.lerp(cible, fixe ? 1 : 0.12);
    const derive = fixe ? 0 : Math.sin(t * 0.15) * 0.06;
    const v = vue0.clone().lerp(vue1, e);
    v.applyAxisAngle(Yv, derive);
    camera.position.copy(cibleLissee).add(v);
    camera.lookAt(cibleLissee);
    // décalage optique : la main à droite du texte (ordinateur) ou en haut (mobile)
    const dx0 = tablette ? -1.2 : portrait ? 0 : etroit ? -2.2 : -2.6;
    const dy0 = tablette ? 1.3 : portrait ? 2.5 : 0.1;
    const dx1 = tablette ? -1.6 : portrait ? 0 : -2.4;
    const dy1 = portrait ? 2.2 : 0;
    camera.setViewOffset(largeur, hauteur, mix(dx0, dx1, e) * largeur * 0.1, mix(dy0, dy1, e) * hauteur * 0.1, largeur, hauteur);
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - dernier) / 1000);
    dernier = now;
    const t = fixe ? 0 : (now - t0) / 1000;
    // temps de la chorégraphie (affiche : 3e ongle en cours)
    const T = fixe ? debuts[etapes.findIndex((x) => x.ongle === 5 && x.p0 === 1 / 3)] + 0.3 : t + 0.2;
    animerPinceau(T);
    const ongleCourant = sq.ongles[1];

    // intro : lumière qui balaie la scène
    const intro = fixe ? 1 : ease(t / 2.6);
    cle.position.set(mix(-4, 2.5, intro), 6, mix(0.5, 3, intro));
    cle.intensity = mix(1, 2.4, intro);

    scroll += (scrollCible - scroll) * (fixe ? 1 : Math.min(1, dt * 5));
    const e = ease(scroll);
    cadrer(e, ongleCourant, t);

    let rx = 0;
    let ry = 0;
    if (pointeurFin && !fixe) {
      const k = Math.min(1, dt * (ptr.actif ? 3 : 1.5));
      ptr.cx += ((ptr.actif ? ptr.x : 0) - ptr.cx) * k;
      ptr.cy += ((ptr.actif ? ptr.y : 0) - ptr.cy) * k;
      ry = ptr.cx * 0.22 * (1 - e * 0.7);
      rx = ptr.cy * 0.08 * (1 - e * 0.7);
    } else if (!fixe) {
      ry = Math.sin(t * 0.35) * 0.08;
      rx = Math.sin(t * 0.23 + 1) * 0.025;
    }
    pivot.rotation.set(rx, ry, 0);
    // respiration de la main
    groupeMain.position.y = fixe ? 0 : Math.sin(t * 1.1) * 0.006;

    // paillettes : dérive lente et scintillement
    for (let i = 0; i < nbEtincelles; i++) {
      const ph = i * 12.9898;
      etPos[i * 3] = etBase[i * 3] + Math.sin(t * 0.13 + ph) * 0.25;
      etPos[i * 3 + 1] = etBase[i * 3 + 1] + ((t * 0.04 + (ph % 1)) % 1) * 0.6;
      etPos[i * 3 + 2] = etBase[i * 3 + 2] + Math.cos(t * 0.11 + ph) * 0.2;
    }
    etGeo.attributes.position.needsUpdate = true;
    etMat.opacity = 0.55 + Math.sin(t * 2.3) * 0.2;

    renderer.render(scene, camera);
    if (!premiere) {
      premiere = true;
      opts.onPremiereImage?.();
    }
    if (!fixe && t > 3) {
      accum += dt;
      images++;
      if (images >= 90) {
        if (accum / images > 1 / 45 && dpr > 0.7) {
          dpr = Math.max(0.7, dpr * 0.8);
          plafond = dpr;
          renderer.setPixelRatio(dpr);
          renderer.setSize(largeur, hauteur, false);
        }
        accum = 0;
        images = 0;
      }
    }
  }

  let actif = true;
  const demarrer = () => {
    if (raf) return;
    dernier = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const arreter = () => {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
  };

  resize();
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
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        const mat = m.material as MeshPhysicalMaterial | MeshPhysicalMaterial[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      etTex.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
