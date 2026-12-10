export type Trade = "restaurant" | "coiffure" | "artisan";
export type TradeFilter = Trade | "tous";
export type TemplateId = "restaurant" | "coiffure" | "artisan";
export type DataSource = "demo" | "google" | "osm" | "sirene";

export type SiteStatus = "aucun" | "faible" | "correct";

export const TRADE_LABELS: Record<Trade, string> = {
  restaurant: "Restauration",
  coiffure: "Coiffure & barbier",
  artisan: "Artisans du bâtiment",
};

/** Commerce renvoyé par l'explorateur (fictif en démo, issu du fournisseur en mode réel). */
export interface Business {
  externalId: string;
  source: DataSource;
  fictitious: boolean;
  name: string;
  activity: string;
  trade: Trade;
  address: string;
  postalCode: string;
  city: string;
  phone: string | null;
  website: string | null;
  /** « aucun » = pas de site détecté, « faible » = site à améliorer, « correct » = rien à signaler. */
  siteStatus: SiteStatus;
  /** Points relevés sur le site quand il est à améliorer. */
  siteIssues: string[];
  lat: number;
  lng: number;
  distanceKm: number;
  sourceLabel: string;
}

export type ProspectStatus = "a_contacter" | "demo_prete" | "demo_envoyee" | "client";

export const STATUSES: { id: ProspectStatus; label: string; hint: string }[] = [
  { id: "a_contacter", label: "À contacter", hint: "Repéré, aucune démo encore" },
  { id: "demo_prete", label: "Démo prête", hint: "Démo publiée, pas encore envoyée" },
  { id: "demo_envoyee", label: "Démo envoyée", hint: "Lien transmis au commerce" },
  { id: "client", label: "Client", hint: "Vente conclue" },
];

export const STATUS_LABEL: Record<ProspectStatus, string> = Object.fromEntries(
  STATUSES.map((s) => [s.id, s.label]),
) as Record<ProspectStatus, string>;

export interface Prospect {
  id: string;
  externalId: string | null;
  source: DataSource;
  fictitious: boolean;
  name: string;
  activity: string;
  trade: Trade;
  address: string;
  postalCode: string;
  city: string;
  phone: string | null;
  website: string | null;
  lat: number | null;
  lng: number | null;
  status: ProspectStatus;
  notes: string;
  followUpDate: string | null;
  message: string | null;
  /** Membre de l'équipe qui suit ce prospect (null hors équipe ou non attribué). */
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  userId: string;
  name: string;
  role: "admin" | "prospecteur";
}

export interface Team {
  id: string;
  name: string;
  inviteToken: string;
  members: TeamMember[];
}

export type NewProspect = Omit<
  Prospect,
  "id" | "status" | "notes" | "followUpDate" | "message" | "assignedTo" | "createdAt" | "updatedAt"
>;

export type ProspectPatch = Partial<
  Pick<Prospect, "status" | "notes" | "followUpDate" | "message" | "phone" | "website" | "assignedTo">
>;

export type Accent = "cuivre" | "encre" | "sauge" | "bordeaux";

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  price: string;
}

export interface DayHours {
  day: string;
  closed: boolean;
  slots: { from: string; to: string }[];
}

export interface SiteContent {
  businessName: string;
  activity: string;
  title: string;
  intro: string;
  services: ServiceItem[];
  hours: DayHours[];
  hoursConfirmed: boolean;
  photos: { hero: string; gallery: string[] };
  contact: { phone: string; email: string; address: string; postalCode: string; city: string };
  accent: Accent;
  ctaLabel: string;
  fictitious: boolean;
  /** Sections retouchées à la main (sert à la liste « à compléter »). */
  touched: string[];
}

export interface Site {
  id: string;
  prospectId: string;
  template: TemplateId;
  slug: string;
  content: SiteContent;
  published: SiteContent | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublishedSite {
  slug: string;
  template: TemplateId;
  content: SiteContent;
  publishedAt: string;
}
