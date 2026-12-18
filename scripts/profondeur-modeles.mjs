// Liste les photos mises en scène par le style Immersif (ouverture et étapes de chaque métier) et les télécharge
// en petite taille dans un dossier, pour le calcul des cartes de profondeur :
//   node scripts/profondeur-modeles.mjs <dossier>
//   python3 scripts/profondeur.py <modele.onnx> <dossier> public/modeles/depth 512
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, "src/lib/catalog/data");
const out = process.argv[2];
if (!out) throw new Error("Indiquez le dossier de destination.");
mkdirSync(out, { recursive: true });
const done = path.join(root, "public/modeles/depth");
const ids = new Set();
for (const f of readdirSync(dir).filter((f) => f.endsWith(".ts") && f !== "index.ts")) {
  const t = (await import(pathToFileURL(path.join(dir, f)).href)).default;
  for (const rank of [0, t.scene.hero, ...t.scene.chapters.map((c) => c.photo)]) if (t.photos[rank]) ids.add(t.photos[rank].id);
}
let fetched = 0;
for (const id of ids) {
  if (existsSync(path.join(done, `${id}.jpg`)) || existsSync(path.join(out, `${id}.jpg`))) continue;
  const res = await fetch(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=768&fm=jpg`);
  if (!res.ok) { console.log("introuvable", id, res.status); continue; }
  writeFileSync(path.join(out, `${id}.jpg`), Buffer.from(await res.arrayBuffer()));
  fetched++;
}
console.log(`${ids.size} photo(s) mises en scène, ${fetched} téléchargée(s).`);
