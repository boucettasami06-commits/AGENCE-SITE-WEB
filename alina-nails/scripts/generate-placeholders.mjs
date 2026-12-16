/**
 * Génère les visuels de remplacement (dégradés nude, formes abstraites
 * en amande — la silhouette d'un ongle) dans public/images/.
 *
 *   npm run placeholders            → crée uniquement les fichiers manquants
 *   npm run placeholders -- --force → régénère tout
 *
 * Quand vous avez vos vraies photos, remplacez simplement les fichiers
 * (même nom, même orientation). Ce script ne les écrasera pas sans --force.
 */
import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "public", "images");
const FORCE = process.argv.includes("--force");
mkdirSync(OUT, { recursive: true });

// Graine déterministe → mêmes images à chaque génération
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const palettes = {
  porcelain: ["#F7F2EC", "#EFE4DC", "#E8CFC4"],
  nude: ["#EAD3C8", "#DDBBAE", "#C9A093"],
  rose: ["#E2C2B7", "#C99A8D", "#A8786B"],
  pearl: ["#F4EFEA", "#DCD3CE", "#BFB3AC"],
  dusk: ["#2A2322", "#4A3A37", "#8A6A61"],
};

// Amande : silhouette d'ongle, centrée sur (0,0), hauteur ~ 2
const almond =
  "M0,-1 C0.26,-0.97 0.47,-0.5 0.48,0.05 L0.48,0.8 C0.48,1.0 -0.48,1.0 -0.48,0.8 L-0.48,0.05 C-0.47,-0.5 -0.26,-0.97 0,-1 Z";

function nail({ x, y, s, rot, fill, stroke = "none", gloss = true, cuticle = false, id }) {
  return `
  <g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="${almond}" fill="${fill}" stroke="${stroke}" stroke-width="${stroke === "none" ? 0 : 0.012}" vector-effect="non-scaling-stroke"/>
    ${cuticle ? `<path d="M-0.44,0.66 Q0,0.44 0.44,0.66" fill="none" stroke="#7E5549" stroke-opacity=".55" stroke-width="2.5" vector-effect="non-scaling-stroke"/>` : ""}
    ${gloss ? `<path d="M-0.24,-0.5 C-0.17,-0.76 -0.02,-0.88 0.06,-0.86 C-0.08,-0.7 -0.16,-0.3 -0.17,0.25 C-0.27,0.02 -0.29,-0.28 -0.24,-0.5Z" fill="url(#gloss-${id})" opacity=".9"/>` : ""}
  </g>`;
}

function svg({ w, h, palette, seed, variant = "scatter", stage = 4 }) {
  const r = rng(seed);
  const [a, b, c] = palettes[palette];
  const id = seed;
  const min = Math.min(w, h);
  const blobs = Array.from({ length: 4 }, () => ({
    cx: r() * w,
    cy: r() * h,
    rr: min * (0.35 + r() * 0.45),
    col: [a, b, c][Math.floor(r() * 3)],
    op: 0.35 + r() * 0.4,
  }));

  const defs = `
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>
    </linearGradient>
    <linearGradient id="pearl-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FBF7F3"/><stop offset=".35" stop-color="#E7D4CB"/>
      <stop offset=".55" stop-color="#FFFFFF"/><stop offset=".8" stop-color="#CDB2A7"/><stop offset="1" stop-color="#EEDFD8"/>
    </linearGradient>
    <linearGradient id="lacquer-${id}" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stop-color="#E9C9BE"/><stop offset=".5" stop-color="#C08F82"/><stop offset="1" stop-color="#8E5F53"/>
    </linearGradient>
    <linearGradient id="gloss-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <filter id="blur-${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${min * 0.09}"/></filter>
    <filter id="soft-${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${min * 0.012}"/></filter>
  </defs>`;

  const bg = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
  <g filter="url(#blur-${id})">${blobs
    .map((bl) => `<circle cx="${bl.cx}" cy="${bl.cy}" r="${bl.rr}" fill="${bl.col}" opacity="${bl.op}"/>`)
    .join("")}</g>`;

  let shapes = "";
  if (variant === "scatter") {
    // Compositions éditoriales pré-dessinées (pas de chevauchement brouillon)
    const layouts = [
      [[0.36, 0.42, 0.22, -18], [0.64, 0.6, 0.19, 14]],
      [[0.5, 0.48, 0.27, -8]],
      [[0.3, 0.36, 0.16, -24], [0.58, 0.5, 0.21, 6], [0.78, 0.7, 0.13, 26]],
      [[0.42, 0.56, 0.24, 12], [0.7, 0.34, 0.14, -20]],
    ];
    const layout = layouts[Math.floor(r() * layouts.length)];
    layout.forEach(([fx, fy, fs, rot], i) => {
      const s = min * fs;
      const x = w * fx;
      const y = h * fy;
      const fill = (i + seed) % 2 ? `url(#pearl-${id})` : `url(#lacquer-${id})`;
      shapes += `<g filter="url(#soft-${id})" opacity=".18">${nail({ x: x + s * 0.12, y: y + s * 0.18, s, rot, fill: "#5a3d36", gloss: false, id })}</g>`;
      shapes += nail({ x, y, s, rot, fill, id });
    });
  } else if (variant === "row") {
    // Cinq ongles alignés, comme une main posée
    const s = min * 0.16;
    const offs = [-0.3, -0.12, 0, -0.08, 0.22];
    for (let i = 0; i < 5; i++) {
      const x = w * (0.18 + i * 0.16);
      const y = h * (0.5 + offs[i] * 0.5);
      const rot = -12 + i * 6;
      const sc = s * (i === 4 ? 0.8 : 1);
      shapes += `<g filter="url(#soft-${id})" opacity=".16">${nail({ x: x + sc * 0.1, y: y + sc * 0.2, s: sc, rot, fill: "#5a3d36", gloss: false, id })}</g>`;
      shapes += nail({ x, y, s: sc, rot, fill: `url(#${stage >= 3 ? "lacquer" : "pearl"}-${id})`, id });
    }
  } else if (variant === "stage") {
    // Séquence « Signature » : une même amande qui se transforme
    const s = min * 0.3;
    const x = w / 2;
    const y = h * 0.52;
    const rot = -8;
    shapes += `<g filter="url(#soft-${id})" opacity=".2">${nail({ x: x + s * 0.1, y: y + s * 0.16, s, rot, fill: "#5a3d36", gloss: false, id })}</g>`;
    if (stage === 1) {
      shapes += nail({ x, y, s, rot, fill: "#F3E6DF", gloss: false, id });
      shapes += `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * 1.12})"><path d="${almond}" fill="none" stroke="#7E5549" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="6 8" vector-effect="non-scaling-stroke"/></g>`;
    } else if (stage === 2) {
      shapes += nail({ x, y, s, rot, fill: "#F1E2DA", gloss: false, cuticle: true, id });
      shapes += `<circle cx="${x}" cy="${y + s * 0.62}" r="${s * 0.9}" fill="none" stroke="#7E5549" stroke-opacity=".25" stroke-width="1" stroke-dasharray="2 10"/>`;
    } else if (stage === 3) {
      shapes += nail({ x, y, s, rot, fill: `url(#lacquer-${id})`, gloss: false, id });
    } else {
      shapes += nail({ x, y, s, rot, fill: `url(#lacquer-${id})`, gloss: true, id });
      shapes += `<g opacity=".75">${[0, 1, 2]
        .map(
          (i) =>
            `<path d="M${x + s * (0.75 + i * 0.12)},${y - s * (0.7 - i * 0.25)} l${s * 0.05},${s * 0.05} l-${s * 0.05},${s * 0.05} l-${s * 0.05},-${s * 0.05}Z" fill="#fff"/>`,
        )
        .join("")}</g>`;
    }
  } else if (variant === "arch") {
    // Arche éditoriale + amande unique (portrait / hero)
    shapes += `<path d="M${w * 0.18},${h} L${w * 0.18},${h * 0.42} A${w * 0.32},${w * 0.32} 0 0 1 ${w * 0.82},${h * 0.42} L${w * 0.82},${h} Z" fill="url(#pearl-${id})" opacity=".55"/>`;
    shapes += `<path d="M${w * 0.18},${h} L${w * 0.18},${h * 0.42} A${w * 0.32},${w * 0.32} 0 0 1 ${w * 0.82},${h * 0.42} L${w * 0.82},${h}" fill="none" stroke="#7E5549" stroke-opacity=".35" stroke-width="2"/>`;
    const s = min * 0.24;
    shapes += `<g filter="url(#soft-${id})" opacity=".2">${nail({ x: w / 2 + s * 0.1, y: h * 0.58 + s * 0.16, s, rot: 10, fill: "#5a3d36", gloss: false, id })}</g>`;
    shapes += nail({ x: w / 2, y: h * 0.58, s, rot: 10, fill: `url(#lacquer-${id})`, id });
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${bg}${shapes}</svg>`;
}

const P = 1600; // portrait 1600×2000 (4:5)
// Seul emplacement encore sans vraie photo : le portrait d'Alina.
// (Les anciens visuels de remplacement ont été remplacés par les photos
// du salon et les photos d'ambiance Pexels.)
const jobs = [
  ["alina-portrait.jpg", { w: P, h: 2000, palette: "porcelain", seed: 21, variant: "arch" }],
];

for (const [name, opts] of jobs) {
  const file = join(OUT, name);
  if (existsSync(file) && !FORCE) {
    console.log("  conservé  ", name);
    continue;
  }
  await sharp(Buffer.from(svg(opts)))
    .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toFile(file);
  console.log("  généré    ", name);
}
