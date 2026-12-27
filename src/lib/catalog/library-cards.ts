/** Fiches de la bibliothèque de modèles. Module sans données de métier : il sert aussi dans le navigateur. */
import { SECTORS, VARIANTS } from "./sectors";
import { norm } from "./search";
import type { BookingMode } from "./types";
import { FAMILIES, UNIVERSES, type StyleFamily } from "./universes";

/** Métiers de la bibliothèque (filtre « métier ») : les douze familles mises en avant, puis le reste du catalogue. */
export const PROFESSIONS: { id: string; name: string; trades: string[] }[] = [
  { id: "coiffure", name: "Coiffeurs et barbiers", trades: ["salon-de-coiffure", "coiffure-femme", "barbier"] },
  { id: "beaute", name: "Instituts et ongleries", trades: ["institut-de-beaute", "onglerie"] },
  { id: "bien-etre", name: "Massages et bien-être", trades: ["massage", "spa", "studio-de-yoga", "pilates"] },
  { id: "restaurants", name: "Restaurants", trades: SECTORS.find((s) => s.id === "restauration")?.trades ?? [] },
  { id: "hebergement", name: "Hôtels et hébergements", trades: ["hotel", "chambre-d-hotes", "gite", "camping", "location-saisonniere"] },
  { id: "batiment", name: "Artisans et bâtiment", trades: ["renovation", "plombier", "electricien", "menuisier", "peintre", "paysagiste", "architecte-d-interieur"] },
  { id: "vin", name: "Vignerons et domaines", trades: ["domaine-viticole"] },
  { id: "image", name: "Photographes et artistes", trades: ["photographe", "videaste"] },
  { id: "immobilier", name: "Agences immobilières", trades: ["agence-immobiliere", "immobilier-de-prestige", "gestion-locative"] },
  { id: "commerces", name: "Commerces locaux", trades: ["boulangerie", "epicerie-fine", "bijouterie", "opticien"] },
  { id: "conseil", name: "Coachs et consultants", trades: ["coach-sportif", "cabinet-de-conseil", "organisme-de-formation"] },
  { id: "boutiques", name: "Fleuristes et boutiques", trades: ["fleuriste", "boutique-de-mode"] },
];
const OTHER = { id: "autres", name: "Santé, sport, auto et services" };
export const professionOf = (tradeId: string) => PROFESSIONS.find((p) => p.trades.includes(tradeId))?.id ?? OTHER.id;

/** Type de site (filtre « type de site »), déduit de l'action commerciale du métier. */
export const SITE_KINDS = [
  { id: "reservation", name: "Réservation" },
  { id: "rendez-vous", name: "Prise de rendez-vous" },
  { id: "devis", name: "Devis et contact" },
  { id: "commande", name: "Commande et vente" },
] as const;
export type SiteKind = (typeof SITE_KINDS)[number]["id"];
export const KIND_OF: Record<BookingMode, SiteKind> = { table: "reservation", sejour: "reservation", rdv: "rendez-vous", essai: "rendez-vous", devis: "devis", estimation: "devis", contact: "devis", commande: "commande" };

/** Ce que la bibliothèque a besoin de savoir d'un métier et d'un modèle de la collection (léger : envoyé au navigateur). */
export interface LibraryTrade {
  id: string;
  name: string;
  keys: string[];
  business: string;
  city: string;
  accent: string;
  kind: SiteKind;
  /** Contenu du site : l'action commerciale puis les sections notables. */
  contents: string[];
}
export interface LibraryShowcase {
  id: string;
  trade: string;
  univers: string;
  business: string;
  city: string;
  accent: string;
  pitch: string;
}
export interface LibraryData {
  trades: LibraryTrade[];
  showcases: LibraryShowcase[];
}

/** Une fiche de la bibliothèque. */
export interface LibraryCard {
  id: string;
  /** « collection » : modèle d'un univers graphique ; « classique » : un métier dans l'un des trois styles. */
  origin: "collection" | "classique";
  name: string;
  trade: string;
  tradeName: string;
  profession: string;
  /** Univers graphique (ou style classique) et sa famille. */
  style: string;
  styleName: string;
  family: StyleFamily;
  kind: SiteKind;
  pitch: string;
  features: string[];
  accent: string;
  business: string;
  city: string;
  keys: string[];
  /** Adresse de la démonstration, et paramètres du parcours de création. */
  demo: string;
  use: string;
  thumb: string;
  thumbMobile: string;
}

/** Toute la bibliothèque : les modèles de la collection d'abord (univers entrelacés), puis les métiers dans leurs trois styles. */
export function buildCards({ trades, showcases }: LibraryData): LibraryCard[] {
  const byId = new Map(trades.map((t) => [t.id, t]));
  const collection: LibraryCard[] = showcases.flatMap((s) => {
    const t = byId.get(s.trade);
    const u = UNIVERSES.find((x) => x.id === s.univers);
    if (!t || !u) return [];
    return [
      {
        id: s.id,
        origin: "collection" as const,
        name: s.business,
        trade: t.id,
        tradeName: t.name,
        profession: professionOf(t.id),
        style: u.id,
        styleName: u.name,
        family: u.family,
        kind: t.kind,
        pitch: s.pitch,
        features: [...u.traits, ...t.contents.slice(0, 2)],
        accent: s.accent,
        business: s.business,
        city: s.city,
        keys: [...t.keys, norm(s.business), norm(u.name)],
        demo: `/modeles/collection/${s.id}`,
        use: `metier=${t.id}&style=signature&modele=${s.id}`,
        thumb: `/modeles/vignettes/c-${s.id}.webp`,
        thumbMobile: `/modeles/vignettes/c-${s.id}-m.webp`,
      },
    ];
  });
  // Les univers alternent : deux modèles voisins ne se ressemblent jamais.
  const groups = UNIVERSES.map((u) => collection.filter((c) => c.style === u.id));
  const mixed: LibraryCard[] = [];
  for (let i = 0; groups.some((g) => i < g.length); i++) for (const g of groups) if (g[i]) mixed.push(g[i]);
  // Les trois styles d'un métier ne se suivent pas : on parcourt tous les métiers en Signature, puis en Studio, puis en Immersif.
  const classics: LibraryCard[] = VARIANTS.flatMap((v) =>
    trades.map((t) => ({
      id: `${t.id}-${v.id}`,
      origin: "classique" as const,
      name: `${t.name} · ${v.name}`,
      trade: t.id,
      tradeName: t.name,
      profession: professionOf(t.id),
      style: v.id,
      styleName: v.name,
      family: "classique" as const,
      kind: t.kind,
      pitch: v.pitch,
      features: t.contents.slice(0, 4),
      accent: t.accent,
      business: t.business,
      city: t.city,
      keys: [...t.keys, norm(v.name)],
      demo: `/modeles/${t.id}/${v.id}`,
      use: `metier=${t.id}&style=${v.id}`,
      thumb: `/modeles/vignettes/${t.id}-${v.id}.webp`,
      thumbMobile: `/modeles/vignettes/${t.id}-${v.id}-m.webp`,
    })),
  );
  return [...mixed, ...classics];
}

/** Filtres de la bibliothèque, dans l'ordre d'affichage (seuls ceux qui ont au moins un modèle sont proposés). */
export function libraryFilters(cards: LibraryCard[]) {
  const has = <K extends keyof LibraryCard>(key: K, value: LibraryCard[K]) => cards.some((c) => c[key] === value);
  return {
    professions: [...PROFESSIONS.map(({ id, name }) => ({ id, name })), OTHER].filter((p) => has("profession", p.id)),
    families: FAMILIES.filter((f) => has("family", f.id)),
    kinds: SITE_KINDS.filter((k) => has("kind", k.id)),
  };
}

/** Recherche libre dans la bibliothèque : tous les mots tapés doivent se retrouver (métier, mot voisin, modèle, univers). */
export function searchCards(query: string, cards: LibraryCard[]): LibraryCard[] {
  const words = norm(query).split(" ").filter(Boolean);
  if (!words.length) return cards;
  return cards.filter((c) => {
    const hay = c.keys.join(" ");
    return words.every((w) => hay.includes(w.length > 4 ? w.slice(0, w.length - 1) : w));
  });
}
