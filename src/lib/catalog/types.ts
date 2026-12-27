import type { SiteFont } from "../types";

/** Les trois directions artistiques proposées pour chaque métier. */
export type VariantId = "signature" | "studio" | "immersif";

/**
 * Univers graphiques de la bibliothèque : chacun a sa propre mise en page, sa typographie et ses sections,
 * au lieu d'habiller une même structure. Un site d'univers garde le contenu habituel (prestations, sections, photos).
 */
export type UniverseId = "couture" | "grandcru" | "ivoire" | "auteur" | "epure" | "galaxie" | "terroir" | "pulse" | "beton" | "affiche" | "ardoise" | "comptoir" | "alveole" | "velours";

export type SectorId = "restauration" | "beaute" | "sante" | "sport" | "habitat" | "automobile" | "hebergement" | "boutiques" | "creatifs" | "immobilier" | "services";

/** Action commerciale du site : chaque mode a son formulaire (aucun n'envoie de demande en démonstration). */
export type BookingMode = "table" | "rdv" | "devis" | "sejour" | "essai" | "commande" | "estimation" | "contact";

export type BlockType = "offer" | "feature" | "plans" | "steps" | "planning" | "facts" | "faq" | "team" | "zone" | "gallery" | "booking";

/** Élément d'une section. Le sens de chaque champ dépend du type de section (voir SiteBlock). */
export interface BlockItem {
  title: string;
  text?: string;
  value?: string;
  points?: string[];
}

/**
 * Section d'un site issu d'un modèle. Même forme pour toutes, pour rester modifiable dans l'éditeur :
 * - offer    : la liste des prestations du site (carte, soins, tarifs…) ; title, kicker, text (note sous la liste)
 * - feature  : un gros plan (plat signature, chambre, plateau technique) ; title, text, photo, items = points clés (title seul)
 * - plans    : formules, menus, abonnements, chambres ; items = { title: nom, value: prix, text, points }
 * - steps    : déroulé ou méthode ; items = { title, text }
 * - planning : planning de la semaine ; items = { title: jour, points: ["07:00 · Cross training", …] }
 * - facts    : informations pratiques en chiffres ; items = { value, title: libellé }
 * - faq      : questions fréquentes ; items = { title: question, text: réponse }
 * - team     : équipe ; items = { title: nom, value: rôle, text }
 * - zone     : secteur d'intervention ; text, items = { title: commune }
 * - gallery  : photos ; title, items = { title: légende } (une par photo de la galerie)
 * - booking  : action commerciale ; title, text, mode
 */
export interface SiteBlock {
  type: BlockType;
  title?: string;
  kicker?: string;
  text?: string;
  items?: BlockItem[];
  mode?: BookingMode;
  /** Rang de la photo utilisée (0 : photo principale, 1 et plus : galerie). */
  photo?: number;
}

/** Photo de la banque Pexels (licence libre, sans attribution) : identifiant, description et cadrage. */
export interface Shot {
  id: number;
  alt: string;
  /** Point à garder visible quand la photo est rognée (valeur CSS object-position, ex. « 50% 30% »). */
  focus?: string;
}

/** Horaires d'une journée : null si fermé, sinon les créneaux. */
export type DayPreset = null | [string, string][];

export interface CatalogTrade {
  /** Identifiant dans l'adresse : minuscules et tirets. */
  id: string;
  sector: SectorId;
  /** Nom du métier dans la galerie. */
  name: string;
  /** Mots que l'on peut taper pour le trouver (minuscules, sans accent inutile). */
  synonyms: string[];
  /** Activité affichée sur le site. */
  activity: string;
  /** Commerce fictif de la démonstration (le même pour les trois styles). */
  business: { name: string; address: string; postalCode: string; city: string; phone: string; email: string };
  /** Direction artistique du métier : couleur d'accent, encre (fond sombre), papier (fond clair), police de titre. */
  look: { accent: string; ink: string; paper: string; font: SiteFont };
  /** Accroche. {name} et {city} sont remplacés par le commerce réel à la création d'un projet. */
  title: string;
  /** Sous-titre court (une ligne). */
  tagline: string;
  /** Présentation en deux paragraphes séparés par une ligne vide. */
  intro: string;
  /** Bouton principal (« Réserver une table ») et bouton secondaire (« Voir la carte »). */
  cta: string;
  ctaMore: string;
  /** Prestations : [groupe, nom, description, prix]. Le groupe sert de rubrique (« Entrées », « Soins du visage »). */
  services: [string, string, string, string][];
  /** Lundi → dimanche. */
  hours: DayPreset[];
  /** Sections du site, dans l'ordre. Une section « offer » et une section « booking » sont obligatoires. */
  blocks: SiteBlock[];
  /** photos[0] : photo principale (paysage, large). Puis au moins cinq autres. */
  photos: Shot[];
  /**
   * Mise en scène de la version Immersive.
   * - plat    : un produit phare (plat, soin, bouquet) présenté en gros plan avec ses « chips » (ingrédients, qualités)
   * - visite  : découverte des lieux en profondeur (chambre, salle, cabinet)
   * - vitrine : réalisations ou produits qui défilent en volume (chantiers, véhicules, collections)
   * hero = rang de la photo mise en scène à l'ouverture ; chapters = le parcours qui suit (deux à quatre étapes).
   */
  scene: { kind: "plat" | "visite" | "vitrine"; hero: number; chips?: string[]; chapters: { photo: number; title: string; text: string }[] };
}
