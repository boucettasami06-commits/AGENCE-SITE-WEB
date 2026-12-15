/**
 * Génère le visuel fixe du site de l'institut (/institut) à partir de la vraie scène 3D :
 * public/institut/affiche/paysage.webp (3840×2160) et portrait.webp (1290×2796).
 * Usage : npm run dev (port 3000) puis `node scripts/affiche-institut.mjs [url]`.
 */
import { createRequire } from "node:module";
// Playwright n’est pas une dépendance du projet : installé à part (npx playwright install chromium).
const { chromium } = createRequire(import.meta.url)("playwright");
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000";
const formats = [
  { nom: "paysage", largeur: 3840, hauteur: 2160 },
  { nom: "portrait", largeur: 1290, hauteur: 2796 },
];

const navigateur = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const f of formats) {
  const page = await navigateur.newPage({ viewport: { width: f.largeur, height: f.hauteur }, deviceScaleFactor: 1 });
  await page.goto(`${base}/institut?affiche`, { waitUntil: "load" });
  await page.addStyleTag({ content: "header, [data-hero] > .relative, nextjs-portal { visibility: hidden !important; }" });
  await page.waitForFunction(() => document.documentElement.dataset.afficheprete === "1", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  const tampon = await page.locator("[data-hero] .sticky").screenshot({ type: "png" });
  await sharp(tampon).webp({ quality: 92, effort: 6, smartSubsample: true }).toFile(`public/institut/affiche/${f.nom}.webp`);
  console.log(`✓ ${f.nom} ${f.largeur}×${f.hauteur}`);
  await page.close();
}
await navigateur.close();
