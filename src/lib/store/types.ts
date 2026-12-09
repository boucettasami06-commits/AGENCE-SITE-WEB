import type { NewProspect, Prospect, ProspectPatch, PublishedSite, Site, SiteContent, Team, TemplateId } from "../types";

/** Accès aux données d'un espace de travail (un utilisateur). */
export interface Repo {
  /** Équipe de l'utilisateur, ou null s'il travaille seul. */
  getTeam(): Promise<Team | null>;
  listProspects(): Promise<Prospect[]>;
  getProspect(id: string): Promise<Prospect | null>;
  createProspect(input: NewProspect): Promise<Prospect>;
  updateProspect(id: string, patch: ProspectPatch): Promise<Prospect>;
  deleteProspect(id: string): Promise<void>;
  listSites(): Promise<Site[]>;
  getSite(id: string): Promise<Site | null>;
  getSiteForProspect(prospectId: string): Promise<Site | null>;
  createSite(input: { prospectId: string; template: TemplateId; slug: string; content: SiteContent }): Promise<Site>;
  updateSite(id: string, patch: Partial<Pick<Site, "content" | "published" | "publishedAt" | "template">>): Promise<Site>;
}

export type PublicReader = (slug: string) => Promise<PublishedSite | null>;
