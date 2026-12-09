import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Prospect, ProspectPatch, PublishedSite, Site, SiteContent, TemplateId } from "../types";
import type { Repo } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
const toProspect = (r: any): Prospect => ({
  id: r.id,
  externalId: r.external_id,
  source: r.source,
  fictitious: r.fictitious,
  name: r.name,
  activity: r.activity ?? "",
  trade: r.trade,
  address: r.address ?? "",
  postalCode: r.postal_code ?? "",
  city: r.city ?? "",
  phone: r.phone,
  website: r.website,
  lat: r.lat,
  lng: r.lng,
  status: r.status,
  notes: r.notes ?? "",
  followUpDate: r.follow_up_date,
  message: r.message,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toSite = (r: any): Site => ({
  id: r.id,
  prospectId: r.prospect_id,
  template: r.template,
  slug: r.slug,
  content: r.content,
  published: r.published,
  publishedAt: r.published_at,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

const patchToRow = (p: ProspectPatch) => {
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (p.status !== undefined) row.status = p.status;
  if (p.notes !== undefined) row.notes = p.notes;
  if (p.followUpDate !== undefined) row.follow_up_date = p.followUpDate;
  if (p.message !== undefined) row.message = p.message;
  if (p.phone !== undefined) row.phone = p.phone;
  if (p.website !== undefined) row.website = p.website;
  return row;
};

/** Toutes les requêtes passent par la session de l'utilisateur : la sécurité repose sur les politiques RLS. */
export function supabaseRepo(db: SupabaseClient, ownerId: string): Repo {
  return {
    async listProspects() {
      return (check(await db.from("prospects").select("*").order("updated_at", { ascending: false })) ?? []).map(toProspect);
    },
    async getProspect(id) {
      const r = check(await db.from("prospects").select("*").eq("id", id).maybeSingle());
      return r ? toProspect(r) : null;
    },
    async createProspect(p) {
      if (p.externalId) {
        const existing = check(await db.from("prospects").select("*").eq("external_id", p.externalId).maybeSingle());
        if (existing) return toProspect(existing);
      }
      const row = {
        owner_id: ownerId,
        external_id: p.externalId,
        source: p.source,
        fictitious: p.fictitious,
        name: p.name,
        activity: p.activity,
        trade: p.trade,
        address: p.address,
        postal_code: p.postalCode,
        city: p.city,
        phone: p.phone,
        website: p.website,
        lat: p.lat,
        lng: p.lng,
      };
      return toProspect(check(await db.from("prospects").insert(row).select("*").single()));
    },
    async updateProspect(id, patch) {
      return toProspect(check(await db.from("prospects").update(patchToRow(patch)).eq("id", id).select("*").single()));
    },
    async deleteProspect(id) {
      check(await db.from("prospects").delete().eq("id", id));
    },
    async listSites() {
      return (check(await db.from("sites").select("*")) ?? []).map(toSite);
    },
    async getSite(id) {
      const r = check(await db.from("sites").select("*").eq("id", id).maybeSingle());
      return r ? toSite(r) : null;
    },
    async getSiteForProspect(pid) {
      const r = check(await db.from("sites").select("*").eq("prospect_id", pid).maybeSingle());
      return r ? toSite(r) : null;
    },
    async createSite(input: { prospectId: string; template: TemplateId; slug: string; content: SiteContent }) {
      const row = { owner_id: ownerId, prospect_id: input.prospectId, template: input.template, slug: input.slug, content: input.content };
      return toSite(check(await db.from("sites").insert(row).select("*").single()));
    },
    async updateSite(id, patch) {
      const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (patch.content !== undefined) row.content = patch.content;
      if (patch.template !== undefined) row.template = patch.template;
      if (patch.published !== undefined) row.published = patch.published;
      if (patch.publishedAt !== undefined) row.published_at = patch.publishedAt;
      return toSite(check(await db.from("sites").update(row).eq("id", id).select("*").single()));
    },
  };
}

export async function supabasePublished(db: SupabaseClient, slug: string): Promise<PublishedSite | null> {
  const rows = check(await db.rpc("get_published_site", { p_slug: slug })) as
    | { slug: string; template: TemplateId; published: SiteContent; published_at: string }[]
    | null;
  const r = rows?.[0];
  return r ? { slug: r.slug, template: r.template, content: r.published, publishedAt: r.published_at } : null;
}
