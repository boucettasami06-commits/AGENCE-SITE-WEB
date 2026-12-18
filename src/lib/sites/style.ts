import type { SiteContent, SiteFont, SiteShape, SiteStyle, TemplateId } from "../types";

/** Couleurs possibles par métier (assez soutenues pour porter du texte blanc). */
export const PALETTES: Record<TemplateId, string[]> = {
  restaurant: ["#b8692e", "#7c2d3a", "#a3432b", "#2f5d50", "#8a5a2b", "#6b3f5b", "#5f7a5c", "#3d4f7c", "#946b2d", "#b4452f", "#4a5d3a", "#7a4a2a"],
  coiffure: ["#5f7a5c", "#a8645c", "#8b6f47", "#6d5a8c", "#2f6f73", "#a14e6b", "#476a8a", "#7a4b3a", "#946b2d", "#3f6b5a", "#8c5a7a", "#4f4f6e"],
  artisan: ["#22345c", "#c2571a", "#1f6f54", "#b3261e", "#0e6ba8", "#5b4b8a", "#806000", "#2b6e7f", "#a8431f", "#37474f", "#1d5c8f", "#8a3b12"],
};

export const STYLE_FONTS: Record<TemplateId, SiteFont[]> = {
  restaurant: ["serif", "playfair", "grotesk", "syne", "bodoni", "dmserif", "instrument", "bricolage"],
  coiffure: ["serif", "playfair", "jakarta", "syne", "bodoni", "instrument", "dmserif", "unbounded"],
  artisan: ["grotesk", "jakarta", "inter", "archivo", "bricolage", "unbounded", "syne"],
};

export const FONT_LABEL: Record<SiteFont, string> = {
  serif: "Fraunces",
  playfair: "Playfair",
  grotesk: "Space Grotesk",
  jakarta: "Jakarta",
  syne: "Syne",
  inter: "Inter",
  bodoni: "Bodoni",
  dmserif: "DM Serif",
  instrument: "Instrument Serif",
  unbounded: "Unbounded",
  bricolage: "Bricolage",
  archivo: "Archivo",
};

export const FONT_VAR: Record<SiteFont, string> = {
  serif: "",
  playfair: "var(--font-playfair), Georgia, serif",
  grotesk: "var(--font-grotesk), system-ui, sans-serif",
  jakarta: "var(--font-jakarta), system-ui, sans-serif",
  syne: "var(--font-syne), system-ui, sans-serif",
  inter: "var(--font-sans), system-ui, sans-serif",
  bodoni: "var(--font-bodoni), Didot, Georgia, serif",
  dmserif: "var(--font-dmserif), Georgia, serif",
  instrument: "var(--font-instrument), Georgia, serif",
  unbounded: "var(--font-unbounded), system-ui, sans-serif",
  bricolage: "var(--font-bricolage), system-ui, sans-serif",
  archivo: "var(--font-archivo), system-ui, sans-serif",
};
export const SERIFS: SiteFont[] = ["serif", "playfair", "bodoni", "dmserif", "instrument"];

/** Teintes de fond par métier ; la première est celle d'origine. */
const PAPERS: Record<TemplateId, string[]> = {
  restaurant: ["#f6efe2", "#f4f1ea", "#efe9dc", "#f7f3ee", "tint"],
  coiffure: ["#fbf8f3", "#f6f3ee", "#f3f5f1", "#f8f1ee", "tint"],
  artisan: ["#f3f2ee", "#eef1f4", "#f4f4f2", "tint"],
};

const SHAPES: SiteShape[] = ["arche", "doux", "net", "biais"];
const ARCH: Record<SiteShape, string> = {
  arche: "999px 999px 32px 32px",
  doux: "40px",
  net: "6px",
  biais: "140px 24px 140px 24px",
};
const CARD: Record<SiteShape, string> = { arche: "28px", doux: "24px", net: "4px", biais: "48px 12px 48px 12px" };

/** Générateur pseudo-aléatoire reproductible. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
/** Teinte, saturation, luminosité (0-360, 0-1, 0-1) → couleur hexadécimale. */
export function hsl(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255;
  };
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`;
}

/** Couleur d'accent propre au site : n'importe quelle teinte, assez soutenue pour porter du texte blanc. */
export function accentFor(seed: number) {
  const r = rng(seed ^ 0x2545f491);
  const h = r() * 360;
  // Les jaunes et les verts clairs sont assombris : ils ne portent pas de texte blanc sinon.
  const light = h > 40 && h < 190 ? 0.26 + r() * 0.08 : 0.3 + r() * 0.12;
  return hsl(h, 0.38 + r() * 0.3, light);
}

export function makeStyle(t: TemplateId, seed: number): SiteStyle {
  const r = rng(seed);
  const pick = <T,>(list: T[]) => list[Math.floor(r() * list.length)];
  return {
    seed,
    gen: 2,
    color: accentFor(seed),
    font: pick(STYLE_FONTS[t]),
    paper: Math.floor(r() * PAPERS[t].length),
    shape: pick(SHAPES),
    order: Math.floor(r() * 4),
    mirror: r() < 0.5,
    hero: Math.floor(r() * 4),
    motion: Math.floor(r() * 4),
    mix: Math.floor(r() * 16),
  };
}

/** Combinaisons qui utilisent une variante 3 (ajoutées après les neuf premières, pour ne pas changer les sites existants). */
const EXTRA: [number, number][] = [[3, 0], [3, 1], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3]];
/** Dessin des prestations (sv) et de la galerie (gv) d'un site, d'après son mélange. */
export const blocksOf = (mix: number) => (mix < 9 ? { sv: mix % 3, gv: Math.floor(mix / 3) } : { sv: EXTRA[mix - 9]?.[0] ?? 0, gv: EXTRA[mix - 9]?.[1] ?? 0 });
const mixOf = (sv: number, gv: number) => (sv < 3 && gv < 3 ? sv + 3 * gv : 9 + EXTRA.findIndex(([x, y]) => x === sv && y === gv));

/** Ce qui fait qu'un site « ressemble » à un autre. */
export const styleSignature = (s: SiteStyle) => `${s.color}|${s.font}|${s.order}|${s.shape}|${s.hero ?? 0}|${s.motion ?? 0}|${s.mix ?? 0}`;

/** Un style qui ne reprend ni la couleur ni la combinaison d'un site déjà créé. */
export function uniqueStyle(t: TemplateId, seed: number, taken: SiteStyle[]) {
  const signatures = new Set(taken.map(styleSignature));
  const recent = taken.slice(0, PALETTES[t].length - 2).map((s) => `${s.color}|${s.font}`);
  let best = makeStyle(t, seed);
  for (let i = 0; i < 60; i++) {
    const s = makeStyle(t, seed + i * 7919);
    if (signatures.has(styleSignature(s))) continue;
    best = s;
    if (!recent.includes(`${s.color}|${s.font}`)) break;
  }
  return best;
}

/**
 * Quatre formats pour un même commerce : quatre mises en page différentes
 * (ordre des sections, sens de lecture, formes), chacune avec sa couleur et sa police.
 */
export function fourFormats(t: TemplateId, seed: number, taken: SiteStyle[]): SiteStyle[] {
  const first = uniqueStyle(t, seed, taken);
  const r = rng(seed ^ 0x9e3779b9);
  const shuffle = <T,>(list: T[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const rest = <T,>(list: T[], used: T) => [used, ...shuffle(list.filter((x) => x !== used))];
  // Quatre teintes écartées d'un quart de cercle : les quatre formats ne se ressemblent pas en couleur.
  const colors = [first.color, ...[1, 2, 3].map((k) => accentFor(seed + k * 0x3c6ef372))];
  const fonts = rest(STYLE_FONTS[t], first.font);
  const shapes = rest(SHAPES, first.shape);
  const orders = rest([0, 1, 2, 3], first.order);
  const heroes = rest([0, 1, 2, 3], first.hero ?? 0);
  const motions = rest([0, 1, 2, 3], first.motion ?? 0);
  // Prestations et galerie : jamais deux fois la même paire, et les quatre dessins de galerie et de prestations tournent.
  const start = first.mix ?? 0;
  // Parcours immersif (galerie 3) et prestations en projecteur (prestations 3) : chaque format a au moins l'un des deux.
  const a = start % 3;
  const b = Math.floor(start / 3) % 3;
  const mixes = [mixOf(3, 3), mixOf(3, b), mixOf(a, 3), mixOf((a + 1) % 3, 3)];
  return [0, 1, 2, 3].map((i) => ({
    seed: (seed + i * 104729) >>> 0,
    gen: 2,
    color: colors[i % colors.length],
    font: fonts[i % fonts.length],
    paper: (first.paper + i) % PAPERS[t].length,
    shape: shapes[i],
    order: orders[i],
    mirror: i % 2 === 0 ? first.mirror : !first.mirror,
    hero: heroes[i],
    motion: motions[i],
    mix: mixes[i],
  }));
}

export function cleanStyle(input: unknown): SiteStyle | undefined {
  if (!input || typeof input !== "object") return undefined;
  const s = input as Partial<SiteStyle>;
  if (typeof s.color !== "string" || !/^#[0-9a-f]{6}$/i.test(s.color)) return undefined;
  const int = (v: unknown, max: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < max ? (v as number) : 0);
  return {
    seed: Number.isFinite(s.seed) ? Math.floor(s.seed as number) >>> 0 : 0,
    color: s.color.toLowerCase(),
    font: s.font && s.font in FONT_VAR ? s.font : "serif",
    paper: int(s.paper, 5),
    shape: SHAPES.includes(s.shape as SiteShape) ? (s.shape as SiteShape) : "arche",
    order: int(s.order, 4),
    mirror: Boolean(s.mirror),
    hero: int(s.hero, 4),
    motion: int(s.motion, 4),
    mix: int(s.mix, 16),
    ...(s.gen === 2 && { gen: 2 }),
  };
}

const LEGACY_ACCENT: Record<string, string> = { cuivre: "#b8692e", encre: "#22345c", sauge: "#5f7a5c", bordeaux: "#7c2d3a" };
const INK: Record<TemplateId, string> = { restaurant: "#17120e", coiffure: "#22211f", artisan: "#15181d" };

const FILTERS = ["none", "saturate(1.12) contrast(1.04)", "sepia(0.18) saturate(1.15)", "saturate(0.8) contrast(1.08) brightness(1.03)", "grayscale(1) contrast(1.1)", "hue-rotate(-8deg) saturate(1.2)", "contrast(1.12) brightness(0.96)"];
const POSITIONS = ["50% 50%", "50% 35%", "50% 65%", "35% 50%", "65% 50%", "30% 40%", "70% 60%"];

/** Variables CSS et attributs du site ; sans style propre, le rendu d'origine du métier. */
export function siteLook(t: TemplateId, c: SiteContent) {
  const s = c.style;
  const accent = s?.color ?? LEGACY_ACCENT[c.accent] ?? LEGACY_ACCENT.cuivre;
  const paper = PAPERS[t][s?.paper ?? 0] ?? PAPERS[t][0];
  const vars: Record<string, string> = {
    "--accent": accent,
    "--paper": paper === "tint" ? `color-mix(in srgb, ${accent} 7%, #fdfcfa)` : paper,
    "--ink": s ? `color-mix(in srgb, ${accent} 16%, ${INK[t]})` : INK[t],
    "--arch": s ? ARCH[s.shape] : t === "artisan" ? "16px" : ARCH.arche,
    "--card": s ? CARD[s.shape] : t === "artisan" ? "16px" : "28px",
  };
  const gen2 = s?.gen === 2;
  if (s && gen2) {
    // Tout ce qui suit est tiré de la graine du site : deux sites n'ont jamais les mêmes valeurs.
    const r = rng(s.seed ^ 0x7f4a7c15);
    const hue = r() * 360;
    // Fond clair et fond sombre : chacun sa teinte, indépendante de l'accent.
    vars["--paper"] = hsl(hue, 0.18 + r() * 0.3, 0.945 + r() * 0.03);
    vars["--ink"] = hsl((hue + 120 + r() * 180) % 360, 0.14 + r() * 0.3, 0.07 + r() * 0.07);
    // Formes : rayons tirés au sort, parfois asymétriques, parfois en arche.
    const big = [0, 6, 14, 28, 44, 72, 120][Math.floor(r() * 7)];
    const kind = Math.floor(r() * 4);
    vars["--arch"] = kind === 0 ? `999px 999px ${big}px ${big}px` : kind === 1 ? `${big}px` : kind === 2 ? `${big * 2 + 40}px ${Math.max(4, big / 3)}px` : `${big}px ${big * 3 + 20}px ${big}px ${big * 3 + 20}px`;
    vars["--card"] = `${[0, 4, 10, 18, 28, 40][Math.floor(r() * 6)]}px`;
    // Photos : traitement et cadrage propres au site.
    vars["--img-filter"] = FILTERS[Math.floor(r() * FILTERS.length)];
    vars["--img-pos"] = POSITIONS[Math.floor(r() * POSITIONS.length)];
    // Titres : espacement, casse et alignement.
    vars["--title-track"] = `${(-0.045 + r() * 0.05).toFixed(3)}em`;
    vars["--title-case"] = r() < 0.22 ? "uppercase" : "none";
    vars["--head-align"] = ["start", "start", "center", "end"][Math.floor(r() * 4)];
  }
  if (s && FONT_VAR[s.font]) {
    vars["--font-display"] = FONT_VAR[s.font];
    if (t === "artisan" && s.font !== "grotesk") vars["--font-grotesk"] = FONT_VAR[s.font];
  }
  const sans = s && !SERIFS.includes(s.font);
  return {
    vars,
    font: s ? (sans ? "sans" : s.font) : undefined,
    order: s?.order ?? 0,
    mirror: s?.mirror ?? false,
    hero: s?.hero ?? 0,
    motion: s?.motion ?? 0,
    ...blocksOf(s?.mix ?? 0),
    /** Graine du site quand tout en découle (0 pour les sites créés avant). */
    seed: gen2 && s ? s.seed : 0,
  };
}

/** Ordre des blocs centraux : une des variantes prévues, ou, avec la graine du site, un ordre tiré au sort rien que pour lui. */
export function arrange<T>(blocks: T[], orders: number[][], variant: number, seed = 0) {
  if (!seed) return (orders[variant] ?? orders[0]).map((i) => blocks[i]);
  const r = rng(seed ^ 0x1b873593);
  const out = [...blocks];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const HERO_LABEL = ["Classique", "Éditorial", "Mosaïque", "Affiche"];
export const MOTION_LABEL = ["Levée", "Fondu", "Rideau", "Glissé"];
