import type { CrmSettings, DomainInfo, DomainStatus, NewReminder, Reminder, Doc, DocData, DocIssuer, DocKind, DocStatus, NewProspect, Prospect, ProspectPatch, PublicDoc, SalesGoals, PublishedSite, Site, SiteContent, Team, TemplateId, Watch } from "../types";

/** Accès aux données d'un espace de travail (un utilisateur). */
export interface Repo {
  /** Équipe de l'utilisateur, ou null s'il travaille seul. */
  getTeam(): Promise<Team | null>;
  listProspects(): Promise<Prospect[]>;
  getProspect(id: string): Promise<Prospect | null>;
  createProspect(input: NewProspect): Promise<Prospect>;
  updateProspect(id: string, patch: ProspectPatch): Promise<Prospect>;
  /** Enregistre l'état du nom de domaine sans toucher à la date de modification de la fiche (vérifications répétées). */
  setDomain(id: string, patch: { domain?: string | null; domainStatus?: DomainStatus; domainInfo?: DomainInfo }): Promise<Prospect>;
  deleteProspect(id: string): Promise<void>;
  listSites(): Promise<Site[]>;
  getSite(id: string): Promise<Site | null>;
  getSiteForProspect(prospectId: string): Promise<Site | null>;
  createSite(input: { prospectId: string; template: TemplateId; slug: string; content: SiteContent }): Promise<Site>;
  updateSite(id: string, patch: Partial<Pick<Site, "content" | "published" | "publishedAt" | "template">>): Promise<Site>;
  listDocuments(): Promise<Doc[]>;
  getDocument(id: string): Promise<Doc | null>;
  /** Crée un document avec le numéro suivant de l'émetteur pour ce type et cette année. */
  createDocument(input: { prospectId: string | null; kind: DocKind; data: DocData; total: number }): Promise<Doc>;
  updateDocument(id: string, patch: { data?: DocData; total?: number; status?: DocStatus }): Promise<Doc>;
  deleteDocument(id: string): Promise<void>;
  /** Coordonnées de l'entreprise de l'utilisateur (saisies une fois). */
  getIssuer(): Promise<DocIssuer | null>;
  saveIssuer(data: DocIssuer): Promise<void>;
  /** Enregistre plusieurs commerces d'un coup ; renvoie l'identifiant de prospect de chacun (déjà enregistré ou créé) et le nombre créé. */
  createProspects(list: NewProspect[]): Promise<{ ids: Record<string, string>; added: number }>;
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
  /** Objectif commercial de l'utilisateur (personnel, même en équipe). */
  getGoals(): Promise<SalesGoals | null>;
  saveGoals(data: SalesGoals): Promise<void>;
  getSettings(): Promise<Partial<CrmSettings>>;
  saveSettings(data: Partial<CrmSettings>): Promise<void>;
  /** Nombre de conceptions par l'IA faites par l'utilisateur depuis une date. */
  countDesigns(since: string): Promise<number>;
  /** Enregistre une conception par l'IA (décomptée du quota mensuel). */
  logDesign(kind: "conception" | "modification"): Promise<void>;
}

export interface PublicDocs {
  get(token: string): Promise<PublicDoc | null>;
  accept(token: string, name: string): Promise<boolean>;
}

export type PublicReader = (slug: string) => Promise<PublishedSite | null>;

/** Site servi sur un nom de domaine (sans « www »), et s'il est déjà confirmé « connecté ». */
export type DomainReader = (domain: string) => Promise<{ slug: string; connected: boolean } | null>;
