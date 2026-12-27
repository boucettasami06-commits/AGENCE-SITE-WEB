import type { SectorId } from "./types";

/** Secteurs de la galerie et métiers prévus pour chacun (l'ordre est celui de l'affichage). */
export const SECTORS: { id: SectorId; name: string; short: string; trades: string[] }[] = [
  { id: "restauration", name: "Restauration", short: "Restaurants, cafés, traiteurs", trades: ["bistrot", "restaurant-gastronomique", "restaurant-japonais", "restaurant-mexicain", "restaurant-italien", "pizzeria", "burger", "restaurant-libanais", "restaurant-indien", "fruits-de-mer", "brunch-cafe", "bar-a-vin", "food-truck", "traiteur"] },
  { id: "beaute", name: "Beauté et bien-être", short: "Salons, instituts, spas", trades: ["salon-de-coiffure", "coiffure-femme", "barbier", "institut-de-beaute", "onglerie", "spa", "massage"] },
  { id: "immobilier", name: "Immobilier", short: "Agences, prestige, gestion locative", trades: ["agence-immobiliere", "immobilier-de-prestige", "gestion-locative"] },
  { id: "sante", name: "Santé", short: "Cabinets et praticiens", trades: ["dentiste", "kinesitherapeute", "osteopathe", "cabinet-medical", "opticien"] },
  { id: "sport", name: "Sport", short: "Salles, studios, clubs", trades: ["salle-de-sport", "coach-sportif", "studio-de-yoga", "pilates", "boxe", "club-de-padel"] },
  { id: "habitat", name: "Artisans et habitat", short: "Travaux et entretien", trades: ["plombier", "electricien", "menuisier", "peintre", "paysagiste", "renovation"] },
  { id: "automobile", name: "Automobile", short: "Garages et véhicules", trades: ["garage", "carrosserie", "detailing", "concessionnaire", "location-de-vehicules"] },
  { id: "hebergement", name: "Hébergement", short: "Hôtels, gîtes, campings", trades: ["hotel", "chambre-d-hotes", "gite", "camping", "location-saisonniere"] },
  { id: "boutiques", name: "Boutiques", short: "Commerces, caves, domaines", trades: ["fleuriste", "boulangerie", "epicerie-fine", "domaine-viticole", "boutique-de-mode", "bijouterie"] },
  { id: "creatifs", name: "Créatifs et événementiel", short: "Image, décoration, réceptions", trades: ["photographe", "videaste", "architecte-d-interieur", "wedding-planner", "lieu-de-reception"] },
  { id: "services", name: "Services", short: "Conciergerie, conseil, formation", trades: ["conciergerie", "cabinet-de-conseil", "organisme-de-formation"] },
];

export const VARIANTS = [
  { id: "signature", name: "Signature", pitch: "Sobre et haut de gamme : de grandes photos, une belle typographie, l'action principale visible dès l'ouverture." },
  { id: "studio", name: "Studio", pitch: "Une mise en page éditoriale affirmée : du rythme, des compositions décalées, une offre mise en scène." },
  { id: "immersif", name: "Immersif", pitch: "Une mise en scène en profondeur : la caméra avance dans l'image, le métier se découvre en mouvement." },
] as const;
