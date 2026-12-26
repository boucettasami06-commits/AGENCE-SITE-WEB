// Captures des vrais écrans de Websolt pour le film, à partir d'un espace de démonstration (données fictives).
// Usage : app lancée sans Supabase (`npx next start -p 3000`), puis `node film/capture.mjs [--base http://localhost:3000]`.
// Option --data <dossier> : dossier de données de l'app (DEVANTO_DATA_DIR). L'espace de démonstration affiche les offres après la
//   création du site ; avec cette option, le site de démonstration est ouvert dans l'éditeur, comme sur un compte abonné.
// Option --photos <dossier> : photos lues sur place (photos.json) au lieu d'images.pexels.com, quand ce serveur est injoignable.
// Produit film/captures/<id>.jpg (3×) et film/captures/manifest.json (zones utiles et cibles des clics, en pixels de capture).
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "captures");
const B = process.argv.includes("--base") ? process.argv[process.argv.indexOf("--base") + 1] : "http://localhost:3000";
const DATA = process.argv.includes("--data") ? process.argv[process.argv.indexOf("--data") + 1] : null;
const PHOTOS = process.argv.includes("--photos") ? process.argv[process.argv.indexOf("--photos") + 1] : null;
const DSF = 3;
const PUBLIC = "https://websolt.app";
const VIEW = { width: 1600, height: 1000 };
mkdirSync(OUT, { recursive: true });
const manifest = existsSync(join(OUT, "manifest.json")) ? JSON.parse(readFileSync(join(OUT, "manifest.json"), "utf8")) : {};

async function box(p, sel) {
  const b = await p.locator(sel).first().boundingBox();
  return b && { x: Math.round(b.x * DSF), y: Math.round(b.y * DSF), w: Math.round(b.width * DSF), h: Math.round(b.height * DSF) };
}
async function shot(p, id, marks = {}, opts = {}) {
  await p.waitForTimeout(opts.wait ?? 900);
  const entry = { w: (opts.view ?? VIEW).width * DSF, h: (opts.full ? await p.evaluate(() => document.documentElement.scrollHeight) : (opts.view ?? VIEW).height) * DSF, marks: {} };
  for (const [k, sel] of Object.entries(marks)) entry.marks[k] = await box(p, sel).catch(() => null);
  await p.screenshot({ path: join(OUT, `${id}.jpg`), type: "jpeg", quality: 92, fullPage: Boolean(opts.full) });
  manifest[id] = entry;
  console.log("capture", id, JSON.stringify(entry.marks));
}
const save = () => writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: DSF, locale: "fr-FR" });
if (PHOTOS) {
  const list = JSON.parse(readFileSync(join(PHOTOS, "photos.json"), "utf8"));
  await ctx.route((u) => decodeURIComponent(u.href).includes("images.pexels.com"), (route) => {
    const u = decodeURIComponent(route.request().url());
    const id = u.match(/photos\/(\d+)/)?.[1], w = Number(u.match(/[?&]w=(\d+)(?!.*[?&]w=\d)/)?.[1] ?? 1600);
    const f = list.find((x) => x.id === id && w <= x.max);
    if (!f) { console.log("PHOTO ABSENTE", id, w); return route.abort(); }
    return route.fulfill({ path: join(PHOTOS, f.file) });
  });
}
const p = await ctx.newPage();
p.setDefaultTimeout(180000); // La planète et le plan sont lents sans carte graphique.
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
await p.waitForTimeout(5000);
await p.getByRole("button", { name: "Planète" }).click();
await p.waitForTimeout(7000);
await shot(p, "explorer-fiche", { fiche: '[role="dialog"]', creer: '[role="dialog"] button:has-text("Créer son site")' });
save();

await p.getByRole("button", { name: /à Mon CRM/ }).first().click();
await p.waitForTimeout(2500);

// 2. Galerie de modèles : le métier, les trois styles, puis la création du site pour Maison Kaito.
await p.goto(`${B}/app/prospects`, { waitUntil: "load" });
await p.locator('text="Maison Kaito"').first().click();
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
await p.locator('[data-paywall], [data-testid="preview"]').first().waitFor({ timeout: 90000 });
if (DATA) {
  const f = join(DATA, "devanto.json");
  const d = JSON.parse(readFileSync(f, "utf8"));
  const site = Object.values(d.workspaces).flatMap((w) => w.sites).find((x) => x.prospectId === prospectId);
  delete site.content.preview;
  writeFileSync(f, JSON.stringify(d));
  await p.goto(`${B}/app/sites/${site.id}`, { waitUntil: "load" });
}
await p.locator('[data-testid="preview"]').waitFor({ timeout: 60000 });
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
const mp = await m.newPage();
await mp.goto(`${B}/s/${slug}`, { waitUntil: "load" });
await reveal(mp);
await mp.screenshot({ path: join(OUT, "site-mobile.jpg"), type: "jpeg", quality: 92 });
await mp.screenshot({ path: join(OUT, "site-mobile-long.jpg"), type: "jpeg", quality: 90, fullPage: true });
manifest["site-mobile"] = { w: 1170, h: 2532, marks: {} };
manifest["site-mobile-long"] = { w: 1170, h: (await mp.evaluate(() => document.documentElement.scrollHeight)) * 3, marks: {} };
await m.close();
save();

// 6. Les autres outils, sur le même commerce.
await p.goto(`${B}/app/prospects/${prospectId}`, { waitUntil: "load" });
await p.getByRole("button", { name: "Contacté" }).first().click();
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
await p.locator("[data-domain]").scrollIntoViewIfNeeded();
await shot(p, "domaine", { domaine: "[data-domain]" }, { wait: 800 });
await p.getByRole("button", { name: "Créer un devis" }).click();
await p.waitForURL(/\/app\/documents\//, { timeout: 30000 });
await shot(p, "devis", {}, { wait: 2500 });
for (const r of ["calendrier", "tableau"]) {
  await p.goto(`${B}/app/${r}`, { waitUntil: "load" });
  await shot(p, `outil-${r}`, {}, { wait: 2500 });
}
save();
await browser.close();
