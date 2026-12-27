// Vérifie les démonstrations de la galerie et fabrique leurs vignettes.
//   node scripts/modeles.mjs [--base http://localhost:3000] [--sans-vignettes] [métier…]
//   node scripts/modeles.mjs --collection [--base …] [--sans-vignettes] [modèle…]   (modèles de la collection, voir plus bas)
// Pour chaque métier (tous par défaut) et chaque style, sur ordinateur puis sur mobile : la page répond,
// le titre, le bandeau « commerce fictif », le bouton « Utiliser ce modèle » et le formulaire sont là,
// la photo principale est chargée, rien ne dépasse en largeur, aucune erreur de script.
// Un métier dont les trois styles passent est inscrit dans src/lib/catalog/data/ready.json : lui seul est affiché.
// Avec --collection, ce sont les modèles de la collection (un métier dans un univers graphique) qui sont vérifiés,
// à l'adresse /modeles/collection/<modèle> ; leurs vignettes s'appellent c-<modèle>.webp et ready.json n'est pas touché.
// Le serveur doit tourner (next start) ; les vignettes sont écrites dans public/modeles/vignettes.
import { createRequire } from "node:module";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(root, "src/lib/catalog/data");
const outDir = join(root, "public/modeles/vignettes");
const args = process.argv.slice(2);
const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "http://localhost:3000";
const noShots = args.includes("--sans-vignettes");
const collection = args.includes("--collection");
const wanted = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--base");
const all = readdirSync(dataDir).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.slice(0, -3)).sort();
// Modèles de la collection : identifiant → métier, lus dans le fichier qui les décrit.
const showcases = Object.fromEntries([...readFileSync(join(root, "src/lib/catalog/showcases.ts"), "utf8").matchAll(/id: "([a-z0-9-]+)",\s*trade: "([a-z0-9-]+)"/g)].map((m) => [m[1], m[2]]));
const trades = wanted.length ? wanted : collection ? Object.keys(showcases) : all;
const VARIANTS = collection ? ["signature"] : ["signature", "studio", "immersif"];
const DEVICES = [
  { key: "", viewport: { width: 1440, height: 900 }, clip: 1800, out: 560, mobile: false },
  { key: "-m", viewport: { width: 390, height: 780 }, clip: 1560, out: 260, mobile: true },
];

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const failures = {};
const fail = (trade, why) => (failures[trade] ??= []).push(why);

async function check(trade, variant, dev) {
  const ctx = await browser.newContext({ viewport: dev.viewport, deviceScaleFactor: 1, isMobile: dev.mobile, hasTouch: dev.mobile, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
  const label = `${collection ? "démonstration" : variant}${dev.mobile ? " (mobile)" : ""}`;
  try {
    const res = await page.goto(collection ? `${base}/modeles/collection/${trade}` : `${base}/modeles/${trade}/${variant}`, { waitUntil: "load", timeout: 45000 });
    if (!res || res.status() !== 200) throw new Error(`réponse ${res?.status()}`);
    // Tout le haut de page est parcouru pour que les photos différées se chargent, puis retour en haut.
    for (let y = 0; y <= dev.clip; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(120); }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(400);
    const facts = await page.evaluate(() => {
      const img = document.querySelector(".md-root img");
      return {
        title: Boolean(document.querySelector("[data-model-title]")?.textContent?.trim()),
        titles: document.querySelectorAll("h1").length,
        anchors: ["offre", "reserver", "infos"].filter((id) => !document.getElementById(id)),
        dead: [...document.querySelectorAll('.md-root a[href^="#"]')].map((a) => a.getAttribute("href")).filter((h) => h.length > 1 && !document.getElementById(h.slice(1))),
        fictif: /fictif|fictive|démonstration/i.test(document.querySelector(".md-root footer")?.textContent ?? ""),
        banner: /fictif/i.test(document.querySelector("[data-demo-banner]")?.textContent ?? ""),
        use: document.querySelector("[data-demo-banner] [data-use-model]")?.getAttribute("href") ?? "",
        booking: Boolean(document.querySelector("[data-booking]")),
        photo: Boolean(img && img.complete && img.naturalWidth > 0),
        broken: [...document.querySelectorAll(".md-root img")].filter((i) => i.complete && i.naturalWidth === 0).length,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    if (!facts.title) fail(trade, `${label} : titre absent`);
    if (!facts.banner) fail(trade, `${label} : bandeau « commerce fictif » absent`);
    const metier = collection ? showcases[trade] : trade;
    if (!facts.use.includes(`metier=${metier}`) || !facts.use.includes(`style=${variant}`) || (collection && !facts.use.includes(`modele=${trade}`))) fail(trade, `${label} : lien « Utiliser ce modèle » incorrect`);
    if (collection) {
      if (facts.titles !== 1) fail(trade, `${label} : ${facts.titles} titres principaux au lieu d'un seul`);
      if (facts.anchors.length) fail(trade, `${label} : section(s) absente(s) — ${facts.anchors.join(", ")}`);
      if (facts.dead.length) fail(trade, `${label} : lien(s) de navigation sans cible — ${[...new Set(facts.dead)].join(", ")}`);
      if (!facts.fictif) fail(trade, `${label} : mention « commerce fictif » absente du pied de page`);
    }
    if (!facts.booking) fail(trade, `${label} : formulaire absent`);
    if (!facts.photo) fail(trade, `${label} : photo principale non chargée`);
    if (facts.broken) fail(trade, `${label} : ${facts.broken} photo(s) introuvable(s)`);
    if (facts.overflow > 1) fail(trade, `${label} : dépassement horizontal de ${facts.overflow}px`);
    if (errors.length) fail(trade, `${label} : erreur de script — ${errors[0]}`);
    if (!noShots) {
      const height = Math.min(dev.clip, await page.evaluate(() => document.documentElement.scrollHeight));
      const png = await page.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: dev.viewport.width, height } });
      // Fiches de la bibliothèque plus grandes : les vignettes de la collection sont un peu plus larges.
      const name = collection ? `c-${trade}${dev.key}.webp` : `${trade}-${variant}${dev.key}.webp`;
      await sharp(png).resize({ width: collection && !dev.mobile ? 720 : dev.out }).webp({ quality: collection ? 70 : 66, effort: 5 }).toFile(join(outDir, name));
    }
    // Second passage avec les animations : aucun élément en mouvement ne doit élargir la page.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.reload({ waitUntil: "load", timeout: 45000 });
    let wide = 0;
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= total; y += 700) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(60);
      wide = Math.max(wide, await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
    }
    if (wide > 1) fail(trade, `${label} : dépassement horizontal de ${wide}px pendant le défilement`);
  } catch (e) {
    fail(trade, `${label} : ${String(e.message ?? e).split("\n")[0].slice(0, 160)}`);
  } finally {
    await ctx.close();
  }
}

// Quelques pages à la fois : assez vite pour tout le catalogue, sans saturer le serveur.
const jobs = trades.flatMap((t) => VARIANTS.flatMap((v) => DEVICES.map((d) => [t, v, d])));
let next = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (next < jobs.length) { const j = jobs[next++]; await check(...j); } }));
await browser.close();

const ok = trades.filter((t) => !failures[t]);
for (const t of trades) console.log(failures[t] ? `✗ ${t}\n    ${failures[t].join("\n    ")}` : `✓ ${t}`);
if (collection) {
  console.log(`\n${ok.length}/${trades.length} modèle(s) de la collection vérifiés avec succès.`);
  process.exit(ok.length === trades.length ? 0 : 1);
}
// Les métiers non vérifiés lors de ce passage gardent leur état ; ceux qui échouent sont retirés.
const before = JSON.parse(readFileSync(join(dataDir, "ready.json"), "utf8"));
const ready = [...new Set([...before.filter((id) => all.includes(id) && !trades.includes(id)), ...ok])].sort();
writeFileSync(join(dataDir, "ready.json"), JSON.stringify(ready) + "\n");
console.log(`\n${ok.length}/${trades.length} métier(s) vérifiés avec succès — ${ready.length} affichés dans la galerie (${ready.length * 3} modèles).`);
process.exit(ok.length === trades.length ? 0 : 1);
