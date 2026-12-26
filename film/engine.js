// Moteur de la composition : chaque image du film est calculée à partir du temps t et de timeline.json.
// Aperçu : ouvrir /film/composition.html (lecture, curseur de temps, son). Rendu : film.seek(t) image par image (render.mjs).
import * as THREE from "three";

const params = new URLSearchParams(location.search);
const RENDER = params.has("render");
const POSTER = params.has("poster");
const [SW, SH] = [1920, 1080];

const TL = await (await fetch("/film/timeline.json", { cache: "no-store" })).json();
const MANIFEST = await (await fetch("/film/captures/manifest.json", { cache: "no-store" })).json();

// ---------- outils ----------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const EASE = {
  linear: (k) => k,
  in: (k) => k * k * k,
  out: (k) => 1 - Math.pow(1 - k, 3),
  inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  expoIn: (k) => (k === 0 ? 0 : Math.pow(2, 10 * k - 10)),
};
const smooth = (a, b, t) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
/** Valeur d'une propriété à l'instant t, d'après les clés qui la définissent (chaque clé peut fixer son easing). */
function keyed(keys, prop, t, fallback = 0) {
  const ks = keys.filter((k) => k[prop] !== undefined);
  if (!ks.length) return fallback;
  if (t <= ks[0].t) return ks[0][prop];
  for (let i = 1; i < ks.length; i++) {
    if (t <= ks[i].t) {
      const a = ks[i - 1], b = ks[i];
      const k = (EASE[b.ease] ?? EASE.inOut)((t - a.t) / (b.t - a.t || 1));
      return lerp(a[prop], b[prop], k);
    }
  }
  return ks[ks.length - 1][prop];
}
const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
const file = (id) => `/film/captures/${MANIFEST[id]?.file ?? `${id}.jpg`}`;
const loaded = [];
function img(id, parent) {
  const i = el("img", "", parent);
  i.decoding = "sync";
  i.src = typeof id === "string" && id.startsWith("/") ? id : file(id);
  loaded.push(i.decode().catch(() => undefined));
  return i;
}

// ---------- fond et vignette ----------
const backdrop = document.getElementById("backdrop");

// ---------- planète 3D ----------
const canvas = document.getElementById("planet");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: false });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(SW, SH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, SW / SH, 0.01, 500);
const loader = new THREE.TextureLoader();
const tex = (url, srgb = true) => new Promise((ok) => loader.load(url, (t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); ok(t); }, undefined, () => ok(null)));
const [earthMap, bump, cloudMap, sky] = await Promise.all([tex("/space/terre.jpg"), tex("/globe/earth-topology.png", false), tex("/space/nuages.jpg", false), tex("/space/voie-lactee.jpg")]);

const earth = new THREE.Group();
earth.rotation.order = "XYZ";
scene.add(earth);
const ground = new THREE.Mesh(
  new THREE.SphereGeometry(1, 192, 128),
  new THREE.MeshPhongMaterial({ map: earthMap, bumpMap: bump, bumpScale: 0.09, specular: new THREE.Color("#2a3550"), shininess: 16 }),
);
earth.add(ground);
const clouds = new THREE.Mesh(
  new THREE.SphereGeometry(1.009, 160, 110),
  new THREE.MeshPhongMaterial({ color: "#ffffff", alphaMap: cloudMap, transparent: true, depthWrite: false, opacity: 0.88, shininess: 4 }),
);
earth.add(clouds);
// Atmosphère : halo bleu au bord du disque, comme l'atmosphère du globe de l'explorateur (#5b8cff).
const atmo = new THREE.Mesh(
  new THREE.SphereGeometry(1.075, 128, 96),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    uniforms: { glow: { value: new THREE.Color("#5b8cff") }, sunDir: { value: new THREE.Vector3(1, 0, 0) } },
    vertexShader: "varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }",
    // Le halo suit la lumière : vif du côté du jour, presque éteint du côté de la nuit.
    fragmentShader: "uniform vec3 glow; uniform vec3 sunDir; varying vec3 vN; varying vec3 vP; void main(){ float f = pow(clamp(0.78 - dot(normalize(-vP), -vN), 0.0, 1.0), 2.6); float day = 0.12 + 0.88 * smoothstep(-0.35, 0.55, dot(-vN, sunDir)); gl_FragColor = vec4(glow * 1.6, f * day); }",
  }),
);
scene.add(atmo);
const rim = new THREE.Mesh(
  new THREE.SphereGeometry(1.002, 128, 96),
  new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    uniforms: { glow: { value: new THREE.Color("#6f9af4") }, sunDir: { value: new THREE.Vector3(1, 0, 0) } },
    vertexShader: "varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }",
    fragmentShader: "uniform vec3 glow; uniform vec3 sunDir; varying vec3 vN; varying vec3 vP; void main(){ float f = pow(1.0 - max(dot(normalize(-vP), vN), 0.0), 3.2); float day = 0.08 + 0.92 * smoothstep(-0.3, 0.5, dot(vN, sunDir)); gl_FragColor = vec4(glow, f * 0.75 * day); }",
  }),
);
scene.add(rim);
const starsMesh = new THREE.Mesh(new THREE.SphereGeometry(200, 64, 48), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, color: new THREE.Color(0.62, 0.62, 0.7) }));
starsMesh.visible = false; // Websolt B : planète sur fond graphite, sans ciel étoilé
scene.add(starsMesh);
scene.background = new THREE.Color("#0a0b0d");
// Lumière : le Soleil éclaire la planète de biais, le terminateur fait ressortir le relief.
const sun = new THREE.DirectionalLight("#fff4e2", 3.1);
sun.position.set(-4.2, 1.6, 2.6);
scene.add(sun);
const ambient = new THREE.AmbientLight("#9fb4ff", 0.07);
scene.add(ambient);
const D2R = Math.PI / 180;

function drawPlanet(t) {
  const P = TL.planet;
  const inSig = t >= P.signature.start;
  const keys = inSig ? P.signature.keys : P.keys;
  const lat = keyed(keys, "lat", t), lng = keyed(keys, "lng", t), dist = keyed(keys, "dist", t, 3);
  const offX = keyed(keys, "offX", t, 0), offY = keyed(keys, "offY", t, 0);
  earth.rotation.set(lat * D2R, -(90 + lng) * D2R, 0);
  // Le Soleil tourne autour de la planète : d'abord un mince croissant, puis la lumière rasante révèle le relief.
  const sunA = keyed(keys, "sun", t, 60) * D2R, sunE = keyed(keys, "sunElev", t, 18) * D2R;
  sun.position.set(Math.sin(sunA) * Math.cos(sunE) * 6, Math.sin(sunE) * 6, Math.cos(sunA) * Math.cos(sunE) * 6);
  ambient.intensity = keyed(keys, "ambient", t, 0.07);
  const sd = sun.position.clone().normalize();
  atmo.material.uniforms.sunDir.value.copy(sd);
  rim.material.uniforms.sunDir.value.copy(sd);
  clouds.rotation.y = t * 0.012;
  starsMesh.rotation.y = t * 0.004;
  camera.position.set(0, 0, dist);
  camera.lookAt(0, 0, 0);
  camera.setViewOffset(SW, SH, -offX * SW, -offY * SH, SW, SH);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  // Flou de vitesse pendant le plongeon, puis fondu vers le premier écran.
  let opacity = 1;
  if (!inSig) opacity = 1 - smooth(P.fadeOut[0], P.fadeOut[1], t);
  else opacity = smooth(P.signature.start, P.signature.start + 0.7, t);
  const speed = inSig ? 0 : smooth(5.2, 6.9, t);
  canvas.style.filter = speed > 0.01 ? `blur(${(speed * 3.2).toFixed(2)}px) saturate(${1 + speed * 0.25})` : "none";
  canvas.style.transform = speed > 0.01 ? `scale(${1 + speed * 0.04})` : "none";
  canvas.style.opacity = opacity.toFixed(3);
}

// ---------- écrans ----------
const screensBox = document.getElementById("screens");
const screens = TL.screens.map((s) => {
  const m = MANIFEST[s.image];
  const framed = s.keys.some((k) => k.rx || k.ry || (k.scale && k.scale !== 1)) || s.in?.type === "grow";
  const w = el("div", `win${framed ? " framed" : ""}`, screensBox);
  w.style.width = `${SW}px`; w.style.height = `${SH}px`;
  const layers = [{ t: -1, id: s.image, node: img(s.image, w) }];
  for (const f of s.frames ?? []) layers.push({ t: f.t, id: f.image, flash: f.flash, node: img(f.image, w) });
  const glow = el("div", "glow", w);
  return { ...s, node: w, layers, glow, iw: m.w, ih: m.h };
});
const byId = Object.fromEntries(screens.map((s) => [s.id, s]));

/** Caméra d'un écran : échelle de la capture et position de son coin, en pixels du cadre. */
function cam(s, t) {
  const zoom = keyed(s.keys, "zoom", t, 1);
  const scale = (zoom * SW) / s.iw;
  const hw = SW / (2 * scale), hh = SH / (2 * scale);
  let cx = keyed(s.keys, "cx", t, 0.5) * s.iw, cy = keyed(s.keys, "cy", t, 0.5) * s.ih;
  cx = clamp(cx, hw, s.iw - hw);
  cy = s.ih * scale < SH ? s.ih / 2 : clamp(cy, hh, s.ih - hh);
  return { scale, ox: SW / 2 - cx * scale, oy: SH / 2 - cy * scale };
}
/** Transformation de la fenêtre (position, échelle, rotation 3D), y compris l'entrée de l'écran. */
function frameOf(s, t) {
  let x = keyed(s.keys, "x", t, 0), y = keyed(s.keys, "y", t, 0), sc = keyed(s.keys, "scale", t, 1);
  let rx = keyed(s.keys, "rx", t, 0), ry = keyed(s.keys, "ry", t, 0), op = 1, blur = 0, radius = 0;
  const tin = s.in;
  if (tin) {
    const k = clamp((t - s.start) / tin.dur, 0, 1);
    if (tin.type === "fade") op = EASE.inOut(k);
    if (tin.type === "whip") { const e = EASE.out(k); x += (1 - e) * SW * 0.75; blur = (1 - e) * 26; op = Math.min(1, k * 3); }
    if (tin.type === "grow") {
      const [sid, mark] = tin.from.split(":");
      const from = markStage(byId[sid], mark, s.start);
      const e = EASE.inOut(k);
      const s0 = from.w / SW;
      sc *= lerp(s0, 1, e); x += lerp(from.x - SW / 2, 0, e); y += lerp(from.y - SH / 2, 0, e);
      radius = lerp(30, 0, e) / Math.max(sc, 0.05);
      op = Math.min(1, k * 4);
    }
  }
  return { x, y, sc, rx, ry, op, blur, radius };
}
/** Position d'un repère de capture dans le cadre, à l'instant t (pour le curseur et les raccords). */
function markStage(s, mark, t, at) {
  const c = cam(s, t);
  let px, py, w = 0;
  if (at) { px = at[0] * s.iw; py = at[1] * s.ih; }
  else {
    const m = MANIFEST[s.image].marks[mark] ?? MANIFEST[s.layers.at(-1).id]?.marks?.[mark];
    if (!m) return { x: SW / 2, y: SH / 2, w: 200 };
    px = m.x + m.w / 2; py = m.y + m.h / 2; w = m.w * c.scale;
  }
  const f = frameOf(s, t);
  return { x: SW / 2 + f.x + (c.ox + px * c.scale - SW / 2) * f.sc, y: SH / 2 + f.y + (c.oy + py * c.scale - SH / 2) * f.sc, w: w * f.sc };
}
function drawScreens(t) {
  for (const s of screens) {
    const on = t >= s.start && t < s.end;
    s.node.style.display = on ? "block" : "none";
    if (!on) continue;
    const c = cam(s, t), f = frameOf(s, t);
    s.node.style.transform = `translate(-50%, -50%) translate(${f.x}px, ${f.y}px) perspective(2400px) rotateX(${f.rx}deg) rotateY(${f.ry}deg) scale(${f.sc})`;
    s.node.style.opacity = f.op.toFixed(3);
    s.node.style.filter = f.blur > 0.3 ? `blur(${f.blur.toFixed(1)}px)` : "none";
    s.node.style.borderRadius = f.radius > 0.5 ? `${f.radius}px` : "";
    let current = s.layers[0];
    for (const l of s.layers) if (t >= l.t) current = l;
    for (const l of s.layers) {
      l.node.style.display = l === current ? "block" : "none";
      l.node.style.transform = `translate(${c.ox}px, ${c.oy}px) scale(${c.scale})`;
    }
    // Petit éclat lumineux quand une modification apparaît.
    const fl = s.layers.find((l) => l.flash && t >= l.t && t < l.t + 0.6);
    if (fl) {
      const k = (t - fl.t) / 0.6;
      s.glow.style.opacity = (Math.sin(Math.PI * Math.min(1, k * 1.6)) * 0.55 * (1 - k)).toFixed(3);
    } else s.glow.style.opacity = "0";
  }
}

// ---------- carrousel 3D des autres outils ----------
const cardsBox = document.getElementById("cards");
const C = TL.cards;
const cardNodes = C.items.map((it) => {
  const n = el("div", "card", cardsBox);
  const i = img(it.image, n);
  const m = MANIFEST[it.image];
  const cw = 1240, ch = 775;
  const scale = (it.zoom * cw) / m.w;
  const cx = clamp(it.cx * m.w, cw / (2 * scale), m.w - cw / (2 * scale));
  const cy = clamp(it.cy * m.h, ch / (2 * scale), m.h - ch / (2 * scale));
  i.style.transform = `translate(${cw / 2 - cx * scale}px, ${ch / 2 - cy * scale}px) scale(${scale})`;
  return n;
});
const cardsTitle = el("div", "cards-title", cardsBox);
cardsTitle.textContent = C.title;
const cardsLabel = el("div", "cards-label", cardsBox);
function drawCards(t) {
  const on = t >= C.start && t < C.end;
  cardsBox.style.display = on ? "block" : "none";
  if (!on) return;
  const n = C.items.length;
  const u = (t - C.start) / (C.end - C.start);
  // Défilement par paliers : chaque outil marque un temps d'arrêt au centre.
  const raw = u * (n - 0.35) - 0.2;
  const i0 = Math.floor(raw), fr = raw - i0;
  const p = clamp(i0 + EASE.inOut(clamp((fr - 0.35) / 0.65, 0, 1)), 0, n - 1);
  const enter = smooth(C.start, C.start + 0.45, t), leave = 1 - smooth(C.end - 0.3, C.end, t);
  cardNodes.forEach((node, k) => {
    const d = k - p;
    const tx = d * 900, tz = -Math.abs(d) * 620 - (1 - enter) * 900, ry = -d * 30;
    node.style.transform = `translate3d(${tx}px, ${(1 - enter) * 60}px, ${tz}px) rotateY(${ry}deg)`;
    node.style.opacity = (clamp(1.35 - Math.abs(d) * 0.6, 0, 1) * enter * leave).toFixed(3);
    node.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
  });
  const ci = Math.round(p);
  const near = 1 - clamp(Math.abs(p - ci) * 3, 0, 1);
  cardsLabel.innerHTML = `<i></i>${C.items[ci].label}<i></i>`;
  cardsLabel.style.opacity = (near * enter * leave).toFixed(3);
  cardsTitle.style.opacity = (enter * leave).toFixed(3);
  cardsTitle.style.transform = `translateY(${(1 - enter) * -20}px)`;
}

// ---------- ordinateur et mobile ----------
const devBox = document.getElementById("devices");
const DV = TL.devices;
const laptop = el("div", "laptop", devBox);
const lid = el("div", "lid", laptop);
const lscr = el("div", "scr", lid);
const limg = img(DV.laptop, lscr);
el("div", "deck", laptop);
const phone = el("div", "phone", devBox);
const pscr = el("div", "scr", phone);
const pimg = img(DV.phone, pscr);
function drawDevices(t) {
  const on = t >= DV.start && t < DV.end;
  devBox.style.display = on ? "block" : "none";
  if (!on) return;
  const a = EASE.out(clamp((t - DV.start) / 0.95, 0, 1));
  const b = EASE.out(clamp((t - DV.start - 0.22) / 0.95, 0, 1));
  const drift = (t - DV.start) / (DV.end - DV.start);
  laptop.style.transform = `translate3d(0, ${(1 - a) * 220}px, 0) rotateX(${(1 - a) * 24}deg) rotateY(${lerp(8, 2, drift)}deg) scale(${lerp(0.94, 1.0, a)})`;
  laptop.style.opacity = a.toFixed(3);
  phone.style.transform = `translate3d(${(1 - b) * 160}px, ${(1 - b) * 260}px, 0) rotateY(${lerp(-12, -5, drift)}deg) rotateZ(${(1 - b) * 6}deg)`;
  phone.style.opacity = b.toFixed(3);
  const ls = keyed(DV.scroll, "laptop", t), ps = keyed(DV.scroll, "phone", t);
  const lw = lscr.clientWidth || 1188, lh = lscr.clientHeight || 730;
  const lH = (MANIFEST[DV.laptop].h / MANIFEST[DV.laptop].w) * lw;
  limg.style.transform = `translateY(${-ls * (lH - lh)}px)`;
  const pw = pscr.clientWidth || 352, ph = pscr.clientHeight || 768;
  const pH = (MANIFEST[DV.phone].h / MANIFEST[DV.phone].w) * pw;
  pimg.style.transform = `translateY(${-ps * (pH - ph)}px)`;
}

// ---------- signature ----------
const sigBox = document.getElementById("signature");
const SG = TL.signature;
const sig = el("div", "sig", sigBox);
const logo = img(SG.logo, sig);
const sLine = el("div", "line", sig); sLine.textContent = SG.line;
const sCta = el("div", "cta", sig); sCta.innerHTML = `${SG.cta} <span aria-hidden>→</span>`;
const sSmall = el("div", "small", sig); sSmall.textContent = SG.small;
function drawSignature(t) {
  const on = t >= SG.start;
  sigBox.style.display = on ? "block" : "none";
  if (!on) return;
  const a = EASE.out(clamp((t - SG.start - 0.25) / 1.1, 0, 1));
  logo.style.opacity = a.toFixed(3);
  logo.style.transform = `scale(${lerp(0.86, 1, a)})`;
  logo.style.filter = `blur(${((1 - a) * 12).toFixed(1)}px) drop-shadow(0 0 40px rgb(91 140 255 / 0.3))`;
  const b = EASE.out(clamp((t - SG.start - 0.9) / 0.7, 0, 1));
  sLine.style.opacity = b.toFixed(3); sLine.style.transform = `translateY(${(1 - b) * 18}px)`;
  const c = EASE.out(clamp((t - SG.start - 1.4) / 0.7, 0, 1));
  sCta.style.opacity = c.toFixed(3); sCta.style.transform = `translateY(${(1 - c) * 24}px) scale(${lerp(0.96, 1, c)})`;
  const d = EASE.out(clamp((t - SG.start - 1.8) / 0.7, 0, 1));
  sSmall.style.opacity = d.toFixed(3);
}

// ---------- textes à l'écran ----------
const capBox = document.getElementById("captions");
const caps = TL.captions.map((c) => {
  let node;
  if (c.kind === "hook") {
    node = el("div", "cap-hook", capBox);
    const a = el("p", "", node); a.textContent = c.text;
    const b = el("p", "", node); b.textContent = c.line2;
  } else {
    node = el("div", "cap-chip", capBox);
    const b = el("b", "", node); b.textContent = c.label;
    const s = el("span", "", node); s.textContent = c.text;
  }
  return { ...c, node };
});
function drawCaptions(t) {
  for (const c of caps) {
    const [a, b] = c.t;
    const on = !POSTER && t >= a - 0.01 && t < b + 0.35;
    c.node.style.display = on ? "" : "none";
    if (!on) continue;
    const kin = EASE.out(clamp((t - a) / 0.45, 0, 1)), kout = smooth(b, b + 0.32, t);
    if (c.kind === "hook") {
      const [p1, p2] = c.node.children;
      const k2 = EASE.out(clamp((t - a - 0.55) / 0.5, 0, 1));
      p1.style.opacity = (kin * (1 - kout)).toFixed(3);
      p1.style.filter = `blur(${((1 - kin) * 14 + kout * 10).toFixed(1)}px)`;
      p1.style.transform = `translateY(${(1 - kin) * 24 - kout * 20}px)`;
      p2.style.opacity = (k2 * (1 - kout)).toFixed(3);
      p2.style.filter = `blur(${((1 - k2) * 14 + kout * 10).toFixed(1)}px)`;
      p2.style.transform = `translateY(${(1 - k2) * 24 - kout * 20}px)`;
    } else {
      c.node.style.opacity = (kin * (1 - kout)).toFixed(3);
      c.node.style.transform = `translateY(${(1 - kin) * 26 + kout * 12}px)`;
    }
  }
}

// ---------- curseur ----------
const curBox = document.getElementById("cursor");
curBox.innerHTML = `<div class="ring"></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 2.2 20.2 12l-7.4 1.6 4.4 7.6-3 1.7-4.4-7.6L4.8 20z" fill="#fff" stroke="#0a0b0d" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const curSvg = curBox.querySelector("svg"), ring = curBox.querySelector(".ring");
const CK = TL.cursor;
const clicks = CK.filter((k) => k.click).map((k) => k.t);
function pointOf(k, t) { return markStage(byId[k.screen], k.mark, t, k.at); }
function drawCursor(t) {
  // Visibilité : entre une clé « show » et la clé « hide » suivante.
  let visible = false, since = -1;
  for (const k of CK) { if (k.t > t) break; if (k.show) { visible = true; since = k.t; } if (k.hide) { visible = false; since = k.t; } }
  const moving = CK.filter((k) => k.screen);
  let prev = moving[0], next = moving[0];
  for (const k of moving) { if (k.t <= t) prev = k; if (k.t > t) { next = k; break; } next = k; }
  const a = pointOf(prev, t);
  let pos = a;
  if (next !== prev && next.t > t) {
    const b = pointOf(next, t);
    const k = EASE.inOut(clamp((t - prev.t) / (next.t - prev.t), 0, 1));
    // Trajectoire légèrement courbe, comme une vraie main.
    const arc = Math.sin(Math.PI * k) * Math.min(60, Math.hypot(b.x - a.x, b.y - a.y) * 0.12);
    pos = { x: lerp(a.x, b.x, k) + arc * 0.4, y: lerp(a.y, b.y, k) - arc };
  }
  const fade = visible ? smooth(since, since + 0.2, t) : 1 - smooth(since, since + 0.2, t);
  const click = clicks.find((c) => t >= c - 0.1 && t < c + 0.55);
  let press = 1, ringK = -1;
  if (click !== undefined) { const d = t - click; press = d < 0 ? lerp(1, 0.82, (d + 0.1) / 0.1) : d < 0.12 ? lerp(0.82, 1, d / 0.12) : 1; ringK = d >= 0 ? d / 0.55 : -1; }
  curSvg.style.transform = `translate(${pos.x - 6}px, ${pos.y - 4}px) scale(${press})`;
  curBox.style.opacity = fade.toFixed(3);
  if (ringK >= 0) {
    ring.style.opacity = ((1 - ringK) * 0.9).toFixed(3);
    ring.style.transform = `translate(${pos.x}px, ${pos.y}px) scale(${lerp(0.25, 1.15, EASE.out(ringK))})`;
  } else ring.style.opacity = "0";
}

// ---------- éclair de création et de révélation ----------
const flash = document.getElementById("flash");
function drawFlash(t) {
  let v = 0;
  for (const [at, power, fx, fy] of [[13.5, 0.75, "73%", "29%"], [27.0, 0.55, "50%", "55%"]]) {
    if (t >= at - 0.12 && t < at + 0.7) {
      const d = t - at;
      v = Math.max(v, d < 0 ? (d + 0.12) / 0.12 * power : power * Math.pow(1 - d / 0.7, 2));
      flash.style.setProperty("--fx", fx); flash.style.setProperty("--fy", fy);
    }
  }
  flash.style.opacity = v.toFixed(3);
}

// ---------- assemblage ----------
function drawBackdrop(t) {
  backdrop.style.transform = `scale(${1.08 + t * 0.002}) translateX(${Math.sin(t * 0.07) * 14}px)`;
  backdrop.style.opacity = t < TL.planet.end - 0.5 ? "0" : "1";
}
function draw(t) {
  drawBackdrop(t);
  const planetOn = t < TL.planet.end || t >= TL.planet.signature.start;
  canvas.style.display = planetOn ? "block" : "none";
  if (planetOn) drawPlanet(t);
  drawScreens(t);
  drawCards(t);
  drawDevices(t);
  drawSignature(t);
  drawCaptions(t);
  drawCursor(t);
  drawFlash(t);
}

await document.fonts.load('700 40px "Inter Film"').catch(() => undefined);
await Promise.all(loaded);

const stage = document.getElementById("stage");
function fit() {
  const s = RENDER ? 1 : Math.min(innerWidth / SW, (innerHeight - (RENDER ? 0 : 70)) / SH);
  stage.style.transform = `scale(${s})`;
}
fit();
addEventListener("resize", fit);

const raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
window.film = {
  duration: TL.duration,
  fps: TL.fps,
  async seek(t) { draw(t); await raf(); return true; },
  ready: true,
};

if (!RENDER) {
  // Aperçu : lecture en temps réel avec la bande-son, si elle a été rendue.
  const ctl = document.getElementById("controls");
  ctl.hidden = false;
  const play = document.getElementById("play"), scrub = document.getElementById("scrub"), time = document.getElementById("time"), mute = document.getElementById("mute");
  scrub.max = String(TL.duration);
  const audio = new Audio("/film/rendu/bande-son.wav");
  let playing = false, t0 = 0, base = 0;
  const now = () => (playing ? base + (performance.now() - t0) / 1000 : base);
  const tick = () => {
    let t = now();
    if (t >= TL.duration) { t = 0; base = 0; t0 = performance.now(); audio.currentTime = 0; }
    draw(t);
    scrub.value = String(t);
    time.textContent = `${t.toFixed(2).replace(".", ",")} s`;
    if (playing) requestAnimationFrame(tick);
  };
  play.onclick = () => {
    playing = !playing;
    play.textContent = playing ? "Pause" : "Lecture";
    if (playing) { t0 = performance.now(); audio.currentTime = base; audio.muted = mute.checked; audio.play().catch(() => undefined); tick(); }
    else { base = now(); audio.pause(); }
  };
  scrub.oninput = () => { base = Number(scrub.value); t0 = performance.now(); audio.currentTime = base; if (!playing) tick(); };
  mute.onchange = () => { audio.muted = mute.checked; };
  const start = Number(params.get("t") ?? 0);
  base = start;
  draw(start);
  time.textContent = `${start.toFixed(2).replace(".", ",")} s`;
}
