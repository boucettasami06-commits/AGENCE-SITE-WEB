/**
 * Géométrie procédurale de la main : un champ de distance (paume, doigts, pouce) fusionné en douceur,
 * transformé en maillage par « surface nets ». Les ongles sont des surfaces bombées posées sur chaque
 * phalange distale ; leurs repères servent aussi à guider le pinceau.
 */
import { BufferAttribute, BufferGeometry, Vector3 } from "three";

type Segment = { a: Vector3; b: Vector3; r1: number; r2: number; k: number };

export type RepereOngle = {
  /** centre de la phalange distale à l’extrémité (centre de la sphère du bout du doigt) */
  bout: Vector3;
  /** axe du doigt, vers l’extrémité */
  axe: Vector3;
  /** normale dorsale (vers le dessus de l’ongle) */
  dessus: Vector3;
  /** côté (complète le repère) */
  cote: Vector3;
  rayon: number;
  longueur: number;
  demiAngle: number;
};

export type Main = {
  segments: Segment[];
  ongles: RepereOngle[];
};

function rotation(v: Vector3, axe: Vector3, angle: number) {
  return v.clone().applyAxisAngle(axe, angle);
}

/** Construit le squelette de la main (paume vers le bas, doigts vers +z, pouce côté −x). */
export function squelette(): Main {
  const segments: Segment[] = [];
  const ongles: RepereOngle[] = [];
  const Y = new Vector3(0, 1, 0);

  // avant-bras (effilé, coupé hors champ)
  segments.push({ a: new Vector3(0.02, -0.02, -0.55), b: new Vector3(0.06, -0.06, -3.2), r1: 0.27, r2: 0.26, k: 0.25 });

  // doigts : position de l’articulation, longueurs des phalanges, rayons, écart, flexion
  const doigts = [
    { x: -0.3, z: 0.38, L: [0.4, 0.25, 0.2], r: [0.092, 0.084, 0.078, 0.072], ecart: -0.1, flex: [0.1, 0.16, 0.12] },
    { x: -0.1, z: 0.43, L: [0.45, 0.28, 0.21], r: [0.095, 0.087, 0.08, 0.074], ecart: -0.02, flex: [0.08, 0.14, 0.11] },
    { x: 0.1, z: 0.41, L: [0.42, 0.26, 0.2], r: [0.09, 0.083, 0.077, 0.071], ecart: 0.06, flex: [0.1, 0.15, 0.12] },
    { x: 0.29, z: 0.33, L: [0.32, 0.2, 0.17], r: [0.078, 0.072, 0.066, 0.061], ecart: 0.15, flex: [0.12, 0.17, 0.13] },
  ];

  for (const d of doigts) {
    let dir = new Vector3(Math.sin(d.ecart), -0.06, Math.cos(d.ecart)).normalize();
    let p = new Vector3(d.x, 0.0, d.z);
    // départ légèrement dans la paume pour une jonction douce
    const depart = p.clone().addScaledVector(dir, -0.14);
    segments.push({ a: depart, b: p.clone(), r1: d.r[0] * 1.08, r2: d.r[0], k: 0.09 });
    for (let i = 0; i < 3; i++) {
      const cote = new Vector3().crossVectors(dir, Y).normalize();
      dir = rotation(dir, cote, -d.flex[i]).normalize();
      const q = p.clone().addScaledVector(dir, d.L[i]);
      segments.push({ a: p.clone(), b: q.clone(), r1: d.r[i], r2: d.r[i + 1], k: 0.045 });
      p = q;
    }
    const axe = dir.clone();
    const dessus = Y.clone().addScaledVector(axe, -Y.dot(axe)).normalize();
    const cote = new Vector3().crossVectors(axe, dessus).normalize();
    ongles.push({ bout: p.clone(), axe, dessus, cote, rayon: d.r[3], longueur: d.L[2], demiAngle: 0.92 });
  }

  // pouce : part du bas de la paume, s’écarte vers −x et pointe vers l’avant
  {
    let dir = new Vector3(-0.78, -0.12, 0.62).normalize();
    let p = new Vector3(-0.3, -0.04, -0.22);
    const L = [0.34, 0.27, 0.22];
    const r = [0.125, 0.105, 0.095, 0.086];
    const flex = [-0.35, -0.3, -0.12];
    for (let i = 0; i < 3; i++) {
      dir = rotation(dir, Y, flex[i]).normalize();
      const q = p.clone().addScaledVector(dir, L[i]);
      segments.push({ a: p.clone(), b: q.clone(), r1: r[i], r2: r[i + 1], k: i === 0 ? 0.16 : 0.05 });
      p = q;
    }
    const axe = dir.clone();
    // l’ongle du pouce regarde vers le haut et légèrement vers l’extérieur
    let dessus = Y.clone().addScaledVector(axe, -Y.dot(axe)).normalize();
    dessus = rotation(dessus, axe, -0.6).normalize();
    const cote = new Vector3().crossVectors(axe, dessus).normalize();
    ongles.push({ bout: p.clone(), axe, dessus, cote, rayon: r[3], longueur: L[2], demiAngle: 0.95 });
  }

  return { segments, ongles };
}

// --- Champ de distance ---------------------------------------------------------------

function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/** Cône arrondi (Inigo Quilez). */
function sdRoundCone(px: number, py: number, pz: number, s: Segment) {
  const bax = s.b.x - s.a.x, bay = s.b.y - s.a.y, baz = s.b.z - s.a.z;
  const l2 = bax * bax + bay * bay + baz * baz;
  const rr = s.r1 - s.r2;
  const a2 = l2 - rr * rr;
  const il2 = 1 / l2;
  const pax = px - s.a.x, pay = py - s.a.y, paz = pz - s.a.z;
  const y = pax * bax + pay * bay + paz * baz;
  const z = y - l2;
  const xx = pax * l2 - bax * y, xy = pay * l2 - bay * y, xz = paz * l2 - baz * y;
  const x2 = xx * xx + xy * xy + xz * xz;
  const y2 = y * y * l2;
  const z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - s.r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - s.r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - s.r1;
}

function sdEllipsoide(px: number, py: number, pz: number, rx: number, ry: number, rz: number) {
  const k0 = Math.sqrt((px / rx) ** 2 + (py / ry) ** 2 + (pz / rz) ** 2);
  const k1 = Math.sqrt((px / (rx * rx)) ** 2 + (py / (ry * ry)) ** 2 + (pz / (rz * rz)) ** 2);
  return (k0 * (k0 - 1)) / Math.max(k1, 1e-6);
}

export function champ(main: Main) {
  const segs = main.segments;
  return (x: number, y: number, z: number) => {
    // paume : ellipsoïde aplati, dos légèrement bombé vers le poignet
    let d = sdEllipsoide(x + 0.01, y + 0.005 + z * 0.02, z + 0.02, 0.45, 0.13, 0.5);
    d = smin(d, sdEllipsoide(x + 0.04, y + 0.02, z + 0.42, 0.36, 0.14, 0.3), 0.2);
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      d = smin(d, sdRoundCone(x, y, z, s), s.k);
    }
    // aplatit légèrement la face palmaire (main posée)
    d = Math.max(d, -(y + 0.2));
    return d;
  };
}

// --- Pied --------------------------------------------------------------------------------

/**
 * Squelette du pied (posé à plat sur la plante, orteils vers +z, gros orteil côté −x).
 * La cheville part sous la serviette roulée : pas de jambe à modéliser.
 */
export function squelettePied(): Main {
  const segments: Segment[] = [];
  const ongles: RepereOngle[] = [];
  const Y = new Vector3(0, 1, 0);

  // départ de la jambe, caché dans la serviette
  segments.push({ a: new Vector3(0.03, 0.12, -0.95), b: new Vector3(0.03, 0.26, -1.08), r1: 0.21, r2: 0.19, k: 0.25 });

  const orteils = [
    { x: -0.25, y: -0.06, z: 0.36, L: [0.22, 0.17], r: [0.13, 0.122, 0.112], ecart: -0.06, flex: [0.02, 0.14], demi: 1.0 },
    { x: -0.06, y: -0.115, z: 0.4, L: [0.15, 0.09, 0.08], r: [0.074, 0.07, 0.066, 0.06], ecart: 0.02, flex: [-0.28, 0.42, 0.3], demi: 0.95 },
    { x: 0.09, y: -0.12, z: 0.35, L: [0.13, 0.085, 0.075], r: [0.07, 0.066, 0.062, 0.057], ecart: 0.08, flex: [-0.26, 0.42, 0.3], demi: 0.95 },
    { x: 0.21, y: -0.125, z: 0.27, L: [0.115, 0.075, 0.065], r: [0.066, 0.062, 0.058, 0.053], ecart: 0.15, flex: [-0.24, 0.42, 0.3], demi: 0.95 },
    { x: 0.31, y: -0.13, z: 0.17, L: [0.1, 0.065, 0.055], r: [0.062, 0.058, 0.054, 0.049], ecart: 0.24, flex: [-0.2, 0.4, 0.3], demi: 0.95 },
  ];

  for (const o of orteils) {
    let dir = new Vector3(Math.sin(o.ecart), 0, Math.cos(o.ecart)).normalize();
    let p = new Vector3(o.x, o.y, o.z);
    segments.push({ a: p.clone().addScaledVector(dir, -0.16), b: p.clone(), r1: o.r[0] * 1.1, r2: o.r[0], k: 0.1 });
    for (let i = 0; i < o.L.length; i++) {
      const cote = new Vector3().crossVectors(dir, Y).normalize();
      dir = rotation(dir, cote, -o.flex[i]).normalize();
      const q = p.clone().addScaledVector(dir, o.L[i]);
      segments.push({ a: p.clone(), b: q.clone(), r1: o.r[i], r2: o.r[i + 1], k: 0.035 });
      p = q;
    }
    const axe = dir.clone();
    const dessus = Y.clone().addScaledVector(axe, -Y.dot(axe)).normalize();
    const cote = new Vector3().crossVectors(axe, dessus).normalize();
    const rayon = o.r[o.r.length - 1];
    ongles.push({ bout: p.clone(), axe, dessus, cote, rayon, longueur: o.L[o.L.length - 1] * (o.L.length === 2 ? 0.72 : 1), demiAngle: o.demi });
  }

  return { segments, ongles };
}

export function champPied(pied: Main) {
  const segs = pied.segments;
  return (x: number, y: number, z: number) => {
    // avant-pied large, cou-de-pied bombé, talon arrondi
    let d = sdEllipsoide(x + 0.0, y + 0.06, z - 0.08, 0.43, 0.15, 0.46);
    d = smin(d, sdEllipsoide(x - 0.05, y - 0.0, z + 0.5, 0.36, 0.22, 0.58), 0.28);
    d = smin(d, sdEllipsoide(x - 0.04, y - 0.01, z + 1.1, 0.27, 0.23, 0.3), 0.25);
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      d = smin(d, sdRoundCone(x, y, z, s), s.k);
    }
    // plante posée à plat
    d = Math.max(d, -(y + 0.2));
    return d;
  };
}

// --- Surface nets ----------------------------------------------------------------------

const ARETES = [
  [0, 1], [2, 3], [4, 5], [6, 7],
  [0, 2], [1, 3], [4, 6], [5, 7],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

export function maillage(
  f: (x: number, y: number, z: number) => number,
  min: Vector3,
  max: Vector3,
  pas: number,
): BufferGeometry {
  const nx = Math.ceil((max.x - min.x) / pas);
  const ny = Math.ceil((max.y - min.y) / pas);
  const nz = Math.ceil((max.z - min.z) / pas);
  const NX = nx + 1, NY = ny + 1, NZ = nz + 1;
  const val = new Float32Array(NX * NY * NZ);
  const id = (i: number, j: number, k: number) => i + NX * (j + NY * k);
  for (let k = 0; k < NZ; k++)
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) val[id(i, j, k)] = f(min.x + i * pas, min.y + j * pas, min.z + k * pas);

  const cellule = new Int32Array(nx * ny * nz).fill(-1);
  const cid = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const pos: number[] = [];
  const coin = new Float32Array(8);
  const cx = [0, 1, 0, 1, 0, 1, 0, 1], cy = [0, 0, 1, 1, 0, 0, 1, 1], cz = [0, 0, 0, 0, 1, 1, 1, 1];

  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        let masque = 0;
        for (let c = 0; c < 8; c++) {
          coin[c] = val[id(i + cx[c], j + cy[c], k + cz[c])];
          if (coin[c] < 0) masque |= 1 << c;
        }
        if (masque === 0 || masque === 255) continue;
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (const [a, b] of ARETES) {
          const va = coin[a], vb = coin[b];
          if (va < 0 === vb < 0) continue;
          const t = va / (va - vb);
          sx += cx[a] + (cx[b] - cx[a]) * t;
          sy += cy[a] + (cy[b] - cy[a]) * t;
          sz += cz[a] + (cz[b] - cz[a]) * t;
          n++;
        }
        cellule[cid(i, j, k)] = pos.length / 3;
        pos.push(min.x + (i + sx / n) * pas, min.y + (j + sy / n) * pas, min.z + (k + sz / n) * pas);
      }

  const index: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, inverse: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (inverse) index.push(a, c, b, a, d, c);
    else index.push(a, b, c, a, c, d);
  };
  for (let k = 0; k < NZ; k++)
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const v0 = val[id(i, j, k)];
        const dedans = v0 < 0;
        if (i < nx && j > 0 && k > 0 && j < ny && k < nz && dedans !== val[id(i + 1, j, k)] < 0)
          quad(cellule[cid(i, j, k)], cellule[cid(i, j - 1, k)], cellule[cid(i, j - 1, k - 1)], cellule[cid(i, j, k - 1)], dedans);
        if (j < ny && i > 0 && k > 0 && i < nx && k < nz && dedans !== val[id(i, j + 1, k)] < 0)
          quad(cellule[cid(i, j, k)], cellule[cid(i, j, k - 1)], cellule[cid(i - 1, j, k - 1)], cellule[cid(i - 1, j, k)], dedans);
        if (k < nz && i > 0 && j > 0 && i < nx && j < ny && dedans !== val[id(i, j, k + 1)] < 0)
          quad(cellule[cid(i, j, k)], cellule[cid(i - 1, j, k)], cellule[cid(i - 1, j - 1, k)], cellule[cid(i, j - 1, k)], dedans);
      }

  // normales lisses : gradient du champ
  const nor = new Float32Array(pos.length);
  const e = pas * 0.5;
  for (let v = 0; v < pos.length; v += 3) {
    const x = pos[v], y = pos[v + 1], z = pos[v + 2];
    const gx = f(x + e, y, z) - f(x - e, y, z);
    const gy = f(x, y + e, z) - f(x, y - e, z);
    const gz = f(x, y, z + e) - f(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1;
    nor[v] = gx / l;
    nor[v + 1] = gy / l;
    nor[v + 2] = gz / l;
  }

  // orientation des faces cohérente avec les normales
  if (index.length >= 3) {
    const [a, b, c] = index;
    const ab = new Vector3(pos[b * 3] - pos[a * 3], pos[b * 3 + 1] - pos[a * 3 + 1], pos[b * 3 + 2] - pos[a * 3 + 2]);
    const ac = new Vector3(pos[c * 3] - pos[a * 3], pos[c * 3 + 1] - pos[a * 3 + 1], pos[c * 3 + 2] - pos[a * 3 + 2]);
    const fn = new Vector3().crossVectors(ab, ac);
    if (fn.x * nor[a * 3] + fn.y * nor[a * 3 + 1] + fn.z * nor[a * 3 + 2] < 0) {
      for (let t = 0; t < index.length; t += 3) {
        const tmp = index[t + 1];
        index[t + 1] = index[t + 2];
        index[t + 2] = tmp;
      }
    }
  }

  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(nor, 3));
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
}

// --- Ongles ---------------------------------------------------------------------------

/** Point de la surface de l’ongle : u ∈ [−1, 1] en travers, v ∈ [0, 1] de la cuticule au bord libre. */
export function pointOngle(o: RepereOngle, u: number, v: number, decalage = 0.011) {
  const debut = -o.longueur * 0.66;
  const fin = o.rayon * 0.55;
  const a = debut + (fin - debut) * v;
  // le bord libre dépasse le bout du doigt sans suivre sa courbure
  const R = o.rayon + decalage;
  let largeur = 1;
  if (v < 0.14) largeur = Math.sqrt(Math.max(0, 1 - ((0.14 - v) / 0.14) ** 2));
  else if (v > 0.8) largeur = Math.sqrt(Math.max(0, 1 - ((v - 0.8) / 0.2) ** 2)) * 0.98 + 0.02;
  const th = u * o.demiAngle * Math.max(0.0001, largeur);
  const nrm = o.dessus.clone().multiplyScalar(Math.cos(th)).addScaledVector(o.cote, Math.sin(th));
  const p = o.bout.clone().addScaledVector(o.axe, a).addScaledVector(nrm, R);
  return { p, n: nrm };
}

export function geometrieOngle(o: RepereOngle, nu = 18, nv = 26) {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  for (let j = 0; j <= nv; j++) {
    const v = j / nv;
    for (let i = 0; i <= nu; i++) {
      const u = (i / nu) * 2 - 1;
      const { p, n } = pointOngle(o, u, v);
      // bombé léger de la laque
      p.addScaledVector(n, 0.006 * (1 - u * u) * Math.sin(Math.PI * Math.min(1, v * 1.1)));
      pos.push(p.x, p.y, p.z);
      nor.push(n.x, n.y, n.z);
      uv.push(u, v);
    }
  }
  const index: number[] = [];
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + nu + 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
