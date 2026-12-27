export type Trade = "restaurant" | "coiffure" | "artisan";
export type TradeFilter = Trade | "tous";
export type TemplateId = "restaurant" | "coiffure" | "artisan";
export type DataSource = "demo" | "google" | "osm" | "sirene" | "manuel";

export type SiteStatus = "aucun" | "faible" | "correct";
/**
 * Ce que l'adresse du site a répondu : « introuvable » (le nom de domaine n'existe pas ou plus), « injoignable »
 * (pas de réponse), « erreur » (page en erreur), « protege » (le site refuse la lecture automatique : son état n'est pas jugé).
 */
export type SiteReach = "ok" | "introuvable" | "injoignable" | "erreur" | "protege";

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
  /** Numéro affiché par Google Maps, le temps de la page : jamais enregistré. */
  googlePhone?: string;
  website: string | null;
  /** Réseaux sociaux et plateformes déjà connus pour ce commerce. */
  presence?: Presence;
  /** « aucun » = pas de site détecté, « faible » = site à améliorer, « correct » = rien à signaler. */
  siteStatus: SiteStatus;
  /** Points relevés sur le site quand il est à améliorer. */
  siteIssues: string[];
  lat: number;
  lng: number;
  distanceKm: number;
  sourceLabel: string;
  /** Date d'ouverture de l'établissement au registre (AAAA-MM-JJ), quand elle est connue. */
  openedAt?: string;
  /** Code INSEE de la commune, quand la source le donne (registre SIRENE). */
  communeCode?: string;
  /** Code pays ISO de l'établissement (« fr »). */
  countryCode?: string;
}

/** Commune d'un prospect : pays, code INSEE et nom officiel, avec la façon dont ils ont été établis. */
export interface ProspectGeo {
  /** Code pays ISO (« fr »). */
  country: string;
  /** Code INSEE de la commune (arrondissements ramenés à leur commune), null si inconnue. */
  communeCode: string | null;
  communeName: string | null;
  /** « verifiee » : établie par le registre, les coordonnées ou le code postal ; « a_verifier » : inconnue. */
  status: "verifiee" | "a_verifier";
  via: "registre" | "coordonnees" | "code_postal" | "nom" | null;
  checkedAt: string;
}

/**
 * Statuts du suivi. Les identifiants historiques sont gardés (r1 = Contacté, r2 = Intéressé, r3 = Devis envoyé,
 * client = Client signé, pas_interesse = Refusé) : les fiches existantes conservent leur étape.
 */
export type ProspectStatus = "nouveau" | "a_contacter" | "r1" | "r2" | "rdv" | "r3" | "client" | "pas_interesse" | "a_relancer";

export const STATUSES: { id: ProspectStatus; label: string; hint: string }[] = [
  { id: "nouveau", label: "Nouveau", hint: "Vient d'être ajouté, pas encore qualifié" },
  { id: "a_contacter", label: "À contacter", hint: "Qualifié, pas encore appelé" },
  { id: "r1", label: "Contacté", hint: "Premier échange effectué" },
  { id: "r2", label: "Intéressé", hint: "A montré de l'intérêt" },
  { id: "rdv", label: "Rendez-vous", hint: "Rendez-vous fixé" },
  { id: "r3", label: "Devis envoyé", hint: "Devis ou proposition envoyé, en attente de décision" },
  { id: "client", label: "Client signé", hint: "Signé et payé : passe dans Clients" },
  { id: "pas_interesse", label: "Refusé", hint: "A décliné : à ne plus relancer" },
  { id: "a_relancer", label: "À relancer", hint: "Sans réponse ou à reprendre plus tard" },
];
/** Jamais contacté (Nouveau ou À contacter). */
export const isFresh = (p: { status: ProspectStatus }) => p.status === "nouveau" || p.status === "a_contacter";
/** Échange en cours : contacté, intéressé, rendez-vous, devis envoyé ou à relancer. */
export const ACTIVE_STATUSES: ProspectStatus[] = ["r1", "r2", "rdv", "r3", "a_relancer"];
/** Étapes affichées dans le suivi des prospects (un prospect payé devient un client). */
export const PIPELINE = STATUSES.filter((s) => s.id !== "client");

/**
 * État du nom de domaine d'un prospect.
 * « en_attente » est l'ancien nom de « dns » (fiches créées avant la section « Nom de domaine »).
 */
export type DomainStatus = "aucun" | "en_attente" | "achat" | "dns" | "verification" | "connecte" | "action";

/** Enregistrement DNS à créer chez le fournisseur du domaine, tel que l'hébergeur le demande. */
export interface DomainRecord {
  type: "A" | "CNAME" | "TXT";
  /** Nom à saisir chez le fournisseur : « @ », « www », « _vercel »… */
  name: string;
  value: string;
  /** site : fait pointer le domaine ; www : variante « www » ; preuve : prouve le contrôle du domaine. */
  purpose: "site" | "www" | "preuve";
  /** Déjà en place d'après l'hébergeur. */
  ok?: boolean;
}

/** Ce qui bloque le raccordement, quand une action de l'utilisateur est nécessaire. */
export type DomainProblem = "site" | "publication" | "hebergeur" | "conflit" | "refus" | "delai" | "non_enregistre";

/** Demande de nom de domaine d'un prospect : une seule par fiche, reprise à chaque tentative. */
export interface DomainInfo {
  mode?: "existant" | "achat";
  requestedAt?: string;
  /** Fournisseur retenu pour l'achat. */
  provider?: string | null;
  /** Prix annoncé par le fournisseur au moment de la recherche, en dollars. */
  price?: { amount: number; renewal: number | null } | null;
  /** Domaine racine : la variante « www » y est redirigée. */
  apex?: boolean;
  /** Rattaché au projet d'hébergement. */
  attached?: boolean;
  /** DNS gérés par l'hébergeur (domaine acheté dans son compte) : réglés automatiquement. */
  managed?: boolean;
  records?: DomainRecord[];
  /** Le domaine reçoit des e-mails (enregistrements MX) : à ne pas toucher. */
  mail?: boolean;
  checkedAt?: string;
  /** Début de l'attente du certificat HTTPS, une fois les DNS en place. */
  pendingSince?: string | null;
  problem?: DomainProblem | null;
  /** Précision affichée avec l'action à effectuer. */
  detail?: string | null;
  connectedAt?: string | null;
}

export const STATUS_LABEL: Record<ProspectStatus, string> = Object.fromEntries(
  STATUSES.map((s) => [s.id, s.label]),
) as Record<ProspectStatus, string>;

export type Priority = "haute" | "moyenne" | "basse";

/** Présence en ligne d'un commerce, relevée dans les données ouvertes, sur son propre site, ou saisie à la main. */
export interface Presence {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  /** Plateformes de réservation, de commande ou d'annuaire où il est présent. */
  platforms?: { name: string; url: string; via?: "site" | "google" | "osm" | "manuel" }[];
  /** Photos trouvées sur son propre site. */
  photos?: string[];
  /** Date de la dernière analyse de son site. */
  checkedAt?: string;
  /** Les pages de réservation ont déjà été lues pour en reprendre les photos. */
  platformsChecked?: boolean;
  /** Adresse e-mail publique de l'établissement (OpenStreetMap ou son propre site). */
  email?: string;
  linkedin?: string;
  /** Horaires d'ouverture publiés, au format OpenStreetMap, avec leur source et leur date de lecture. */
  hours?: HoursInfo;
  /** Faits relevés sur l'entreprise (enseigne, taille du réseau) ; le type d'entreprise en est déduit à l'affichage. */
  org?: OrgFacts;
  /** État du site relevé lors de la recherche. */
  siteStatus?: SiteStatus;
  siteIssues?: string[];
  /** Réponse de l'adresse du site à la dernière vérification. */
  siteReach?: SiteReach;
  /** L'adresse enregistrée ne fonctionnait plus : celle qu'elle remplace, la date et ce qui rattache la nouvelle au commerce. */
  siteFix?: { from: string; at: string; note: string };
  /** Version de la méthode de vérification appliquée à cette fiche (absente : fiche à revérifier). */
  siteV?: number;
  /** Référence OpenStreetMap de l'établissement (« osm-n123 ») quand il vient du registre et a été rapproché. */
  osmRef?: string;
  /** Date de la dernière relecture des données ouvertes (OpenStreetMap, registre) pour ce prospect. */
  openDataAt?: string;
  /** Identifiant Google Places de l'établissement (seule donnée Google conservée). */
  googlePlaceId?: string;
  /** Origine de chaque coordonnée : « osm », « site » (lien sur son site officiel), « registre » ou « manuel ». */
  origins?: Partial<Record<"instagram" | "facebook" | "tiktok" | "linkedin" | "email" | "website" | "phone", DataOrigin>>;
  /** Recherche du site du commerce : date, site trouvé (null : aucun) et preuve retenue. */
  siteCheck?: SiteCheck;
  /**
   * Dernière recherche du numéro sur sa fiche Google : date et résultat (« trouve », « sans_numero » : la fiche existe
   * mais n'affiche aucun numéro, « introuvable » : aucune fiche ne correspond avec certitude).
   */
  phoneCheck?: { at: string; source: "google"; status: "trouve" | "sans_numero" | "introuvable" };
}

/** « recherche » : site trouvé par Websolt et vérifié (son numéro ou son adresse figurent sur la page). */
export type DataOrigin = "osm" | "site" | "registre" | "manuel" | "recherche" | "google";

export interface SiteCheck {
  at: string;
  found: string | null;
  evidence?: string;
  /** Nombre d'adresses de site essayées. */
  tried?: number;
  /** Sa fiche Google a été consultée pendant la recherche. */
  google?: boolean;
  /** Sa fiche Google renvoie vers une page d'annuaire ou de réseau (Planity, Facebook…) plutôt qu'un site propre. */
  listing?: string;
  /** L'utilisateur a indiqué lui-même que le commerce n'a pas de site (ou a retiré une adresse erronée). */
  manual?: boolean;
  /** Site au nom proche, dans la même ville, mais sans son numéro ni son adresse : proposé, à confirmer par l'utilisateur. */
  maybe?: { url: string; note: string };
  /** Sites proposés que l'utilisateur a écartés (noms de domaine) : ils ne sont plus proposés. */
  refused?: string[];
}

/** Fiche Google consultée à la demande : affichée, jamais enregistrée (conditions de Google), sauf l'identifiant du lieu. */
export interface GoogleSnapshot {
  fetchedAt: string;
  placeId: string;
  mapsUri: string | null;
  rating: number | null;
  ratingCount: number | null;
  /** OPERATIONAL, CLOSED_TEMPORARILY ou CLOSED_PERMANENTLY. */
  status: string | null;
  summary: string | null;
  category: string | null;
  phone: string | null;
  website: string | null;
  /** Horaires réguliers et horaires des 7 prochains jours (jours exceptionnels compris), format Google. */
  regular: GooglePeriod[];
  current: GooglePeriod[];
  /** Dates (AAAA-MM-JJ) des 7 prochains jours aux horaires exceptionnels. */
  specialDays: string[];
  photos: { url: string; author: string | null; authorUri: string | null }[];
}
export type GooglePeriod = { open?: { day?: number; hour?: number; minute?: number }; close?: { day?: number; hour?: number; minute?: number } };

export interface HoursInfo {
  raw: string;
  source: "osm" | "site";
  checkedAt: string;
}

export interface OrgFacts {
  /** Marque déclarée dans OpenStreetMap (étiquette « brand »). */
  brand?: string;
  /** Identifiant Wikidata de la marque (étiquette « brand:wikidata ») : marque d'un réseau confirmée. */
  brandWikidata?: string;
  /** Nombre d'établissements ouverts de l'entreprise au registre SIRENE. */
  establishments?: number;
  /** Catégorie d'entreprise au registre : PME, ETI ou GE. */
  category?: string;
  /** L'établissement est le siège de l'entreprise. */
  headOffice?: boolean;
  /** Nom de l'entreprise au registre (peut différer de l'enseigne). */
  legalName?: string;
  checkedAt: string;
}

/** Un appel ou une remarque dans l'historique d'un prospect. */
export interface CallEntry {
  at: string;
  by: string;
  result: string;
  note: string;
}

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
  /** Date de la prochaine étape (relance, rendez-vous). */
  followUpDate: string | null;
  priority: Priority;
  /** Personne à demander au téléphone. */
  contactName: string | null;
  /** Adresse e-mail du client : elle préremplit les devis et sert à leur envoi. */
  email: string | null;
  /** Ville (ou pays) de la recherche d'où vient ce prospect : sert à ranger les prospects par ville. */
  zone: string | null;
  /** Nature de la prochaine étape (« Rappel », « RDV sur place »…). */
  nextType: string | null;
  /** Heure de la prochaine étape, « HH:mm ». */
  nextTime: string | null;
  nextPlace: string | null;
  calls: CallEntry[];
  presence: Presence;
  message: string | null;
  /** Membre de l'équipe qui suit ce prospect (null hors équipe ou non attribué). */
  assignedTo: string | null;
  /** Nom de domaine du client (sans « www »). */
  domain: string | null;
  domainStatus: DomainStatus;
  /** Détail de la demande de nom de domaine (parcours, valeurs DNS, blocage éventuel). */
  domainInfo: DomainInfo;
  /** Date de mise en ligne du site du client (hébergement et référencement ouverts). */
  activatedAt: string | null;
  /** Numéro SIRET de l'établissement (registre SIRENE), quand il est connu. */
  siret: string | null;
  /** Pays et commune ; null tant que la requalification n'est pas passée. */
  geo: ProspectGeo | null;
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
  | "id" | "status" | "notes" | "followUpDate" | "message" | "assignedTo" | "domain" | "domainStatus" | "domainInfo" | "activatedAt" | "createdAt" | "updatedAt"
  | "priority" | "contactName" | "email" | "zone" | "nextType" | "nextTime" | "nextPlace" | "calls" | "presence" | "siret" | "geo"
> & { priority?: Priority; contactName?: string | null; email?: string | null; zone?: string | null; notes?: string; presence?: Presence; siret?: string | null; geo?: ProspectGeo | null };

export type ProspectPatch = Partial<
  Pick<Prospect, "status" | "notes" | "followUpDate" | "message" | "phone" | "website" | "assignedTo" | "domain" | "domainStatus" | "activatedAt" | "priority" | "contactName" | "email" | "nextType" | "nextTime" | "nextPlace" | "calls" | "presence">
>;

export type Accent = "cuivre" | "encre" | "sauge" | "bordeaux";

export type SiteFont = "serif" | "playfair" | "grotesk" | "jakarta" | "syne" | "inter" | "bodoni" | "dmserif" | "instrument" | "unbounded" | "bricolage" | "archivo";
export type SiteShape = "arche" | "doux" | "net" | "biais";

export type { BlockItem, BlockType, BookingMode, SiteBlock, UniverseId, VariantId } from "./catalog/types";
import type { CatalogTrade, SiteBlock, UniverseId, VariantId } from "./catalog/types";
export type SiteScene = CatalogTrade["scene"];

/** Identité visuelle propre à un site : tirée du commerce, jamais deux fois la même. */
export interface SiteStyle {
  seed: number;
  /** Couleur d'accent (hexadécimal). */
  color: string;
  font: SiteFont;
  /** Teinte du fond (indice dans la liste du métier). */
  paper: number;
  shape: SiteShape;
  /** Ordre des sections (0 à 3). */
  order: number;
  /** Mise en page inversée. */
  mirror: boolean;
  /** En-tête (0 : celui du métier, 1 : éditorial, 2 : mosaïque, 3 : affiche). */
  hero?: number;
  /** Style de mouvement (0 à 3) : ouverture, apparitions, titre, curseur. */
  motion?: number;
  /** Mélange des blocs : dessin des prestations et de la galerie. */
  mix?: number;
  /** Génération du style : à partir de 2, couleurs, formes, traitement des photos et emplacements sont tirés de la graine du site. */
  gen?: number;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  price: string;
  /** Rubrique de la prestation (« Entrées », « Soins du visage ») : sites issus d'un modèle de la galerie. */
  group?: string;
}

export interface DayHours {
  day: string;
  closed: boolean;
  slots: { from: string; to: string }[];
}

/** Vocabulaire propre au métier du commerce (chaque mot est facultatif : à défaut, celui du modèle). */
export interface SiteWords {
  /** Titre de la liste : « La carte », « Prestations », « Nos produits »… */
  list?: string;
  listKicker?: string;
  listNote?: string;
  /** Titre et sur-titre de la galerie. */
  gallery?: string;
  galleryKicker?: string;
  /** Les quatre phrases du parcours en images. */
  journey?: string[];
  /** Mot au-dessus du bouton d'appel : « Réservation », « Sur rendez-vous », « Commande »… */
  book?: string;
  /** Bouton du haut de page et lien « voir la liste ». */
  cta?: string;
  more?: string;
  /** Titre du bloc d'accès. */
  visit?: string;
  /** Grande phrase avant le contact. */
  tagline?: string;
  /** Légendes des photos d'ambiance. */
  captions?: string[];
}

export interface SiteContent {
  businessName: string;
  activity: string;
  title: string;
  intro: string;
  services: ServiceItem[];
  hours: DayHours[];
  hoursConfirmed: boolean;
  /** hero : photo principale ; gallery : photos de la page ; own : photos du commerce ajoutées par l'utilisateur. */
  photos: { hero: string; gallery: string[]; own?: string[] };
  contact: { phone: string; email: string; address: string; postalCode: string; city: string };
  accent: Accent;
  /** Absent sur les anciens sites et les exemples : rendu d'origine du métier. */
  style?: SiteStyle;
  /** Site entièrement conçu par l'IA : document HTML complet, affiché dans un cadre isolé. */
  html?: string;
  /** Parti pris de conception de ce site (sert à ne pas le refaire ailleurs). */
  concept?: string;
  /** Contrôle qualité du site conçu : note sur 100, détail par critère, points relevés. */
  qa?: { score: number | null; detail: Record<string, number>; notes: string[]; blocked: boolean; corrected: boolean };
  ctaLabel: string;
  words?: SiteWords;
  /**
   * Site issu d'un modèle de la galerie : métier du catalogue et direction artistique retenue.
   * « univers » : univers graphique de la bibliothèque ; absent, le site suit l'un des trois styles (variant).
   */
  model?: { trade: string; variant: VariantId; univers?: UniverseId };
  /** Sections du modèle (formules, déroulé, planning, questions…), modifiables. */
  blocks?: SiteBlock[];
  /** Mise en scène de la version Immersive. */
  scene?: SiteScene;
  fictitious: boolean;
  /**
   * Site généré par un compte sans abonnement : seul un aperçu flouté et illisible est envoyé au navigateur,
   * l'éditeur, la publication et le lien public restent fermés jusqu'à l'abonnement. Posé et retiré par le serveur uniquement.
   */
  preview?: boolean;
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
  /** Site d'un client mis en ligne : sans bandeau de démonstration, ouvert aux moteurs de recherche. */
  live: boolean;
  /** Nom de domaine connecté, le cas échéant. */
  domain: string | null;
}

/** Demande envoyée depuis le formulaire d'un site en ligne. */
export interface SiteRequest {
  id: string;
  siteId: string;
  prospectId: string;
  /** Nature du formulaire : table, rdv, devis, contact… */
  mode: string;
  name: string;
  /** Téléphone ou e-mail laissé par le visiteur. */
  contact: string;
  /** Détail de la demande, ligne par ligne (« date : 2027-01-12 »). */
  lines: string[];
  /** La demande est aussi partie par e-mail au commerçant. */
  mailed: boolean;
  seenAt: string | null;
  createdAt: string;
}

/** Ce que les mentions légales du site d'un client doivent afficher, en plus de ses coordonnées. */
export interface SiteLegal {
  /** Raison sociale, si elle diffère du nom du commerce. */
  company: string;
  /** Responsable de la publication. */
  director: string;
  siret: string;
}

/** Ouvertures d'une démo ou d'un site, comptées sans cookie. */
export interface SiteViews {
  siteId: string;
  views: number;
  firstAt: string;
  lastAt: string;
}

/* ---------- Devis et factures ---------- */

export type DocKind = "devis" | "facture";
export type DocStatus = "brouillon" | "envoye" | "accepte" | "refuse" | "paye";

export interface DocLine {
  label: string;
  qty: number;
  /** Prix unitaire hors taxes, en euros. */
  unitPrice: number;
}

export interface DocParty {
  name: string;
  address: string;
  postalCode: string;
  city: string;
  email: string;
  phone: string;
  siret: string;
}

export interface DocIssuer extends DocParty {
  /** Numéro de TVA intracommunautaire (vide en franchise de TVA). */
  vatNumber: string;
  iban: string;
}

export interface DocData {
  issuer: DocIssuer;
  client: DocParty;
  lines: DocLine[];
  /** Taux de TVA en % ; 0 = franchise en base (art. 293 B du CGI). */
  vatRate: number;
  notes: string;
  /** Date d'émission (AAAA-MM-JJ). */
  issuedAt: string;
  /** Fin de validité (devis) ou échéance de paiement (facture). */
  dueAt: string;
  /** Numéro du devis d'origine, pour une facture. */
  fromQuote: string | null;
  acceptedBy: string | null;
  acceptedAt: string | null;
  /** Date d'envoi et date de paiement (ISO), enregistrées au changement d'état. */
  sentAt?: string | null;
  paidAt?: string | null;
}

export interface Doc {
  id: string;
  prospectId: string | null;
  kind: DocKind;
  number: string;
  status: DocStatus;
  token: string;
  data: DocData;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface PublicDoc {
  kind: DocKind;
  number: string;
  status: DocStatus;
  data: DocData;
}

/** Recherche mise en veille : relancée chaque jour pour signaler les commerces apparus depuis le dernier passage. */
export interface Watch {
  id: string;
  label: string;
  params: { q: string; pays: string; metier: string };
  /** Commerces apparus lors des derniers passages (les plus récents d'abord). */
  fresh: (Business & { seenAt: string })[];
  lastRun: string | null;
  createdAt: string;
}

/** Tâche à faire, liée ou non à un commerce. */
export interface Reminder {
  id: string;
  prospectId: string | null;
  assignedTo: string | null;
  type: string;
  title: string;
  /** « AAAA-MM-JJTHH:mm », heure locale. */
  dueAt: string;
  notes: string;
  done: boolean;
  doneAt: string | null;
  autoKey: string | null;
  createdAt: string;
}
export type NewReminder = Pick<Reminder, "prospectId" | "assignedTo" | "type" | "title" | "dueAt" | "notes"> & { autoKey?: string | null };

export type AutomationRule = "devis_relance" | "facture_retard" | "affaire_sans_suite" | "signe_demarrage";
/** Réglages de l'espace de travail (l'équipe, ou l'utilisateur seul). */
export interface CrmSettings {
  /** Taux de commission en % par membre (identifiant d'utilisateur, ou « moi » hors équipe). */
  commissions: Record<string, number>;
  automations: Record<AutomationRule, { on: boolean; days: number }>;
  /** Jour de la dernière exécution des automatisations (AAAA-MM-JJ). */
  lastAutoRun: string | null;
  /** Noms donnés aux étapes du suivi (seul le nom change, jamais l'étape elle-même). */
  stages?: Partial<Record<ProspectStatus, string>>;
  /** Recherches de numéros sur Google faites ce mois-ci (« AAAA-MM »). */
  googleLookups?: { month: string; n: number };
}

/** Taux de conversion en % : contact → rendez-vous, rendez-vous → devis, devis → vente. */
export interface GoalRates {
  contactToRdv: number;
  rdvToQuote: number;
  quoteToSale: number;
}

/** Objectif commercial d'un utilisateur (une fiche par compte). */
export interface SalesGoals {
  /** Chiffre d'affaires mensuel visé, hors taxes. */
  monthly: number;
  currency: "EUR" | "CHF";
  /** Villes prospectées (10 au plus). */
  cities: string[];
  /** Métiers ciblés, en texte libre (« Barbier », « Restaurant »…). */
  trades: string[];
  /** Prix moyen d'un site vendu, hors taxes. */
  avgPrice: number;
  /** Jours de prospection par semaine. */
  daysPerWeek: number;
  rates: GoalRates;
  setAt: string;
}
