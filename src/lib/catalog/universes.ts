import type { UniverseId } from "./types";

/** Grandes familles de style, pour le filtre « style graphique » de la bibliothèque. */
export type StyleFamily = "luxe" | "minimal" | "galactique" | "nature" | "tech" | "editorial" | "feminin" | "industriel" | "gourmand" | "creatif" | "classique";

export const FAMILIES: { id: StyleFamily; name: string }[] = [
  { id: "luxe", name: "Luxe et prestige" },
  { id: "minimal", name: "Minimaliste" },
  { id: "editorial", name: "Éditorial" },
  { id: "feminin", name: "Premium féminin" },
  { id: "nature", name: "Nature et artisanat" },
  { id: "gourmand", name: "Gourmand et chaleureux" },
  { id: "industriel", name: "Industriel et architectural" },
  { id: "tech", name: "Moderne et technologique" },
  { id: "galactique", name: "Galactique" },
  { id: "creatif", name: "Créatif et artistique" },
  { id: "classique", name: "Classiques Websolt" },
];

export interface Universe {
  id: UniverseId;
  name: string;
  family: StyleFamily;
  /** Une phrase : ce qui fait reconnaître l'univers au premier coup d'œil. */
  pitch: string;
  /** Couleur d'accent par défaut (chaque modèle peut porter la sienne ; l'éditeur permet d'en changer). */
  accent: string;
  /** Deux traits qui le caractérisent (affichés sur la fiche de chaque modèle). */
  traits: [string, string];
  /** Maquette retrouvée dans les anciens projets (reprise et adaptée) ou univers créé pour la bibliothèque. */
  origin: "recupere" | "nouveau";
}

export const UNIVERSES: Universe[] = [
  { id: "couture", traits: ["Titres en italique dorée", "Prestations numérotées à filets"], name: "Noir couture", family: "luxe", accent: "#c9a96e", origin: "recupere", pitch: "Noir profond, filets d'or et grands titres en italique : l'allure d'une maison de couture." },
  { id: "grandcru", traits: ["Offres en étiquettes de cuvée", "Mention verticale et doubles filets"], name: "Grand cru", family: "luxe", accent: "#c9a66b", origin: "recupere", pitch: "Vert bouteille, ivoire et or : des étiquettes de cuvée, une mention verticale, le ton d'un domaine." },
  { id: "ivoire", traits: ["Photos en arche", "Boutons pilule et tons poudrés"], name: "Ivoire sensoriel", family: "feminin", accent: "#b98a7a", origin: "recupere", pitch: "Ivoire, nude et rose poudré, photos en arche, boutons pilule : une douceur très soignée." },
  { id: "auteur", traits: ["Grille de journal à filets", "Sommaire en chiffres romains"], name: "Table d'auteur", family: "editorial", accent: "#7a1f24", origin: "recupere", pitch: "Une grille de journal à filets noirs, un titre immense, un sommaire en chiffres romains." },
  { id: "alveole", traits: ["Motif en nid d'abeille et lumière froide", "Boutons à pans coupés"], name: "Alvéole", family: "industriel", accent: "#c5a46d", origin: "recupere", pitch: "Noir architectural, nid d'abeille lumineux, capitales larges et boutons à pans coupés : un lieu de caractère." },
  { id: "velours", traits: ["Grands titres à l'italique colorée", "Sections numérotées, brun, crème et laiton"], name: "Velours", family: "gourmand", accent: "#74212b", origin: "recupere", pitch: "Brun chaud, crème et laiton, grandes capitales fines et italiques colorées : la chaleur d'une belle maison." },
  { id: "epure", traits: ["Grille stricte et grands blancs", "Tarifs en tableau fin"], name: "Épure", family: "minimal", accent: "#1f1f1f", origin: "nouveau", pitch: "Beaucoup de blanc, une grille stricte, de petites capitales : rien de trop." },
  { id: "galaxie", traits: ["Halos et cartes de verre", "Déroulé en constellation"], name: "Galaxie", family: "galactique", accent: "#8b7bff", origin: "nouveau", pitch: "Nuit profonde, halos lumineux, cartes de verre et orbites : un site qui semble flotter." },
  { id: "terroir", traits: ["Photos en galets", "Cachet d'artisan au nom du commerce"], name: "Terroir", family: "nature", accent: "#5c6b3c", origin: "nouveau", pitch: "Papier de lin, verts et terres, formes organiques et grandes photos : la matière avant tout." },
  { id: "pulse", traits: ["Ouverture en cases asymétriques", "Libellés en police de code"], name: "Pulse", family: "tech", accent: "#2f6bff", origin: "nouveau", pitch: "Cases asymétriques, chiffres en avant, libellés en police de code : net, rapide, actuel." },
  { id: "beton", traits: ["Titres condensés géants", "Grille de construction apparente"], name: "Béton", family: "industriel", accent: "#e2572b", origin: "nouveau", pitch: "Gris béton, grille apparente, capitales condensées et photos contrastées : brut et construit." },
  { id: "affiche", traits: ["Aplats vifs et formes découpées", "Prix sur étiquettes inclinées"], name: "Affiche", family: "creatif", accent: "#ff5a3c", origin: "nouveau", pitch: "Aplats vifs, titres géants, formes découpées et étiquettes inclinées : un site comme une affiche." },
  { id: "ardoise", traits: ["Carte écrite à la craie", "Liseré vichy"], name: "Ardoise", family: "gourmand", accent: "#c8553d", origin: "nouveau", pitch: "Ardoise à la craie, nappe crème et écriture à la main : la chaleur d'une adresse de quartier." },
  { id: "comptoir", traits: ["Store de boutique festonné", "Étiquettes de prix à œillet"], name: "Comptoir", family: "gourmand", accent: "#e07a3f", origin: "nouveau", pitch: "Étiquettes de prix, cartes arrondies, couleurs franches : la vitrine accueillante d'un commerce." },
];

export const universeById = (id: string | null | undefined): Universe | null => UNIVERSES.find((u) => u.id === id) ?? null;
export const isUniverse = (id: unknown): id is UniverseId => typeof id === "string" && UNIVERSES.some((u) => u.id === id);
