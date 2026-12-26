// Captures des vrais écrans de Websolt pour le film, à partir d'un espace de démonstration (données fictives).
// Usage : app lancée sans Supabase, accès libre à la démo (`PAYWALL_DEMO=0 npx next start -p 3000`), puis `node film/capture.mjs [--base http://localhost:3000]`.
// --photos <dossier> : photos Pexels déjà enregistrées (<identifiant>.jpg), quand le poste n'a pas accès à images.pexels.com.
// --domaines-libres : sans accès aux registres, reprend l'état « Libre » constaté lors de la première capture pour maison-kaito.
// Produit film/captures/<id>.webp (3×) et film/captures/manifest.json (zones utiles et cibles des clics, en pixels de capture).
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "captures");
const B = process.argv.includes("--base") ? process.argv[process.argv.indexOf("--base") + 1] : "http://localhost:3000";
const PHOTOS = process.argv.includes("--photos") ? process.argv[process.argv.indexOf("--photos") + 1] : null;
const LIBRES = process.argv.includes("--domaines-libres");
const DSF = 3;
const PUBLIC = "https://websolt.app";
const VIEW = { width: 1600, height: 1000 };
mkdirSync(OUT, { recursive: true });
const manifest = {};

/** Capture en WebP : même netteté, fichiers bien plus légers. */
function webp(id) {
  const jpg = join(OUT, `${id}.jpg`);
  spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-i", jpg, "-c:v", "libwebp", "-quality", "90", join(OUT, `${id}.webp`)]);
  rmSync(jpg);
  manifest[id].file = `${id}.webp`;
}
async function box(p, sel) {
  const b = await p.locator(sel).first().boundingBox();
  return b && { x: Math.round(b.x * DSF), y: Math.round(b.y * DSF), w: Math.round(b.width * DSF), h: Math.round(b.height * DSF) };
}
async function shot(p, id, marks = {}, opts = {}) {
  await p.waitForTimeout(opts.wait ?? 900);
  const entry = { w: (opts.view ?? VIEW).width * DSF, h: (opts.full ? await p.evaluate(() => document.documentElement.scrollHeight) : (opts.view ?? VIEW).height) * DSF, marks: {} };
  for (const [k, sel] of Object.entries(marks)) entry.marks[k] = await box(p, sel).catch(() => null);
  await p.screenshot({ path: join(OUT, `${id}.jpg`), type: "jpeg", quality: 96, fullPage: Boolean(opts.full), timeout: 300000 });
  manifest[id] = entry;
  if (!opts.full) webp(id);
  console.log("capture", id, JSON.stringify(entry.marks));
}
const save = () => writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: DSF, locale: "fr-FR" });
const viaPhotos = (c) => PHOTOS && c.route("https://images.pexels.com/**", (route) => {
  const f = join(PHOTOS, `${route.request().url().match(/photos\/(\d+)/)?.[1]}.jpg`);
  return existsSync(f) ? route.fulfill({ path: f, contentType: "image/jpeg" }) : route.abort();
});
await viaPhotos(ctx);
const p = await ctx.newPage();
p.setDefaultTimeout(120000);
p.on("pageerror", (e) => console.log("ERREUR PAGE", e.message.slice(0, 160)));
p.on("dialog", (d) => d.accept());
await p.goto(`${B}/demo`, { waitUntil: "load" });

// 1. Explorateur : la planète, puis le commerce choisi.
await p.goto(`${B}/app/explorer?q=Lyon&pays=France&source=demo&metier=Restaurant`, { waitUntil: "load" });
await p.waitForTimeout(5000);
await p.getByRole("button", { name: "Planète" }).click();
await p.waitForTimeout(9000);
const kaito = '[data-id]:has-text("Maison Kaito")';
await shot(p, "explorer", { carte: kaito, liste: "form", planete: "canvas" }, { wait: 500 });
await p.locator(kaito).first().click();
await p.waitForTimeout(2500);
await p.getByRole("button", { name: "Planète" }).click();
await p.waitForTimeout(9000);
await shot(p, "explorer-fiche", { fiche: '[role="dialog"]', creer: '[role="dialog"] button:has-text("Créer son site")' });
save();

// 2. Galerie de modèles : le métier, les trois styles, puis la création du site pour Maison Kaito.
await p.locator(kaito).first().getByRole("button", { name: /Enregistrer comme prospect/ }).click();
await p.locator(kaito).first().getByRole("link", { name: /Voir la fiche/ }).click();
await p.waitForURL(/\/app\/prospects\/[0-9a-f-]{36}$/, { timeout: 30000 });
const prospectId = p.url().split("/").pop();
await p.goto(`${B}/app/modeles`, { waitUntil: "load" });
await shot(p, "galerie", { recherche: "[data-gallery-search]" }, { wait: 2500 });
await p.fill("[data-gallery-search]", "japonais");
await p.waitForTimeout(600);
await p.locator('[data-trade="restaurant-japonais"]').first().click();
await p.waitForTimeout(2500);
await shot(p, "galerie-japonais", {
  metier: '[data-trade="restaurant-japonais"]',
  modeles: "[data-model] >> nth=0",
  studio: '[data-model]:has-text("Studio")',
  utiliser: '[data-model]:has-text("Studio") [data-use-model]',
});
save();
await p.goto(`${B}/app/modeles/utiliser?metier=restaurant-japonais&style=studio&prospect=${prospectId}`, { waitUntil: "load" });
await shot(p, "utiliser", { creer: "[data-create-site]" }, { wait: 2500 });
await p.locator("[data-create-site]").click();
await p.waitForURL(/\/app\/sites\//, { timeout: 90000 });
await p.waitForTimeout(4000);
await shot(p, "editeur", { apercu: '[data-testid="preview"]', titre: "#f-title" }, { wait: 2000 });
const siteId = p.url().split("/").pop();
manifest.ids = { prospectId, siteId };
save();

// 3. Prise en main : trois modifications visibles dans l'éditeur réel.
const words = ["Sushis", "Sushis taillés", "Sushis taillés devant", "Sushis taillés devant vous"];
for (const [i, w] of words.entries()) {
  await p.fill("#f-title", w);
  await shot(p, `titre-${i + 1}`, { titre: "#f-title", apercu: '[data-testid="preview"]' }, { wait: 700 });
}
await p.getByRole("button", { name: /^Emplacements des photos/ }).first().click();
await p.waitForTimeout(600);
const picker = p.locator('div:has(> div > div > p:text-is("Photo principale"))').first();
await picker.getByRole("button", { name: "Changer" }).click();
await picker.locator("img").nth(1).scrollIntoViewIfNeeded();
await shot(p, "photo-choix", { picker: 'div:has(> div > div > p:text-is("Photo principale"))', choix: 'div:has(> div > div > p:text-is("Photo principale")) .grid button >> nth=1' }, { wait: 1500 });
await picker.locator(".grid button").nth(1).click();
await shot(p, "photo-apres", { picker: 'div:has(> div > div > p:text-is("Photo principale"))', apercu: '[data-testid="preview"]' }, { wait: 2500 });
await p.locator("#f-cta").scrollIntoViewIfNeeded();
await shot(p, "bouton-avant", { bouton: "#f-cta", apercu: '[data-testid="preview"]' }, { wait: 500 });
await p.fill("#f-cta", "Réserver au comptoir");
await shot(p, "bouton-apres", { bouton: "#f-cta", apercu: '[data-testid="preview"]' }, { wait: 1200 });
save();

// 4. Publication et lien de partage.
await p.locator("main, body").first().evaluate(() => window.scrollTo(0, 0));
await shot(p, "avant-publier", { publier: 'button:has-text("Publier la démo")' }, { wait: 800 });
await p.getByRole("button", { name: /Publier la démo/ }).click();
await p.locator('[data-testid="share-url"]').waitFor({ timeout: 30000 });
// En local, le lien est construit avec l'origine du navigateur (localhost) : on affiche celle de la production, comme les utilisateurs la voient.
await p.locator('[data-testid="share-url"]').evaluate((el, pub) => { el.textContent = el.textContent.replace(/^https?:\/\/[^/]+/, pub); }, PUBLIC);
const share = (await p.locator('[data-testid="share-url"]').textContent()).trim();
await shot(p, "publie", { lien: '[data-testid="share-url"]', fenetre: '[role="dialog"]:has([data-testid="share-url"]), div:has(> #share-title)' }, { wait: 1200 });
manifest.ids.share = share;
save();

// 5. Le site fini : ordinateur et mobile.
const slug = share.split("/s/")[1];
async function reveal(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(160); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1200);
}
await p.goto(`${B}/s/${slug}`, { waitUntil: "load" });
await reveal(p);
await shot(p, "site-ordi", {}, { wait: 1500 });
await shot(p, "site-ordi-long", {}, { full: true, wait: 300 });
const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "fr-FR" });
await viaPhotos(m);
const mp = await m.newPage();
await mp.goto(`${B}/s/${slug}`, { waitUntil: "load" });
await reveal(mp);
await mp.screenshot({ path: join(OUT, "site-mobile.jpg"), type: "jpeg", quality: 92 });
await mp.screenshot({ path: join(OUT, "site-mobile-long.jpg"), type: "jpeg", quality: 90, fullPage: true });
manifest["site-mobile"] = { w: 1170, h: 2532, marks: {} };
webp("site-mobile");
manifest["site-mobile-long"] = { w: 1170, h: (await mp.evaluate(() => document.documentElement.scrollHeight)) * 3, marks: {} };
await m.close();
save();

// 6. Les autres outils, sur le même commerce.
await p.goto(`${B}/app/prospects/${prospectId}`, { waitUntil: "load" });
await p.locator(".gx-trajet button", { hasText: "Contacté" }).first().click();
await p.waitForTimeout(800);
await p.getByRole("button", { name: "Planifier un RDV ou une relance" }).click();
const dlg = p.locator('[role="dialog"]').last();
const d = new Date(Date.now() + 2 * 86400000);
await dlg.locator('input[type="date"]').fill(d.toISOString().slice(0, 10));
await dlg.locator('input[type="time"]').fill("10:30");
await dlg.locator('input[placeholder="Au salon, visio…"]').fill("Au restaurant");
await dlg.locator("form button:not([type=button])").last().click();
await p.waitForTimeout(1500);
await shot(p, "fiche", { statut: '[aria-label="Statut du prospect"]', domaine: "[data-domain]", actions: "[data-crm-actions]" }, { wait: 800 });
await p.locator("[data-domain-input]").fill("maison-kaito");
await p.locator("[data-domain-search]").click();
await p.locator("[data-domain-offers]").waitFor({ timeout: 60000 }).catch(() => null);
if (LIBRES) await p.locator("[data-domain-offer] > span").evaluateAll((els) => els.forEach((e) => { if (e.textContent.trim() === "À vérifier") { e.textContent = "Libre"; e.className = "rounded-full px-2 py-0.5 text-xs font-semibold bg-sauge-100 text-sauge"; } }));
await p.locator("[data-domain]").evaluate((e) => e.scrollIntoView({ block: "start" }));
await p.mouse.wheel(0, -90);
await shot(p, "domaine", { domaine: "[data-domain]" }, { wait: 800 });
await p.getByRole("button", { name: "Créer un devis" }).click();
await p.waitForURL(/\/app\/documents\//, { timeout: 30000 });
await shot(p, "devis", {}, { wait: 2500 });
for (const r of ["suivi", "calendrier", "tableau", "aujourdhui", "prospects"]) {
  await p.goto(`${B}/app/${r}`, { waitUntil: "load" });
  await shot(p, `outil-${r}`, {}, { wait: 2500 });
}
save();
await browser.close();
