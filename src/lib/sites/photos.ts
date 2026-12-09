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
