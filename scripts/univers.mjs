#!/usr/bin/env node
/**
 * Feuilles de style des univers graphiques.
 *
 * Un site ne doit charger que la feuille de SON univers. Les feuilles ne sont donc pas importées par les
 * composants (le bundler les attacherait toutes à chaque page) : elles sont servies comme fichiers statiques,
 * et le rendu du site pose un seul <link> vers la bonne.
 *
 *   node scripts/univers.mjs          régénère public/univers/<id>.css (minifiées, préfixées) et versions.json
 *   node scripts/univers.mjs --check  vérifie que tout est à jour (sans rien écrire) ; code de sortie 1 sinon
 *
 * À relancer après toute modification d'un fichier src/components/univers/<id>.css (un test le rappelle).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import browserslist from "browserslist";
import { browserslistToTargets, transform } from "lightningcss";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src/components/univers");
const out = join(root, "public/univers");
const manifest = join(src, "versions.json");
const check = process.argv.includes("--check");
// Safari compte : préfixes et réécritures pour les versions encore répandues sur iPhone.
const targets = browserslistToTargets(browserslist("defaults, safari >= 15.4, ios_saf >= 15.4"));

const versions = {};
const stale = [];
for (const file of readdirSync(src).filter((f) => f.endsWith(".css")).sort()) {
  const id = file.replace(/\.css$/, "");
  const source = readFileSync(join(src, file));
  const { code } = transform({ filename: file, code: source, minify: true, targets });
  versions[id] = createHash("sha256").update(code).digest("hex").slice(0, 10);
  const target = join(out, file);
  if (!existsSync(target) || !readFileSync(target).equals(code)) {
    stale.push(file);
    if (!check) {
      mkdirSync(out, { recursive: true });
      writeFileSync(target, code);
    }
  }
}
// Feuilles d'univers disparus.
if (existsSync(out)) {
  for (const file of readdirSync(out)) {
    if (!(file.replace(/\.css$/, "") in versions)) {
      stale.push(`${file} (à retirer)`);
      if (!check) rmSync(join(out, file));
    }
  }
}
const json = JSON.stringify(versions, null, 2) + "\n";
const manifestStale = !existsSync(manifest) || readFileSync(manifest, "utf8") !== json;
if (manifestStale && !check) writeFileSync(manifest, json);

if (check && (stale.length || manifestStale)) {
  console.error(`Feuilles d'univers à régénérer (node scripts/univers.mjs) : ${[...stale, manifestStale ? "versions.json" : ""].filter(Boolean).join(", ")}`);
  process.exit(1);
}
console.log(check ? `${Object.keys(versions).length} feuilles d'univers à jour.` : `${Object.keys(versions).length} feuilles d'univers (${stale.length} réécrites).`);
