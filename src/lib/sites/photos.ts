import type { TemplateId } from "../types";

export interface LibraryPhoto {
  src: string;
  alt: string;
  group: TemplateId;
}

/** Photos libres de droits (licence Unsplash), stockées dans /public/photos. */
export const PHOTO_LIBRARY: LibraryPhoto[] = [
  { src: "/photos/restaurant-salle.jpg", alt: "Salle de restaurant chaleureuse", group: "restaurant" },
  { src: "/photos/restaurant-table.jpg", alt: "Table dressée avec assiettes", group: "restaurant" },
  { src: "/photos/restaurant-chef.jpg", alt: "Chef en cuisine, flamme en action", group: "restaurant" },
  { src: "/photos/restaurant-cafe.jpg", alt: "Salle de café aux tons bois", group: "restaurant" },
  { src: "/photos/restaurant-plats.jpg", alt: "Plats colorés servis à table", group: "restaurant" },
  { src: "/photos/restaurant-terrasse.jpg", alt: "Terrasse de restaurant", group: "restaurant" },
  { src: "/photos/coiffure-salon.jpg", alt: "Salon de coiffure lumineux", group: "coiffure" },
  { src: "/photos/coiffure-brushing.jpg", alt: "Coiffeuse réalisant un brushing", group: "coiffure" },
  { src: "/photos/coiffure-barbier.jpg", alt: "Barbier aux murs de briques", group: "coiffure" },
  { src: "/photos/coiffure-noir-blanc.jpg", alt: "Salon de coiffure en noir et blanc", group: "coiffure" },
  { src: "/photos/coiffure-rasage.jpg", alt: "Rasage traditionnel chez le barbier", group: "coiffure" },
  { src: "/photos/coiffure-cheveux.jpg", alt: "Chevelure soignée", group: "coiffure" },
  { src: "/photos/artisan-menuiserie.jpg", alt: "Menuisier à la scie circulaire", group: "artisan" },
  { src: "/photos/artisan-electricien.jpg", alt: "Électricien au travail", group: "artisan" },
  { src: "/photos/artisan-perceuse.jpg", alt: "Perçage sur chantier", group: "artisan" },
  { src: "/photos/artisan-plomberie.jpg", alt: "Installation de tuyauterie", group: "artisan" },
];

export const photosFor = (t: TemplateId) => PHOTO_LIBRARY.filter((p) => p.group === t);

/** Mots de l'activité → photos à mettre en avant. */
const AFFINITY: [RegExp, string[]][] = [
  [/barb/i, ["barbier", "rasage", "noir-blanc"]],
  [/coiff|salon|beaut/i, ["salon", "brushing", "cheveux"]],
  [/caf|th[ée]|brunch|bar\b/i, ["cafe", "terrasse", "table"]],
  [/pizz|burger|cr[êe]p|kebab|snack/i, ["plats", "chef", "terrasse"]],
  [/[ée]lec/i, ["electricien", "perceuse"]],
  [/menuis|charp|[ée]b[ée]n/i, ["menuiserie", "perceuse"]],
  [/plomb|chauff|sanit/i, ["plomberie", "perceuse"]],
];

/**
 * Photos de la bibliothèque pour un commerce : celles qui collent à son activité d'abord,
 * puis le reste dans un ordre propre au site (`random` reproductible).
 */
export function pickPhotos(t: TemplateId, activity: string, random: () => number, count = 4) {
  const keys = AFFINITY.find(([re]) => re.test(activity))?.[1] ?? [];
  const score = (p: LibraryPhoto) => (keys.some((k) => p.src.includes(`-${k}.`)) ? 1 : 0);
  return photosFor(t)
    .map((p) => ({ p, k: score(p) * 10 + random() }))
    .sort((a, b) => b.k - a.k)
    .slice(0, count)
    .map((x) => x.p.src);
}
