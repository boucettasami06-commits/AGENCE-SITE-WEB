// Catalogue de modèles : régénère la liste des métiers (src/lib/catalog/data/index.ts) et vérifie chaque fiche.
// Usage : node scripts/catalogue.mjs            → régénère la liste et vérifie tout
//         node scripts/catalogue.mjs hotel spa  → vérifie seulement ces métiers (photos comprises)
import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, "src/lib/catalog/data");
const only = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.endsWith(".ts") && f !== "index.ts").sort();
const ids = files.map((f) => f.replace(/\.ts$/, ""));
const ident = (id) => id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

if (!only.length) {
  const lines = [
    "// Fichier généré par scripts/catalogue.mjs : ne pas modifier à la main.",
    'import type { CatalogTrade } from "../types";',
    ...ids.map((id) => `import ${ident(id)} from "./${id}";`),
    "",
    `export const TRADES: CatalogTrade[] = [${ids.map(ident).join(", ")}];`,
    "",
  ];
  writeFileSync(path.join(dir, "index.ts"), lines.join("\n"));
}

const sectorsSrc = readFileSync(path.join(root, "src/lib/catalog/sectors.ts"), "utf8");
const planned = new Map();
for (const m of sectorsSrc.matchAll(/id: "(\w+)", name: "[^"]+", short: "[^"]+", trades: \[([^\]]+)\]/g)) for (const t of m[2].matchAll(/"([^"]+)"/g)) planned.set(t[1], m[1]);

const FONTS = ["serif", "playfair", "grotesk", "jakarta", "syne", "inter", "bodoni", "dmserif", "instrument", "unbounded", "bricolage", "archivo"];
const BLOCKS = ["offer", "feature", "plans", "steps", "planning", "facts", "faq", "team", "zone", "gallery", "booking"];
const MODES = ["table", "rdv", "devis", "sejour", "essai", "commande", "estimation", "contact"];
// Numéros réservés à la fiction par l'ARCEP : aucun abonné réel ne peut les porter.
const FICTION = /^(01 99 00|02 61 91|03 53 01|04 65 71|05 36 49|06 39 98) \d\d \d\d$/;
const hex = (v) => /^#[0-9a-f]{6}$/i.test(v ?? "");

/** Dimensions d'un JPEG, lues dans son en-tête. */
function jpegSize(b) {
  for (let i = 2; i + 9 < b.length; ) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8] };
    i += 2 + ((b[i + 2] << 8) | b[i + 3]);
  }
  return null;
}

let failed = 0;
for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  const errs = [];
  const warn = [];
  let t;
  try {
    t = (await import(pathToFileURL(path.join(dir, `${id}.ts`)).href)).default;
  } catch (e) {
    console.log(`✗ ${id} : fichier illisible — ${String(e.message).slice(0, 200)}`);
    failed++;
    continue;
  }
  const need = (ok, msg) => ok || errs.push(msg);
  need(t && t.id === id, `id doit valoir « ${id} »`);
  need(planned.has(id), "métier absent de sectors.ts");
  need(t.sector === planned.get(id), `sector doit valoir « ${planned.get(id)} »`);
  need(t.name && t.activity, "name et activity requis");
  need(Array.isArray(t.synonyms) && t.synonyms.length >= 5, "au moins 5 synonymes");
  need((t.synonyms ?? []).every((s) => s === s.toLowerCase()), "synonymes en minuscules");
  const b = t.business ?? {};
  need(b.name && b.address && /^\d{5}$/.test(b.postalCode ?? "") && b.city, "business : name, address, postalCode (5 chiffres), city");
  need(FICTION.test(b.phone ?? ""), `téléphone hors des tranches réservées à la fiction : « ${b.phone} »`);
  need(/^[\w.-]+@[\w-]+\.example$/.test(b.email ?? ""), "e-mail en .example requis");
  need(hex(t.look?.accent) && hex(t.look?.ink) && hex(t.look?.paper), "look : accent, ink, paper en #rrggbb");
  need(FONTS.includes(t.look?.font), "look.font inconnue");
  need(t.title && t.title.length <= 60, `title : 60 caractères au plus (${t.title?.length})`);
  need(t.tagline && t.tagline.length <= 90, `tagline : 90 caractères au plus (${t.tagline?.length})`);
  need(t.intro && t.intro.includes("\n\n") && t.intro.length >= 220 && t.intro.length <= 700, `intro : deux paragraphes, 220 à 700 caractères (${t.intro?.length})`);
  need(/\{name\}|\{city\}/.test(`${t.title} ${t.intro}`), "title ou intro doit utiliser {name} ou {city}");
  need(!`${t.title} ${t.tagline} ${t.intro} ${JSON.stringify(t.blocks)}`.includes(b.name), "le nom du commerce ne doit pas être écrit en dur : utiliser {name}");
  need(t.cta && t.cta.length <= 28 && t.ctaMore && t.ctaMore.length <= 28, "cta et ctaMore : 28 caractères au plus");
  need(Array.isArray(t.services) && t.services.length >= 6 && t.services.length <= 12, "6 à 12 prestations");
  for (const s of t.services ?? []) need(Array.isArray(s) && s.length === 4 && s[0] && s[1] && s[3] !== undefined, `prestation mal formée : ${JSON.stringify(s)}`);
  need(new Set((t.services ?? []).map((s) => s[0])).size >= 2, "au moins deux groupes de prestations");
  need(Array.isArray(t.hours) && t.hours.length === 7, "hours : 7 jours");
  const blocks = t.blocks ?? [];
  need(blocks.length >= 6 && blocks.length <= 9, `6 à 9 sections (${blocks.length})`);
  need(blocks.filter((x) => x.type === "offer").length === 1, "une section offer, une seule");
  need(blocks.filter((x) => x.type === "booking").length === 1 && blocks.at(-1)?.type === "booking", "une section booking, en dernier");
  need(blocks.some((x) => x.type === "feature"), "une section feature requise");
  const photos = t.photos ?? [];
  for (const x of blocks) {
    need(BLOCKS.includes(x.type), `type de section inconnu : ${x.type}`);
    if (x.type === "booking") need(MODES.includes(x.mode), `mode de booking inconnu : ${x.mode}`);
    if (x.type !== "offer" && x.type !== "booking" && x.type !== "facts") need(x.title, `section ${x.type} sans titre`);
    if (["plans", "steps", "planning", "facts", "faq", "team", "zone", "gallery"].includes(x.type)) need((x.items ?? []).length >= 2, `section ${x.type} : au moins 2 éléments`);
    if (x.type === "feature") need(Number.isInteger(x.photo) && x.photo > 0 && x.photo < photos.length && x.text, "feature : photo (rang ≥ 1) et text requis");
    if (x.type === "facts") need((x.items ?? []).every((i) => i.value && i.title) && (x.items ?? []).length === 3, "facts : 3 éléments { value, title }");
    if (x.type === "plans") need((x.items ?? []).every((i) => i.title && i.value), "plans : { title, value } requis");
    if (x.type === "gallery") need((x.items ?? []).length === photos.length - 1, `gallery : une légende par photo de la galerie (${photos.length - 1})`);
  }
  if (/\b(avis|étoiles|clients satisfaits|note de|noté)\b/i.test(JSON.stringify(blocks))) warn.push("vérifier : aucune preuve sociale inventée (avis, notes, nombre de clients)");
  need(photos.length >= 6 && photos.length <= 8, `6 à 8 photos (${photos.length})`);
  need(new Set(photos.map((p) => p.id)).size === photos.length, "photos en double");
  for (const p of photos) need(Number.isInteger(p.id) && p.alt, "photo : id et alt requis");
  const sc = t.scene ?? {};
  need(["plat", "visite", "vitrine"].includes(sc.kind), "scene.kind inconnu");
  need(Number.isInteger(sc.hero) && sc.hero >= 0 && sc.hero < photos.length, "scene.hero hors limites");
  need((sc.chapters ?? []).length >= 2 && (sc.chapters ?? []).length <= 4, "scene : 2 à 4 chapitres");
  for (const c of sc.chapters ?? []) need(Number.isInteger(c.photo) && c.photo >= 0 && c.photo < photos.length && c.title && c.text, "chapitre mal formé");
  if (sc.kind === "plat") need((sc.chips ?? []).length >= 4 && (sc.chips ?? []).length <= 7, "scene plat : 4 à 7 chips");

  // Photos : chacune doit exister ; la principale et celles de la mise en scène doivent être en paysage, la principale assez grande.
  if (only.length) {
    const staged = new Set([0, sc.hero, ...(sc.chapters ?? []).map((c) => c.photo)]);
    for (const [i, p] of photos.entries()) {
      try {
        const res = await fetch(`https://images.pexels.com/photos/${p.id}/pexels-photo-${p.id}.jpeg?auto=compress&cs=tinysrgb&w=${i === 0 ? 3200 : 400}&fm=jpg`, { headers: { Accept: "image/jpeg" }, signal: AbortSignal.timeout(30000) });
        if (!res.ok) {
          errs.push(`photo ${p.id} introuvable (${res.status})`);
          continue;
        }
        const size = jpegSize(new Uint8Array(await res.arrayBuffer()));
        if (!size) continue;
        if (i === 0 && size.w < 2400) errs.push(`photo principale ${p.id} trop petite (${size.w} px de large, 2400 au moins)`);
        if (staged.has(i) && size.w < size.h && !(sc.kind === "plat" && i === sc.hero)) errs.push(`photo ${p.id} (rang ${i}) en portrait : la photo principale et celles des chapitres doivent être en paysage`);
      } catch (e) {
        warn.push(`photo ${p.id} non vérifiée (${String(e.message).slice(0, 60)})`);
      }
    }
  }
  if (errs.length) failed++;
  console.log(`${errs.length ? "✗" : "✓"} ${id}${errs.length ? `\n   - ${errs.join("\n   - ")}` : ""}${warn.length ? `\n   ! ${warn.join("\n   ! ")}` : ""}`);
}
const missing = [...planned.keys()].filter((id) => !ids.includes(id));
if (!only.length) console.log(`\n${ids.length} métier(s) présents sur ${planned.size} prévus${missing.length ? ` — manquants : ${missing.join(", ")}` : ""}`);
process.exit(failed ? 1 : 0);
