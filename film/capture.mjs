// Captures des vrais écrans de Websolt D pour le film, à partir d'un espace de démonstration (données fictives).
// Usage : app lancée sans Supabase, avec un magasin local rempli de commerces fictifs dont « Maison Kaito »
//   DEVANTO_DATA_DIR=<dossier> NEXT_PUBLIC_SITE_URL=https://websolt.app npx next dev -p 3100
//   node film/capture.mjs --base http://localhost:3100 --data <dossier>/devanto.json [--cookie <dv_demo>] [--photos <dossier>] [--fonts <dossier>]
// --photos : photos Pexels déjà téléchargées (<id>.jpg), quand la machine n'a pas accès à images.pexels.com.
// --fonts  : fichiers woff2 des polices du site généré, quand Google Fonts est inaccessible.
// Produit film/captures/<id>.webp (3×) et film/captures/manifest.json (zones utiles et cibles des clics, en pixels de capture).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "captures");
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const B = arg("--base", "http://localhost:3100"), DATA = arg("--data"), PHOTOS = arg("--photos"), FONTS = arg("--fonts"), CARTE = arg("--carte");
const DSF = 3;
const VIEW = { width: 1600, height: 1000 };
const manifest = JSON.parse(readFileSync(join(OUT, "manifest.json"), "utf8"));
const save = () => writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
async function context(opts) {
  const ctx = await browser.newContext({ deviceScaleFactor: DSF, locale: "fr-FR", ...opts });
  await ctx.addCookies([{ name: "dv_demo", value: arg("--cookie", "demo-0000-1111-2222-333344445555"), url: B }]);
  if (PHOTOS) await ctx.route(/images\.pexels\.com/, (r) => {
    const id = decodeURIComponent(r.request().url()).match(/photos\/(\d+)\//)?.[1];
    return id && existsSync(join(PHOTOS, `${id}.jpg`)) ? r.fulfill({ path: join(PHOTOS, `${id}.jpg`), contentType: "image/jpeg" }) : r.continue();
  });
  const face = (n, f, s, w) => `@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${readFileSync(join(FONTS, f)).toString("base64")}) format("woff2");font-style:${s};font-weight:${w}}`;
  const css = "nextjs-portal{display:none!important}" + (FONTS ? face("Film Instrument", "instrument-serif-latin-400-normal.woff2", "normal", 400) + face("Film Instrument", "instrument-serif-latin-400-italic.woff2", "italic", 400) + face("Film Inter", "inter-latin-wght-normal.woff2", "normal", "100 900") + 'html{--font-instrument:"Film Instrument"!important;--font-sans:"Film Inter"!important;--font-texte-origine:"Film Inter",sans-serif!important}body{--font-instrument:"Film Instrument"!important}.st-root{--font-sans:"Film Inter"!important}' : "");
  await ctx.addInitScript((c) => {
    const add = () => { const s = document.createElement("style"); s.textContent = c; document.documentElement.append(s); };
    document.documentElement ? add() : document.addEventListener("readystatechange", add, { once: true });
  }, css);
  const p = await ctx.newPage();
  p.setDefaultTimeout(60000);
  p.on("pageerror", (e) => console.log("ERREUR PAGE", e.message.slice(0, 160)));
  p.on("dialog", (d) => d.accept());
  return p;
}
async function shot(p, id, marks = {}, { wait = 900, view = VIEW, full = false } = {}) {
  await p.waitForTimeout(wait);
  const entry = { w: view.width * DSF, h: (full ? await p.evaluate(() => document.documentElement.scrollHeight) : view.height) * DSF, marks: {}, file: `${id}.${full ? "jpg" : "webp"}` };
  for (const [k, sel] of Object.entries(marks)) {
    const b = await (typeof sel === "string" ? p.locator(sel) : sel).first().boundingBox({ timeout: 3000 }).catch(() => null);
    entry.marks[k] = b && Object.fromEntries([["x", b.x], ["y", b.y], ["w", b.width], ["h", b.height]].map(([n, v]) => [n, Math.round(v * DSF)]));
  }
  const tmp = join(OUT, full ? `${id}.jpg` : `${id}.png`);
  await p.screenshot({ path: tmp, fullPage: full, ...(full ? { type: "jpeg", quality: 90 } : {}) });
  if (!full) { execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", tmp, "-c:v", "libwebp", "-quality", "90", join(OUT, `${id}.webp`)]); rmSync(tmp); }
  manifest[id] = entry;
  save();
  console.log("capture", id, JSON.stringify(entry.marks));
}
const step = async (name, f) => { if (arg("--only") && !arg("--only").split(",").includes(name)) return; try { await f(); } catch (e) { console.log("ÉCHEC", name, e.message.slice(0, 400)); await p.screenshot({ path: `/tmp/echec-${name}.png` }); } };

const p = await context({ viewport: VIEW });
const store = () => Object.values(JSON.parse(readFileSync(DATA, "utf8")).workspaces)[0];
const prospectId = store().prospects.find((x) => x.name === "Maison Kaito").id;

// 1. Explorateur : la planète, puis le commerce choisi.
await step("explorer", async () => {
  await p.goto(`${B}/app/explorer?q=Lyon&pays=France&source=demo&metier=Restaurant`, { waitUntil: "load" });
  await p.waitForTimeout(6000);
  await p.getByRole("button", { name: "Planète" }).click();
  await p.waitForTimeout(12000);
  const kaito = '[data-id]:has-text("Maison Kaito")';
  await p.locator(kaito).first().scrollIntoViewIfNeeded();
  await shot(p, "explorer", { carte: kaito, planete: "canvas" }, { wait: 800 });
  await p.locator(kaito).first().click();
  await p.waitForTimeout(6000);
  // Sans accès au fond de carte, on pose à sa place celui d'une capture réelle (même style, même ville).
  if (CARTE) await p.evaluate((src) => {
    const m = [...document.querySelectorAll("p")].find((x) => x.textContent.includes("Le fond de carte ne répond pas"));
    if (!m) return;
    m.textContent = "";
    m.style.cssText = `position:absolute;inset:0;background:url(${src}) center/cover no-repeat`;
    const c = document.createElement("span");
    c.textContent = "OpenFreeMap © OpenMapTiles Data from OpenStreetMap";
    c.style.cssText = "position:absolute;right:0;bottom:0;left:0;padding:14px 14px 12px;background:#fff;color:#0a0a0a;font-size:12px;text-align:right";
    m.append(c);
  }, `data:image/jpeg;base64,${readFileSync(CARTE).toString("base64")}`);
  await shot(p, "explorer-fiche", { fiche: '[role="dialog"]', creer: '[role="dialog"] button:has-text("Créer son site")' }, { wait: 1500 });
});

// 2. Galerie de modèles : le métier, les trois styles, puis la création du site pour Maison Kaito.
await step("galerie", async () => {
  await p.goto(`${B}/app/modeles`, { waitUntil: "load" });
  await p.waitForTimeout(2500);
  await p.fill("[data-gallery-search]", "japonais");
  await p.waitForTimeout(800);
  await p.locator('[data-trade="restaurant-japonais"]').first().click();
  await p.waitForTimeout(3500);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 250); });
  await shot(p, "galerie-japonais", { metier: '[data-trade="restaurant-japonais"]', modeles: "[data-model] >> nth=0", studio: '[data-model]:has-text("Studio")', utiliser: '[data-model]:has-text("Studio") [data-use-model]' });
  await p.goto(`${B}/app/modeles/utiliser?metier=restaurant-japonais&style=studio&prospect=${prospectId}`, { waitUntil: "load" });
  await shot(p, "utiliser", { creer: "[data-create-site]" }, { wait: 3000 });
  if (!store().sites.length) {
    await p.locator("[data-create-site]").click();
    await p.waitForTimeout(12000);
    // L'espace de démonstration garde le site derrière l'offre : pour le film, on ouvre l'éditeur comme avec un abonnement.
    const d = JSON.parse(readFileSync(DATA, "utf8"));
    for (const s of Object.values(d.workspaces)[0].sites) delete s.content.preview;
    writeFileSync(DATA, JSON.stringify(d));
  }
});

// 3. Prise en main : trois modifications visibles dans l'éditeur réel, puis publication.
await step("editeur", async () => {
  const site = store().sites[0];
  await p.goto(`${B}/app/sites/${site.id}`, { waitUntil: "load" });
  await p.waitForTimeout(5000);
  await shot(p, "editeur", { apercu: '[data-testid="preview"]', titre: "#f-title" }, { wait: 2000 });
  for (const [i, w] of ["Sushis", "Sushis taillés", "Sushis taillés devant", "Sushis taillés devant vous"].entries()) {
    await p.fill("#f-title", w);
    if (i === 0) await p.locator("#f-title").evaluate((e) => e.scrollIntoView({ block: "center" }));
    await shot(p, `titre-${i + 1}`, { titre: "#f-title", apercu: '[data-testid="preview"]' }, { wait: 700 });
  }
  await p.getByRole("button", { name: /^Emplacements des photos/ }).first().click();
  await p.waitForTimeout(600);
  const pick = 'div:has(> div > div > p:text-is("Photo principale"))';
  const picker = p.locator(pick).first();
  await picker.getByRole("button", { name: "Changer" }).click();
  await picker.locator("img").nth(1).evaluate((e) => e.scrollIntoView({ block: "center" }));
  await shot(p, "photo-choix", { picker: pick, choix: `${pick} .grid button >> nth=1` }, { wait: 1500 });
  await picker.locator(".grid button").nth(1).click();
  await shot(p, "photo-apres", { picker: pick, apercu: '[data-testid="preview"]' }, { wait: 2500 });
  await p.locator("#f-cta").evaluate((e) => e.scrollIntoView({ block: "center" }));
  await shot(p, "bouton-avant", { bouton: "#f-cta", apercu: '[data-testid="preview"]' }, { wait: 700 });
  await p.fill("#f-cta", "Réserver au comptoir");
  await shot(p, "bouton-apres", { bouton: "#f-cta", apercu: '[data-testid="preview"]' }, { wait: 1500 });
  await p.waitForTimeout(2500);
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot(p, "avant-publier", { publier: 'button:has-text("Publier la démo")' }, { wait: 800 });
  await p.getByRole("button", { name: /Publier la démo/ }).click();
  await p.locator('[data-testid="share-url"]').waitFor();
  // En local, le lien porte l'adresse de la machine : on affiche celle du site public.
  await p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/https?:\/\/localhost:\d+/g, "https://websolt.app"); });
  await shot(p, "publie", { lien: '[data-testid="share-url"]' }, { wait: 1500 });
});

// 4. Le site publié, sur ordinateur et sur mobile.
await step("site", async () => {
  const slug = store().sites[0].slug;
  const reveal = async (q) => {
    const h = await q.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 500) { await q.evaluate((v) => window.scrollTo(0, v), y); await q.waitForTimeout(160); }
    await q.evaluate(() => window.scrollTo(0, 0));
    await q.waitForTimeout(900);
  };
  const w = await context({ viewport: VIEW, reducedMotion: "reduce" });
  await w.goto(`${B}/s/${slug}`, { waitUntil: "load" });
  await reveal(w);
  await shot(w, "site-ordi-long", {}, { full: true });
  const m = await context({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  await m.goto(`${B}/s/${slug}`, { waitUntil: "load" });
  await reveal(m);
  await shot(m, "site-mobile-long", {}, { full: true, view: { width: 390, height: 844 } });
});

// 5. Les autres outils, sur le même commerce.
await step("outils", async () => {
  await p.goto(`${B}/app/prospects/${prospectId}`, { waitUntil: "load" });
  await p.waitForTimeout(1500);
  await p.locator('ol[aria-label="Statut du prospect"]').getByRole("button", { name: /Contacté/ }).click();
  await p.waitForTimeout(1000);
  await p.getByRole("button", { name: "Planifier un RDV ou une relance" }).click();
  const dlg = p.locator('[role="dialog"]').last();
  await dlg.locator('input[type="date"]').fill(new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10));
  await dlg.locator('input[type="time"]').fill("10:30");
  await dlg.locator('input[placeholder="Au salon, visio…"], input[type="text"]').last().fill("Au restaurant");
  await dlg.locator("form button:not([type=button])").last().click();
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot(p, "fiche", { statut: '[aria-label="Statut du prospect"]' });
  await p.locator("[data-domain-input]").fill("maison-kaito.fr");
  await p.locator("[data-domain]").first().evaluate((e) => e.scrollIntoView({ block: "center" }));
  await shot(p, "domaine", { domaine: "[data-domain]" });
  await p.getByRole("button", { name: "Créer un devis" }).first().click();
  await p.waitForURL(/\/app\/documents\//);
  await shot(p, "devis", {}, { wait: 2500 });
  for (const r of ["calendrier", "tableau"]) {
    await p.goto(`${B}/app/${r}`, { waitUntil: "load" });
    await shot(p, `outil-${r}`, {}, { wait: 2500 });
  }
});
await browser.close();
