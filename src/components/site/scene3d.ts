import type * as T from "three";

/**
 * Scène 3D d'un site publié : un objet du métier du commerce (ciseaux, assiette, marteau…),
 * modélisé ici même, posé à droite de l'en-tête. Il tourne lentement, suit le curseur et
 * s'anime au défilement. Le choix de l'objet dépend de l'activité ; ses couleurs, de celles du site.
 * La bibliothèque 3D n'est chargée qu'ici, après le premier affichage ; tout s'arrête hors écran.
 */

type Three = typeof T;
interface Kit {
  THREE: Three;
  /** Matières partagées : métal poli, céramique, verre, bois, couleur du site (mate et brillante), sombre. */
  m: Record<"metal" | "ceramic" | "glass" | "wood" | "accent" | "accentGloss" | "dark" | "light", T.Material>;
  accent: T.Color;
}
/** Un objet du métier : le groupe à afficher, et de quoi l'animer (t : temps en secondes, s : défilement de 0 à 1). */
interface Model {
  group: T.Group;
  tick?: (t: number, s: number) => void;
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/* ───────── Outils de modelage ───────── */

/** Solide de révolution à partir d'un profil [rayon, hauteur]. */
function lathe({ THREE }: Kit, profile: [number, number][], material: T.Material, segments = 64) {
  return new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), segments), material);
}
/** Forme plate épaissie à partir d'un contour [x, y]. */
function extrude({ THREE }: Kit, points: [number, number][], depth: number, material: T.Material, holes: [number, number, number][] = []) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [x, y, r] of holes) {
    const hole = new THREE.Path();
    hole.absarc(x, y, r, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: depth * 0.25, bevelSize: depth * 0.25, bevelSegments: 3, curveSegments: 24 });
  g.translate(0, 0, -depth / 2);
  return new THREE.Mesh(g, material);
}
function box({ THREE }: Kit, w: number, h: number, d: number, material: T.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  return mesh;
}
function cyl({ THREE }: Kit, top: number, bottom: number, h: number, material: T.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, 48), material);
  mesh.position.set(x, y, z);
  return mesh;
}

/* ───────── Restauration ───────── */

/** Assiette dressée : assiette en céramique au liseré de la couleur du site, fourchette et couteau. */
function plateSet(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  g.add(lathe(k, [[0, 0], [0.75, 0], [0.82, 0.03], [1.25, 0.12], [1.3, 0.16], [1.24, 0.17], [0.8, 0.08], [0, 0.06]], m.ceramic));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.022, 12, 96), m.accentGloss);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.165;
  g.add(rim);
  // Couteau à droite.
  const knife = extrude(k, [[-0.07, -0.95], [0.07, -0.95], [0.07, -0.1], [0.1, 0], [0.1, 0.8], [0.02, 0.98], [-0.07, 0.85]], 0.03, m.metal);
  knife.rotation.x = -Math.PI / 2;
  knife.position.set(1.62, 0.03, 0);
  g.add(knife);
  // Fourchette à gauche : manche, col et quatre dents.
  const fork = new THREE.Group();
  fork.add(extrude(k, [[-0.06, -0.95], [0.06, -0.95], [0.045, 0.2], [0.16, 0.42], [0.16, 0.55], [-0.16, 0.55], [-0.16, 0.42], [-0.045, 0.2]], 0.03, m.metal));
  for (let i = 0; i < 4; i++) fork.add(extrude(k, [[-0.022, 0.55], [0.022, 0.55], [0.015, 0.98], [-0.015, 0.98]], 0.03, m.metal).translateX(-0.126 + i * 0.084));
  fork.rotation.x = -Math.PI / 2;
  fork.position.set(-1.62, 0.03, 0);
  g.add(fork);
  // L'ensemble est présenté de trois quarts, comme une table vue par le convive.
  g.rotation.x = 0.95;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Verre de vin : pied, jambe, calice en verre, vin à mi-hauteur. */
function wineGlass(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  g.add(lathe(k, [[0, 0], [0.55, 0], [0.55, 0.03], [0.1, 0.07], [0.045, 0.14], [0.04, 1.1], [0.12, 1.22], [0.55, 1.6], [0.66, 2.05], [0.6, 2.65], [0.57, 2.65], [0.63, 2.05], [0.52, 1.63], [0.1, 1.27], [0, 1.26]], m.glass));
  const wine = lathe(k, [[0, 1.3], [0.1, 1.31], [0.5, 1.66], [0.6, 2.0], [0, 2.0]], new THREE.MeshPhysicalMaterial({ color: "#5c0f25", roughness: 0.1, transmission: 0.35, thickness: 0.8 }));
  g.add(wine);
  g.position.y = -1.3;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Tasse de café sur sa soucoupe, avec une petite cuillère. */
function coffeeCup(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  g.add(lathe(k, [[0, 0], [1.05, 0], [1.2, 0.08], [1.25, 0.13], [1.18, 0.14], [0.5, 0.06], [0, 0.06]], m.ceramic));
  g.add(lathe(k, [[0, 0.06], [0.42, 0.06], [0.5, 0.14], [0.68, 0.78], [0.7, 0.86], [0.64, 0.86], [0.6, 0.78], [0.44, 0.2], [0, 0.18]], m.accentGloss));
  const coffee = cyl(k, 0.615, 0.615, 0.02, new THREE.MeshPhysicalMaterial({ color: "#2a160c", roughness: 0.15, clearcoat: 1 }), 0, 0.74, 0);
  g.add(coffee);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 16, 48, Math.PI * 1.25), m.accentGloss);
  handle.position.set(0.72, 0.46, 0);
  handle.rotation.z = -Math.PI * 0.62;
  g.add(handle);
  const spoon = new THREE.Group();
  spoon.add(extrude(k, [[-0.035, -0.6], [0.035, -0.6], [0.03, 0.2], [-0.03, 0.2]], 0.025, m.metal));
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 16), m.metal);
  bowl.scale.set(1, 1.5, 0.3);
  bowl.position.y = 0.36;
  spoon.add(bowl);
  spoon.rotation.set(-Math.PI / 2, 0, 0.5);
  spoon.position.set(-0.85, 0.16, 0.25);
  g.add(spoon);
  g.rotation.x = 0.55;
  g.position.y = -0.35;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Pizza : pâte, sauce, mozzarella, basilic ; une part légèrement écartée. */
function pizza(k: Kit): Model {
  const { THREE } = k;
  const g = new THREE.Group();
  const crust = new THREE.MeshStandardMaterial({ color: "#d9a05b", roughness: 0.85 });
  const sauce = new THREE.MeshStandardMaterial({ color: "#b3261e", roughness: 0.6 });
  const cheese = new THREE.MeshStandardMaterial({ color: "#f6ecd2", roughness: 0.5 });
  const basil = new THREE.MeshStandardMaterial({ color: "#2f7d32", roughness: 0.6 });
  const slice = (from: number, to: number) => {
    const s = new THREE.Group();
    s.add(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.1, 48, 1, false, from, to - from), crust));
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.03, 48, 1, false, from + 0.02, to - from - 0.04), sauce);
    top.position.y = 0.06;
    s.add(top);
    const n = Math.max(2, Math.round((to - from) * 2.2));
    for (let i = 0; i < n; i++) {
      const a = from + ((i + 0.5) / n) * (to - from);
      const r = 0.38 + ((i * 37) % 10) / 16;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.035, 20), cheese);
      c.position.set(Math.sin(a) * r, 0.085, Math.cos(a) * r);
      s.add(c);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), basil);
      b.scale.set(1.5, 0.15, 0.9);
      b.position.set(Math.sin(a + 0.25) * (r + 0.28), 0.1, Math.cos(a + 0.25) * (r + 0.28));
      b.rotation.y = a;
      s.add(b);
    }
    return s;
  };
  g.add(slice(0.75, Math.PI * 2));
  const cut = slice(0, 0.75);
  g.add(cut);
  g.rotation.x = 0.9;
  const holder = new THREE.Group();
  holder.add(g);
  // La part se détache quand on défile.
  return { group: holder, tick: (_t, s) => cut.position.set(Math.sin(0.375) * (0.18 + s * 0.9), 0, Math.cos(0.375) * (0.18 + s * 0.9)) };
}

/** Miche de pain entaillée, pour une boulangerie. */
function bread(k: Kit): Model {
  const { THREE } = k;
  const g = new THREE.Group();
  const crust = new THREE.MeshStandardMaterial({ color: "#c98a45", roughness: 0.8 });
  const loaf = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), crust);
  loaf.scale.set(1.5, 0.72, 0.95);
  g.add(loaf);
  const flour = new THREE.MeshStandardMaterial({ color: "#f1dcb4", roughness: 0.9 });
  for (let i = -1; i <= 1; i++) {
    const cut = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 10, 32, Math.PI * 0.7), flour);
    cut.position.set(i * 0.55, 0.42, 0);
    cut.rotation.set(Math.PI / 2, 0, Math.PI * 0.15);
    cut.rotation.order = "YXZ";
    cut.rotation.y = 0.5;
    g.add(cut);
  }
  g.rotation.set(0.4, -0.3, 0.1);
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Burger : pains, steak, fromage, tomate, salade, graines de sésame. Pour un snack ou un fast-food. */
function burger(k: Kit): Model {
  const { THREE } = k;
  const g = new THREE.Group();
  const bun = new THREE.MeshStandardMaterial({ color: "#d6923f", roughness: 0.7 });
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bun);
  bottom.scale.set(1, 0.45, 1);
  bottom.position.y = -0.38;
  g.add(bottom, cyl(k, 1, 1, 0.06, bun, 0, -0.4, 0));
  const salad = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.13, 8, 14), new THREE.MeshStandardMaterial({ color: "#4f9d3a", roughness: 0.6, flatShading: true }));
  salad.rotation.x = Math.PI / 2;
  salad.position.y = -0.3;
  g.add(salad);
  g.add(cyl(k, 0.98, 0.98, 0.26, new THREE.MeshStandardMaterial({ color: "#4a2a1a", roughness: 0.9 }), 0, -0.12, 0));
  const cheese = box(k, 1.75, 0.05, 1.75, new THREE.MeshStandardMaterial({ color: "#f2b632", roughness: 0.45 }), 0, 0.04, 0);
  cheese.rotation.y = Math.PI / 4;
  g.add(cheese);
  g.add(cyl(k, 0.9, 0.9, 0.1, new THREE.MeshStandardMaterial({ color: "#c8362b", roughness: 0.5 }), 0, 0.13, 0));
  const top = new THREE.Mesh(new THREE.SphereGeometry(1.04, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), bun);
  top.scale.set(1, 0.72, 1);
  top.position.y = 0.2;
  g.add(top, cyl(k, 1.04, 1.04, 0.04, bun, 0, 0.2, 0));
  const seed = new THREE.MeshStandardMaterial({ color: "#f4e6c2", roughness: 0.6 });
  for (let i = 0; i < 22; i++) {
    const a = i * 2.39996;
    const rr = 0.18 + (i / 22) * 0.62;
    const sesame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), seed);
    sesame.scale.set(1, 0.5, 1.7);
    const y = Math.sqrt(Math.max(0, 1 - (rr / 1.04) ** 2)) * 1.04 * 0.72;
    sesame.position.set(Math.cos(a) * rr, 0.2 + y, Math.sin(a) * rr);
    sesame.rotation.y = a;
    g.add(sesame);
  }
  g.rotation.x = 0.35;
  const holder = new THREE.Group();
  holder.add(g);
  // Le pain du dessus se soulève quand on défile.
  return { group: holder, tick: (_t, s) => (top.position.y = 0.2 + s * 1.2) };
}

/* ───────── Coiffure et beauté ───────── */

/** Produits de beauté : pot de crème, flacon de vernis et rouge à lèvres, aux couleurs du site. Pour un institut. */
function cosmetics(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  // Pot de crème.
  g.add(lathe(k, [[0, 0], [0.7, 0], [0.78, 0.08], [0.78, 0.55], [0.72, 0.6], [0, 0.6]], m.ceramic).translateX(-0.7).translateY(-0.9));
  g.add(lathe(k, [[0, 0.6], [0.8, 0.6], [0.82, 0.66], [0.82, 0.9], [0.76, 0.96], [0, 0.96]], m.accentGloss).translateX(-0.7).translateY(-0.9));
  // Flacon de vernis : verre teinté, bouchon noir.
  const polish = new THREE.MeshPhysicalMaterial({ color: k.accent, roughness: 0.05, clearcoat: 1, transmission: 0.25, thickness: 0.6 });
  g.add(lathe(k, [[0, 0], [0.34, 0], [0.42, 0.1], [0.42, 0.62], [0.3, 0.82], [0.14, 0.9], [0.14, 1.0], [0, 1.0]], polish).translateX(0.55).translateY(-0.9));
  g.add(cyl(k, 0.13, 0.16, 0.85, m.dark, 0.55, 0.5, 0));
  // Rouge à lèvres : étui en métal, raisin taillé en biseau.
  g.add(cyl(k, 0.19, 0.19, 0.75, m.metal, 1.35, -0.52, 0.2), cyl(k, 0.16, 0.16, 0.22, m.dark, 1.35, -0.04, 0.2));
  const stick = cyl(k, 0.13, 0.13, 0.5, new THREE.MeshPhysicalMaterial({ color: k.accent, roughness: 0.3, clearcoat: 0.6 }), 1.35, 0.3, 0.2);
  g.add(stick);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.13, 0.22, 32), stick.material);
  tip.position.set(1.4, 0.64, 0.2);
  tip.rotation.z = -0.35;
  g.add(tip);
  g.position.set(-0.3, 0.2, 0);
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Ciseaux de coiffeur : deux lames croisées à anneaux, qui s'ouvrent et se ferment. */
function scissors(k: Kit): Model {
  const { THREE, m } = k;
  const blade = (ring: T.Material) => {
    const b = new THREE.Group();
    b.add(extrude(k, [[-0.07, 0], [0.07, 0], [0.09, 0.3], [0.03, 1.9], [-0.02, 1.95], [-0.09, 0.3]], 0.035, m.metal));
    b.add(extrude(k, [[-0.05, 0], [0.05, 0], [0.16, -0.75], [0.06, -0.8]], 0.045, m.metal));
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.055, 16, 48), ring);
    loop.position.set(0.3, -1.02, 0);
    b.add(loop);
    return b;
  };
  const a = blade(m.accentGloss);
  const b = blade(m.accentGloss);
  b.scale.x = -1;
  b.position.z = 0.05;
  const g = new THREE.Group();
  g.add(a, b, cyl(k, 0.07, 0.07, 0.14, m.dark).rotateX(Math.PI / 2));
  g.position.y = -0.35;
  g.rotation.z = -0.35;
  const holder = new THREE.Group();
  holder.add(g);
  return {
    group: holder,
    tick: (t, s) => {
      // Un coup de ciseaux de temps en temps, et à chaque défilement.
      const snip = Math.max(0, Math.sin(t * 1.3)) ** 6 * 0.22 + Math.abs(Math.sin(s * 9)) * 0.25;
      a.rotation.z = 0.16 + snip;
      b.rotation.z = -0.16 - snip;
    },
  };
}

/** Enseigne de barbier : cylindre aux rayures qui tournent, coiffes en métal. */
function barberPole(k: Kit): Model {
  const { THREE, m, accent } = k;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d");
  if (c) {
    c.fillStyle = "#f7f4ee";
    c.fillRect(0, 0, 256, 256);
    const stripe = (color: string, off: number) => {
      c.fillStyle = color;
      for (let i = -2; i < 4; i++) {
        c.beginPath();
        c.moveTo(i * 128 + off, 256);
        c.lineTo(i * 128 + off + 40, 256);
        c.lineTo(i * 128 + off + 40 + 256, 0);
        c.lineTo(i * 128 + off + 256, 0);
        c.fill();
      }
    };
    stripe(`#${accent.getHexString()}`, 0);
    stripe("#1f2a44", 64);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.3, 64, 1, true), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.12, clearcoat: 1 })));
  for (const y of [1.2, -1.2]) {
    g.add(cyl(k, 0.5, 0.5, 0.16, m.metal, 0, y, 0));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.44, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m.metal);
    cap.position.y = y + (y > 0 ? 0.08 : -0.08);
    if (y < 0) cap.rotation.x = Math.PI;
    g.add(cap);
  }
  g.rotation.z = 0.12;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder, tick: (t) => (tex.offset.y = -t * 0.18) };
}

/** Peigne de coiffeur : dos et rangée de dents. */
function comb(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  g.add(box(k, 2.6, 0.24, 0.07, m.accentGloss, 0, 0.42, 0));
  for (let i = 0; i < 34; i++) g.add(box(k, i < 16 ? 0.035 : 0.022, 0.72, 0.05, m.accentGloss, -1.24 + i * 0.075, -0.02, 0));
  g.rotation.z = 0.4;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/* ───────── Artisans ───────── */

/** Marteau : manche en bois, tête et panne en acier. */
function hammer(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  g.add(cyl(k, 0.1, 0.12, 2.3, m.wood, 0, -0.35, 0));
  g.add(cyl(k, 0.13, 0.13, 0.5, m.accent, 0, -1.3, 0));
  g.add(box(k, 0.95, 0.36, 0.36, m.metal, 0.08, 0.92, 0));
  g.add(cyl(k, 0.2, 0.2, 0.2, m.metal, 0.62, 0.92, 0).rotateZ(Math.PI / 2));
  const claw = extrude(k, [[0, -0.16], [0, 0.16], [-0.55, 0.2], [-0.72, 0.02], [-0.5, 0.06]], 0.24, m.metal);
  claw.position.set(-0.36, 0.92, 0);
  g.add(claw);
  g.rotation.z = -0.45;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Clé plate : deux mâchoires ouvertes reliées par un manche. */
function wrench(k: Kit): Model {
  const { THREE, m } = k;
  const jaw = (y: number, flip: number) => {
    const j = extrude(k, [[-0.36, 0], [-0.3, 0.34], [-0.13, 0.5], [-0.13, 0.16], [0.13, 0.16], [0.13, 0.5], [0.3, 0.34], [0.36, 0], [0.16, -0.28], [-0.16, -0.28]], 0.09, m.metal);
    j.position.y = y;
    j.scale.y = flip;
    j.rotation.z = flip * 0.25;
    return j;
  };
  const g = new THREE.Group();
  g.add(box(k, 0.3, 2.1, 0.07, m.metal), jaw(1.25, 1), jaw(-1.25, -1));
  g.rotation.z = 0.6;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Rouleau de peinture chargé de la couleur du site. */
function paintRoller(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  const roll = cyl(k, 0.34, 0.34, 1.9, new THREE.MeshStandardMaterial({ color: k.accent, roughness: 0.95 }), 0, 0.9, 0);
  roll.rotation.z = Math.PI / 2;
  g.add(roll);
  const wire = (pts: [number, number, number][]) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, "catmullrom", 0.01);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.045, 12), m.metal);
  };
  g.add(wire([[-0.95, 0.9, 0], [1.25, 0.9, 0], [1.25, 0.15, 0], [0, 0.15, 0], [0, -0.55, 0]]));
  g.add(cyl(k, 0.13, 0.11, 1.05, m.dark, 0, -1.05, 0));
  g.rotation.z = 0.3;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder, tick: (t) => (roll.rotation.x = t * 0.8) };
}

/** Ampoule allumée, pour un électricien. */
function bulb(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  g.add(lathe(k, [[0, 1.55], [0.4, 1.5], [0.72, 1.2], [0.82, 0.8], [0.72, 0.38], [0.42, 0.02], [0.34, -0.25], [0.3, -0.25]], m.glass));
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 10, 40), m.metal);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.33 - i * 0.1;
    g.add(ring);
  }
  g.add(cyl(k, 0.3, 0.14, 0.2, m.dark, 0, -0.82, 0));
  const glow = new THREE.MeshBasicMaterial({ color: "#ffd27a" });
  const filament = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 40), glow);
  filament.position.y = 0.75;
  g.add(filament, cyl(k, 0.012, 0.012, 0.9, glow, -0.14, 0.3, 0), cyl(k, 0.012, 0.012, 0.9, glow, 0.14, 0.3, 0));
  const lamp = new THREE.PointLight("#ffcc66", 14, 8);
  lamp.position.y = 0.75;
  g.add(lamp);
  g.position.y = -0.3;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder, tick: (t) => (lamp.intensity = 12 + Math.sin(t * 2.2) * 3) };
}

/** Robinet et son volant, pour un plombier. */
function faucet(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  g.add(cyl(k, 0.2, 0.2, 1.5, m.metal, 0, -0.45, 0), cyl(k, 0.34, 0.34, 0.12, m.metal, 0, -1.2, 0));
  const spout = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.15, 20, 48, Math.PI), m.metal);
  spout.position.set(0.62, 0.3, 0);
  g.add(spout, cyl(k, 0.17, 0.17, 0.16, m.metal, 1.24, 0.24, 0));
  const wheel = new THREE.Group();
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.06, 14, 48), m.accentGloss));
  for (let i = 0; i < 3; i++) wheel.add(box(k, 0.8, 0.07, 0.07, m.accentGloss).rotateZ((i * Math.PI) / 3));
  wheel.rotation.x = Math.PI / 2;
  wheel.position.y = 1.0;
  g.add(wheel, cyl(k, 0.07, 0.07, 0.6, m.metal, 0, 0.65, 0));
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder, tick: (t, s) => (wheel.rotation.z = Math.sin(t * 0.6) * 0.5 + s * 5) };
}

/** Clé de serrure, pour un serrurier. */
function doorKey(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  const head = extrude(k, Array.from({ length: 40 }, (_, i) => [Math.cos((i / 40) * 6.283) * 0.62, 1.15 + Math.sin((i / 40) * 6.283) * 0.62] as [number, number]), 0.12, m.metal, [[0, 1.15, 0.26]]);
  g.add(head);
  g.add(extrude(k, [[-0.1, 0.6], [0.1, 0.6], [0.1, -0.5], [0.42, -0.5], [0.42, -0.72], [0.1, -0.72], [0.1, -0.9], [0.34, -0.9], [0.34, -1.12], [0.1, -1.12], [0.1, -1.3], [-0.1, -1.3]], 0.1, m.metal));
  g.rotation.z = -0.5;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Scie égoïne, pour un menuisier. */
function saw(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  const teeth: [number, number][] = [];
  for (let i = 0; i <= 22; i++) teeth.push([-1.5 + i * 0.105, -0.3 - (i % 2 ? 0.07 : 0)]);
  g.add(extrude(k, [[-1.5, 0.12], [0.85, 0.4], [0.85, -0.3], ...teeth.reverse()], 0.02, m.metal));
  g.add(extrude(k, [[0.8, 0.5], [1.5, 0.55], [1.7, 0.1], [1.6, -0.5], [0.8, -0.4]], 0.12, m.wood, [[1.25, 0.03, 0.2]]));
  g.rotation.z = 0.35;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Briques montées et truelle, pour un maçon. */
function bricks(k: Kit): Model {
  const { THREE, m } = k;
  const g = new THREE.Group();
  const clay = new THREE.MeshStandardMaterial({ color: "#b5553c", roughness: 0.9 });
  for (let row = 0; row < 3; row++) for (let i = 0; i < 2 + (row % 2); i++) g.add(box(k, 0.9, 0.3, 0.42, clay, -0.7 + i * 0.96 - (row % 2 ? 0.48 : 0) + 0.24, -0.5 + row * 0.34, 0));
  const trowel = new THREE.Group();
  trowel.add(extrude(k, [[0, 0.75], [0.36, 0], [0, -0.2], [-0.36, 0]], 0.02, m.metal), cyl(k, 0.07, 0.08, 0.6, m.wood, 0, -0.55, 0.12));
  trowel.position.set(0.5, 0.95, 0.1);
  trowel.rotation.set(0.9, 0, -0.7);
  g.add(trowel);
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** Sécateur ouvert et feuille, pour un paysagiste ou un fleuriste. */
function leaf(k: Kit): Model {
  const { THREE } = k;
  const g = new THREE.Group();
  const green = new THREE.MeshPhysicalMaterial({ color: "#3c7d3a", roughness: 0.45, clearcoat: 0.4, side: THREE.DoubleSide });
  const pts: [number, number][] = [];
  for (let i = 0; i <= 24; i++) pts.push([Math.sin((i / 24) * Math.PI) * 0.62 * (1 - (i / 24) * 0.25), -1.1 + (i / 24) * 2.3]);
  for (let i = 24; i >= 0; i--) pts.push([-Math.sin((i / 24) * Math.PI) * 0.62 * (1 - (i / 24) * 0.25), -1.1 + (i / 24) * 2.3]);
  g.add(extrude(k, pts, 0.03, green), cyl(k, 0.03, 0.045, 2.9, new THREE.MeshStandardMaterial({ color: "#2c5a2b", roughness: 0.7 }), 0, -0.3, 0.02));
  g.rotation.z = 0.5;
  const holder = new THREE.Group();
  holder.add(g);
  return { group: holder };
}

/** L'objet principal et l'objet secondaire d'un commerce, d'après son activité. */
function pick(activity: string, template: string): [(k: Kit) => Model, ((k: Kit) => Model) | null] {
  const a = norm(activity);
  const rules: [RegExp, (k: Kit) => Model, ((k: Kit) => Model) | null][] = [
    [/barb/, barberPole, scissors],
    [/esthet|beaute|institut|ongl|manucur|soin|spa\b/, cosmetics, null],
    [/coiff|hair|salon/, scissors, comb],
    [/snack|burger|fast|kebab|tacos|sandwich|friterie/, burger, null],
    [/pizz/, pizza, wineGlass],
    [/boulang|patiss|pain/, bread, coffeeCup],
    [/cafe|coffee|salon de the|brunch/, coffeeCup, null],
    [/bar a vin|cave|vign|oenolog/, wineGlass, null],
    [/restau|bistro|brasser|bouchon|cuisine|table|crep|burger|traiteur|sushi|asiat/, plateSet, wineGlass],
    [/electric/, bulb, null],
    [/plomb|chauffag|sanitaire/, faucet, wrench],
    [/peint|decor/, paintRoller, null],
    [/serrur/, doorKey, null],
    [/menuis|ebenist|charpent|bois/, saw, hammer],
    [/macon|carrel|couvr|gros oeuvre/, bricks, null],
    [/paysag|jardin|fleur/, leaf, null],
    [/garage|mecan|auto|moto/, wrench, null],
  ];
  const hit = rules.find(([re]) => re.test(a));
  if (hit) return [hit[1], hit[2]];
  return template === "restaurant" ? [plateSet, wineGlass] : template === "coiffure" ? [scissors, comb] : [hammer, wrench];
}

export async function mountScene(canvas: HTMLCanvasElement, o: { accent: string; seed: number; activity: string; template: string }): Promise<() => void> {
  const [THREE, { RoomEnvironment }] = await Promise.all([import("three"), import("three/examples/jsm/environments/RoomEnvironment.js")]);
  let renderer: T.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    // WebGL indisponible : le site reste tel quel, sans la scène.
    return () => undefined;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  // Un éclairage de studio : c'est lui qui donne leurs reflets au métal, au verre et à la céramique.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const key = new THREE.DirectionalLight("#ffffff", 1.6);
  key.position.set(3, 6, 7);
  scene.add(key);

  const accent = new THREE.Color(o.accent);
  // La graine du site décide de la teinte du métal, de la pose de l'objet et de sa taille.
  const r = ((o.seed ^ 0x3d4d51cb) >>> 0) / 4294967296;
  const r2 = ((Math.imul(o.seed, 2654435761) ^ 0x51ed) >>> 0) / 4294967296;
  const metalTint = ["#e8e6e1", "#e6d3a8", "#d8c0b0", "#cfd6de"][Math.floor(r * 4)];
  const kit: Kit = {
    THREE,
    accent,
    m: {
      metal: new THREE.MeshPhysicalMaterial({ color: metalTint, metalness: 1, roughness: 0.16 + r2 * 0.14 }),
      ceramic: new THREE.MeshPhysicalMaterial({ color: "#f7f3ea", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, metalness: 0, transmission: 1, thickness: 0.35, ior: 1.5, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
      wood: new THREE.MeshStandardMaterial({ color: "#a8743f", roughness: 0.7 }),
      accent: new THREE.MeshStandardMaterial({ color: accent, roughness: 0.6 }),
      accentGloss: new THREE.MeshPhysicalMaterial({ color: accent, roughness: 0.2, clearcoat: 1, metalness: 0.1 }),
      dark: new THREE.MeshStandardMaterial({ color: "#1c1d21", roughness: 0.5, metalness: 0.4 }),
      light: new THREE.MeshStandardMaterial({ color: accent.clone().lerp(new THREE.Color("#ffffff"), 0.6), roughness: 0.5 }),
    },
  };

  const [mainOf, secondOf] = pick(o.activity, o.template);
  const main = mainOf(kit);
  // L'objet principal, à droite ; un second, plus petit et plus loin, seulement s'il complète le premier.
  const stage = new THREE.Group();
  main.group.scale.setScalar(1.05 + r2 * 0.25);
  stage.add(main.group);
  let second: Model | null = null;
  if (secondOf && r < 0.7) {
    second = secondOf(kit);
    second.group.scale.setScalar(0.5);
    second.group.position.set(-1.9 + r * 0.6, -1.55, -1.2);
    stage.add(second.group);
  }
  scene.add(stage);
  const pose = (r - 0.5) * 0.7;

  let w = 0;
  let h = 0;
  const size = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = w < 768;
    camera.position.set(0, 0, narrow ? 15 : 11);
    camera.updateProjectionMatrix();
    // À droite sur grand écran (le texte est à gauche ou au centre) ; en haut à droite, plus petit, sur téléphone.
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const halfW = halfH * camera.aspect;
    stage.position.set(narrow ? halfW * 0.6 : halfW * 0.78, narrow ? halfH * 0.56 : halfH * 0.36, 0);
    stage.scale.setScalar(narrow ? 0.42 : 0.6);
  };
  size();

  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  const move = (e: PointerEvent) => {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("resize", size);

  let raf = 0;
  let last = performance.now();
  let time = 0;
  const baseY = () => stage.position.y;
  let y0 = baseY();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const scroll = window.scrollY / Math.max(1, h);
    // Hors de l'en-tête : plus rien à dessiner.
    if (scroll > 1.05 || !w) return;
    time += dt;
    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;
    // L'objet se présente : lente rotation, léger flottement, il se tourne vers le curseur et pivote au défilement.
    main.group.rotation.y = pose + Math.sin(time * 0.45) * 0.45 + mx * 0.5 + scroll * 2.4;
    main.group.rotation.x = Math.sin(time * 0.3) * 0.08 + my * 0.3;
    main.group.position.y = Math.sin(time * 0.8) * 0.12;
    main.tick?.(time, scroll);
    if (second) {
      second.group.rotation.y = -pose + Math.cos(time * 0.4) * 0.5 - mx * 0.4 - scroll * 1.6;
      second.group.rotation.x = my * 0.2;
      second.tick?.(time, scroll);
    }
    stage.position.y = y0 + scroll * 3.2;
    renderer.render(scene, camera);
  };
  const onResize = () => (y0 = (size(), baseY()));
  window.addEventListener("resize", onResize);
  const vis = () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", vis);
  raf = requestAnimationFrame(frame);
  canvas.setAttribute("data-on", "");

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("resize", size);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", vis);
    scene.traverse((obj) => {
      const mesh = obj as T.Mesh;
      mesh.geometry?.dispose();
    });
    Object.values(kit.m).forEach((mat) => mat.dispose());
    env.dispose();
    pmrem.dispose();
    renderer.dispose();
    canvas.removeAttribute("data-on");
  };
}
