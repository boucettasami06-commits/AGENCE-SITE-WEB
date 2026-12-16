/**
 * Télécharge les photos d'ambiance Pexels en 3840 px, applique les recadrages
 * nécessaires, puis écrit dans public/images/pexels/ :
 *   nom.jpg  (source pour next/image, qui sert ensuite AVIF/WebP à la volée)
 *   nom.avif + nom.webp (versions pré-converties, pour un usage direct)
 *
 *   node scripts/prepare-pexels.mjs            → fichiers manquants seulement
 *   node scripts/prepare-pexels.mjs --force    → tout refaire
 *
 * L'étalonnage commun (teinte nude, noirs adoucis) est appliqué en CSS
 * (classe .photo-grade) pour qu'il s'applique aussi aux futures photos.
 */
import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "public", "images", "pexels");
const FORCE = process.argv.includes("--force");
mkdirSync(OUT, { recursive: true });

/** crop : fractions [haut, droite, bas, gauche] à retirer */
export const PHOTOS = [
  { name: "hero-4k", id: 6941115, subject: "Mains aux ongles nude sur tissu blanc" },
  // Le haut de la photo montre le logo d'un autre salon sur le tablier : on le retire.
  { name: "etape-1-preparation", id: 6135675, subject: "Lime et préparation de l'ongle", crop: [0.3, 0, 0, 0] },
  { name: "etape-2-cuticules", id: 16041434, subject: "Travail de précision à la fraise" },
  { name: "etape-3-pose", id: 35103940, subject: "Application du vernis nude" },
  { name: "etape-4-finition", id: 34941685, subject: "Main manucurée, perles, tissu clair" },
  { name: "ambiance-01", id: 17280274, subject: "Manucure nude et paillettes" },
  { name: "ambiance-02", id: 34941704, subject: "Main, fleur blanche et perles" },
  { name: "ambiance-03", id: 35491156, subject: "Nude et nail art floral" },
  { name: "ambiance-04", id: 15001876, subject: "Mains, bagues dorées, maille douce" },
  { name: "produit", id: 20849460, subject: "Flacons de vernis rose et blanc" },
  { name: "texture-soie-01", id: 7988399, subject: "Soie crème ondulée" },
  { name: "texture-soie-02", id: 7946623, subject: "Satin blanc" },
];

for (const p of PHOTOS) {
  const jpg = join(OUT, `${p.name}.jpg`);
  if (existsSync(jpg) && !FORCE) {
    console.log("  conservé ", p.name);
    continue;
  }
  const url = `https://images.pexels.com/photos/${p.id}/pexels-photo-${p.id}.jpeg?auto=compress&cs=tinysrgb&w=3840`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${p.name} : HTTP ${res.status}`);
  let img = sharp(Buffer.from(await res.arrayBuffer())).rotate();
  if (p.crop) {
    const { width, height } = await img.metadata();
    const [t, r, b, l] = p.crop;
    img = sharp(
      await img
        .extract({
          left: Math.round(width * l),
          top: Math.round(height * t),
          width: Math.round(width * (1 - l - r)),
          height: Math.round(height * (1 - t - b)),
        })
        .toBuffer(),
    );
  }
  const base = img.resize({ width: 3840, height: 3840, fit: "inside", withoutEnlargement: true });
  await base.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(jpg);
  await base.clone().webp({ quality: 76 }).toFile(join(OUT, `${p.name}.webp`));
  await base.clone().avif({ quality: 52, effort: 4 }).toFile(join(OUT, `${p.name}.avif`));
  console.log("  préparé  ", p.name);
}
