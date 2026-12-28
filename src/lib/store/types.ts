import type { TrainingProgress } from "../formation/types";
import type { BillingData } from "../billing/engine";
import type { Wallet } from "../billing/plans";
import type { ProspectPage, ProspectQuery } from "../prospect-page";
import type { SiteLegal, SiteRequest, SiteViews, Business, ProspectGeo, CrmSettings, DomainInfo, DomainStatus, NewReminder, Reminder, Doc, DocData, DocIssuer, DocKind, DocStatus, NewProspect, Prospect, ProspectPatch, PublicDoc, SalesGoals, PublishedSite, Site, SiteContent, Team, TemplateId, Watch } from "../types";
import type { CalendarEvent, EventInput, EventPatch } from "../calendar";
import type { ActivityTargets } from "../calendar-stats";

export interface ImportOptions {
  /** Nouveaux commerces payants enregistrés au plus (solde de crédits CRM). */
  maxNew?: number;
  /** Débite 1 crédit CRM par nouveau commerce jamais payé, dans la même transaction que l'enregistrement. */
  charge?: { label: string };
}
export interface ImportResult {
  ids: Record<string, string>;
  added: number;
  created: string[];
  skipped: number;
  charged: number;
}

/** Marque d'un commerce pour son débit : le même établissement n'est payé qu'une fois, même supprimé puis réimporté. */
export const prospectRef = (p: { siret?: string | null; externalId: string | null }) => (p.siret ? `etab:${p.siret}` : `src:${p.externalId ?? ""}`);

/** Accès aux données d'un espace de travail (un utilisateur). */
export interface Repo {
  /** Équipe de l'utilisateur, ou null s'il travaille seul. */
  getTeam(): Promise<Team | null>;
  /** Tous les prospects du compte (sans plafond), du plus récemment modifié au plus ancien. */
  listProspects(): Promise<Prospect[]>;
  /** Une page de la liste des prospects : filtres, recherche, tri, compteurs et pagination calculés par la base. */
  pageProspects(query: ProspectQuery): Promise<ProspectPage>;
  /** Fiches dont le nom commence par le texte (puis celles qui le contiennent), pour les suggestions dès la première lettre. */
  suggestProspects(query: string, limit?: number): Promise<{ id: string; name: string; city: string; activity: string }[]>;
  /** Compteurs du menu et fiches dont le site reste à rechercher, sans relire tout le CRM. « member » : en équipe, ses propres prospects. */
  navSummary(opts: { member: string | null; google: boolean; today: string }): Promise<{ open: number; clients: number; due: number; siteCheck: string[] }>;
  /** Requalification géographique (pays, commune INSEE, SIRET) sans toucher au reste de la fiche. */
  setProspectGeo(list: { id: string; geo: ProspectGeo; siret?: string | null }[]): Promise<void>;
  /** Index des commerces réels repérés par les recherches du compte : ajout sans doublon (par identifiant de source). */
  upsertDiscoveries(list: Business[], label: string): Promise<{ added: number; total: number }>;
  /** Commerces repérés d'un pays (filtrés par métier), du plus récent au plus ancien, page par page. */
  listDiscoveries(f: { country: string; activities?: string[]; trade?: string; offset: number; limit: number }): Promise<{ items: Business[]; total: number }>;
  /** Nombre de commerces repérés en France et date de la dernière mise à jour. */
  discoveryStats(): Promise<{ france: number; updatedAt: string | null }>;
  getProspect(id: string): Promise<Prospect | null>;
  createProspect(input: NewProspect): Promise<Prospect>;
  updateProspect(id: string, patch: ProspectPatch): Promise<Prospect>;
  /** Enregistre l'état du nom de domaine sans toucher à la date de modification de la fiche (vérifications répétées). */
  setDomain(id: string, patch: { domain?: string | null; domainStatus?: DomainStatus; domainInfo?: DomainInfo }): Promise<Prospect>;
  deleteProspect(id: string): Promise<void>;
  listSites(): Promise<Site[]>;
  getSite(id: string): Promise<Site | null>;
  /** Démo principale d'un prospect : la dernière publiée, sinon la dernière modifiée. */
  getSiteForProspect(prospectId: string): Promise<Site | null>;
  /** Toutes les démos d'un prospect, la principale d'abord. */
  listSitesForProspect(prospectId: string): Promise<Site[]>;
  deleteSite(id: string): Promise<void>;
  createSite(input: { prospectId: string; template: TemplateId; slug: string; content: SiteContent }): Promise<Site>;
  updateSite(id: string, patch: Partial<Pick<Site, "content" | "published" | "publishedAt" | "template">>): Promise<Site>;
  /** Demandes reçues par les formulaires des sites en ligne (d'un client, ou toutes), la plus récente d'abord. */
  listSiteRequests(prospectId?: string): Promise<SiteRequest[]>;
  markSiteRequestsSeen(prospectId: string): Promise<void>;
  deleteSiteRequest(id: string): Promise<void>;
  getSiteLegal(prospectId: string): Promise<SiteLegal | null>;
  saveSiteLegal(prospectId: string, data: SiteLegal): Promise<void>;
  /** Ouvertures comptées pour les démos et les sites du compte. */
  listSiteViews(): Promise<SiteViews[]>;
  listDocuments(): Promise<Doc[]>;
  getDocument(id: string): Promise<Doc | null>;
  /** Crée un document avec le numéro suivant de l'émetteur pour ce type et cette année. */
  createDocument(input: { prospectId: string | null; kind: DocKind; data: DocData; total: number }): Promise<Doc>;
  updateDocument(id: string, patch: { data?: DocData; total?: number; status?: DocStatus }): Promise<Doc>;
  deleteDocument(id: string): Promise<void>;
  /** Coordonnées de l'entreprise de l'utilisateur (saisies une fois). */
  getIssuer(): Promise<DocIssuer | null>;
  saveIssuer(data: DocIssuer): Promise<void>;
  /**
   * Enregistre plusieurs commerces d'un coup ; renvoie l'identifiant de prospect de chacun (déjà enregistré ou créé),
   * les identifiants créés, et le nombre de nouveaux laissés de côté au-delà de maxNew (crédits épuisés).
   */
  createProspects(list: NewProspect[], opts?: ImportOptions): Promise<ImportResult>;
  /** Ce qu'un import ajouterait et coûterait, sans rien écrire : nouveaux commerces, déjà présents, crédits nécessaires. */
  quoteProspects(list: NewProspect[]): Promise<{ fresh: number; known: number; cost: number }>;
  listWatches(): Promise<Watch[]>;
  /** Identifiants déjà vus par une veille (pour ne signaler que les nouveaux). */
  getWatchKnown(id: string): Promise<string[]>;
  createWatch(input: { label: string; params: Watch["params"]; known: string[] }): Promise<Watch>;
  updateWatch(id: string, patch: { known?: string[]; fresh?: Watch["fresh"]; lastRun?: string }): Promise<void>;
  deleteWatch(id: string): Promise<void>;
  listReminders(): Promise<Reminder[]>;
  /** Crée un rappel ; renvoie null si un rappel automatique portant la même marque existe déjà. */
  createReminder(input: NewReminder): Promise<Reminder | null>;
  updateReminder(id: string, patch: { done?: boolean; dueAt?: string }): Promise<void>;
  deleteReminder(id: string): Promise<void>;
  /** Événements du calendrier (rendez-vous, tâches, indisponibilités) ; avec une période, seulement ceux qui peuvent y avoir lieu. */
  listEvents(range?: { from: string; to: string }): Promise<CalendarEvent[]>;
  getEvent(id: string): Promise<CalendarEvent | null>;
  /** Crée un événement ; renvoie null si la même action a déjà été enregistrée (même marque d'unicité). */
  createEvent(input: EventInput & { sourceKey?: string | null }): Promise<CalendarEvent | null>;
  updateEvent(id: string, patch: EventPatch): Promise<CalendarEvent | null>;
  deleteEvent(id: string): Promise<void>;
  /** Objectif commercial de l'utilisateur (personnel, même en équipe). */
  getGoals(): Promise<SalesGoals | null>;
  saveGoals(data: SalesGoals): Promise<void>;
  /** Objectifs d'activité de l'utilisateur (appels, relances, devis… par jour, semaine et mois). */
  getActivityGoals(): Promise<ActivityTargets | null>;
  saveActivityGoals(data: ActivityTargets): Promise<void>;
  getSettings(): Promise<Partial<CrmSettings>>;
  saveSettings(data: Partial<CrmSettings>): Promise<void>;
  /** Avancement de la formation, propre à la personne connectée (jamais partagé avec son équipe). */
  getTraining(): Promise<unknown>;
  saveTraining(data: TrainingProgress): Promise<void>;
  /** Nombre de conceptions par l'IA faites par l'utilisateur depuis une date. */
  countDesigns(since: string): Promise<number>;
  /** Enregistre une conception par l'IA (décomptée du quota mensuel). */
  logDesign(kind: "conception" | "modification"): Promise<void>;
  /** Offres, packs, abonnement, lots de crédits et historique du compte. */
  getBilling(): Promise<BillingData>;
  /** Débite 1 crédit par référence jamais débitée (prospect enregistré, site généré). Erreur « insufficient_credits » si le solde ne suffit pas. */
  consumeCredits(wallet: Wallet, refs: string[], label: string): Promise<{ charged: number; balance: number }>;
  /** Crédits de découverte d'un compte sans abonnement (une seule fois). */
  ensureDiscovery(): Promise<void>;
  /** Enregistre l'acceptation d'une version des conditions générales. */
  acceptTerms(version: string, userAgent: string): Promise<void>;
  /** Enregistre le modèle choisi d'une offre « un modèle au choix » (une seule fois). */
  chooseModel(style: string): Promise<void>;
}

export interface PublicDocs {
  get(token: string): Promise<PublicDoc | null>;
  accept(token: string, name: string): Promise<boolean>;
}

export type PublicReader = (slug: string) => Promise<PublishedSite | null>;

/** Site servi sur un nom de domaine (sans « www »), et s'il est déjà confirmé « connecté ». */
export type DomainReader = (domain: string) => Promise<{ slug: string; connected: boolean } | null>;
