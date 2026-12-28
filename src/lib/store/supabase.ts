import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { cleanCalls } from "../crm";
import { docNumber } from "../documents";
import type { SiteLegal, SiteRequest, Business, NewProspect, ProspectGeo, CrmSettings, Reminder, Doc, DocData, DocIssuer, DocKind, DocStatus, PublicDoc, Prospect, ProspectPatch, PublishedSite, SalesGoals, Site, SiteContent, Team, TemplateId, Watch } from "../types";
import type { CalendarEvent } from "../calendar";
import type { ActivityTargets } from "../calendar-stats";
import { prospectRef, type PublicDocs, type Repo } from "./types";
import { sortDemos } from "./sort-demos";
import { rankSuggestions, suggestPatterns } from "../suggest";
import { SITE_CHECK_VERSION } from "../site-check";
import { DEFAULT_PLANS, type Plan, type Wallet } from "../billing/plans";
import type { Pack } from "../billing/engine";
import { sameEstablishment, siretOf, type DedupFields } from "../prospect-scope";

const dedupOf = (p: NewProspect): DedupFields => ({ externalId: p.externalId, siret: p.siret ?? siretOf(p.externalId), name: p.name, address: p.address, postalCode: p.postalCode, lat: p.lat, lng: p.lng });

const DEFAULT_FEATURES = DEFAULT_PLANS[0].features;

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
  priority: r.priority ?? "moyenne",
  contactName: r.contact_name ?? null,
  email: r.email ?? null,
  zone: r.zone ?? null,
  nextType: r.next_type ?? null,
  nextTime: r.next_time ?? null,
  nextPlace: r.next_place ?? null,
  calls: cleanCalls(r.calls),
  presence: r.presence && typeof r.presence === "object" ? r.presence : {},
  message: r.message,
  assignedTo: r.assigned_to ?? null,
  domain: r.domain ?? null,
  domainStatus: r.domain_status ?? "aucun",
  domainInfo: r.domain_info && typeof r.domain_info === "object" ? r.domain_info : {},
  activatedAt: r.activated_at ?? null,
  siret: r.siret ?? null,
  geo: r.commune_status
    ? { country: r.country_code ?? "fr", communeCode: r.commune_code ?? null, communeName: r.commune_name ?? null, status: r.commune_status, via: r.commune_via ?? null, checkedAt: r.commune_checked_at }
    : null,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const geoRow = (g: ProspectGeo | null | undefined): Record<string, unknown> =>
  g
    ? { country_code: g.country, commune_code: g.communeCode, commune_name: g.communeName, commune_status: g.status, commune_via: g.via, commune_checked_at: g.checkedAt }
    : {};

const toDiscovery = (r: any): Business => ({ ...(r.data as Business), ...(r.commune_code && { communeCode: r.commune_code }) });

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
const toDoc = (r: any): Doc => ({
  id: r.id,
  prospectId: r.prospect_id,
  kind: r.kind,
  number: r.number,
  status: r.status,
  token: r.token,
  data: r.data,
  total: Number(r.total),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});
const toWatch = (r: any): Watch => ({
  id: r.id,
  label: r.label,
  params: { q: String(r.params?.q ?? ""), pays: String(r.params?.pays ?? ""), metier: String(r.params?.metier ?? "") },
  fresh: Array.isArray(r.fresh) ? r.fresh : [],
  lastRun: r.last_run ?? null,
  createdAt: r.created_at,
});

const toReminder = (r: any): Reminder => ({
  id: r.id,
  prospectId: r.prospect_id,
  assignedTo: r.assigned_to,
  type: r.type,
  title: r.title,
  dueAt: r.due_at,
  notes: r.notes ?? "",
  done: r.done,
  doneAt: r.done_at,
  autoKey: r.auto_key,
  createdAt: r.created_at,
});
const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const toEvent = (r: any): CalendarEvent => ({
  id: r.id,
  ownerId: r.owner_id,
  teamId: r.team_id,
  prospectId: r.prospect_id,
  siteId: r.site_id,
  kind: r.kind,
  type: r.type,
  title: r.title,
  description: r.description ?? "",
  day: r.day,
  endDay: r.end_day,
  startMin: r.start_min,
  durationMin: r.duration_min,
  tz: r.tz,
  place: r.place ?? "",
  link: r.link ?? "",
  assignedTo: r.assigned_to,
  participants: list(r.participants),
  notes: r.notes ?? "",
  private: Boolean(r.private),
  priority: r.priority,
  status: r.status,
  remindMin: r.remind_min,
  repeat: r.repeat,
  repeatUntil: r.repeat_until,
  skipped: list(r.skipped),
  doneDays: list(r.done_days),
  result: r.result ?? "",
  doneAt: r.done_at,
  moved: r.moved ?? 0,
  createdAt: r.created_at,
});
const EVENT_COLUMNS: Record<string, string> = {
  prospectId: "prospect_id", siteId: "site_id", kind: "kind", type: "type", title: "title", description: "description", day: "day", endDay: "end_day",
  startMin: "start_min", durationMin: "duration_min", tz: "tz", place: "place", link: "link", assignedTo: "assigned_to", participants: "participants",
  notes: "notes", private: "private", priority: "priority", status: "status", remindMin: "remind_min", repeat: "repeat", repeatUntil: "repeat_until",
  skipped: "skipped", doneDays: "done_days", result: "result",
};
const eventRow = (patch: Record<string, unknown>) => Object.fromEntries(Object.entries(patch).filter(([k, v]) => EVENT_COLUMNS[k] && v !== undefined).map(([k, v]) => [EVENT_COLUMNS[k], v]));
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
  if (p.priority !== undefined) row.priority = p.priority;
  if (p.contactName !== undefined) row.contact_name = p.contactName;
  if (p.email !== undefined) row.email = p.email;
  if (p.nextType !== undefined) row.next_type = p.nextType;
  if (p.nextTime !== undefined) row.next_time = p.nextTime;
  if (p.nextPlace !== undefined) row.next_place = p.nextPlace;
  if (p.calls !== undefined) row.calls = p.calls;
  if (p.presence !== undefined) row.presence = p.presence;
  if (p.phone !== undefined) row.phone = p.phone;
  if (p.website !== undefined) row.website = p.website;
  if (p.assignedTo !== undefined) row.assigned_to = p.assignedTo;
  if (p.domain !== undefined) row.domain = p.domain;
  if (p.domainStatus !== undefined) row.domain_status = p.domainStatus;
  if (p.activatedAt !== undefined) row.activated_at = p.activatedAt;
  return row;
};

/** Toutes les requêtes passent par la session de l'utilisateur : la sécurité repose sur les politiques RLS. */
export function supabaseRepo(db: SupabaseClient, ownerId: string, opts: { hideFictitious?: boolean } = {}): Repo {
  let team: Promise<Team | null> | undefined;
  const getTeam = () =>
    (team ??= (async () => {
      const t = check(await db.from("teams").select("id, name, invite_token").maybeSingle());
      if (!t) return null;
      const members = check(await db.from("team_members").select("user_id, name, role").eq("team_id", t.id).order("created_at")) ?? [];
      return {
        id: t.id,
        name: t.name,
        inviteToken: t.invite_token,
        members: members.map((m) => ({ userId: m.user_id, name: m.name, role: m.role })),
      };
    })());
  /** Pour chaque fiche, l'identifiant d'un prospect existant qui désigne le même établissement (ou null). */
  /** Commerces déjà payés en crédits CRM parmi ceux-ci : leur import ne coûte rien. */
  async function paidRefs(list: NewProspect[]): Promise<Set<string>> {
    if (!list.length) return new Set();
    const refs = list.map((p) => prospectRef({ siret: p.siret ?? siretOf(p.externalId), externalId: p.externalId }));
    const { data } = await db.rpc("billing_paid_refs", { p_wallet: "prospect", p_refs: refs });
    return new Set((data as string[] | null) ?? []);
  }
  async function findTwins(list: NewProspect[]): Promise<(string | null)[]> {
    if (!list.length) return [];
    const sirets = [...new Set(list.map((p) => p.siret ?? siretOf(p.externalId)).filter((x): x is string => Boolean(x)))];
    const cps = [...new Set(list.map((p) => p.postalCode).filter((x) => /^\d{5}$/.test(x)))];
    const cols = "id, external_id, siret, name, address, postal_code, lat, lng, fictitious";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cands: any[] = [];
    for (let i = 0; i < sirets.length; i += 150) cands.push(...(check(await db.from("prospects").select(cols).in("siret", sirets.slice(i, i + 150))) ?? []));
    for (let i = 0; i < cps.length; i += 50) cands.push(...(check(await db.from("prospects").select(cols).in("postal_code", cps.slice(i, i + 50)).limit(5000)) ?? []));
    const pts = list.filter((p) => p.lat != null && p.lng != null);
    if (pts.length) {
      const lats = pts.map((p) => p.lat!), lngs = pts.map((p) => p.lng!);
      const pad = 0.001;
      cands.push(...(check(await db.from("prospects").select(cols).gte("lat", Math.min(...lats) - pad).lte("lat", Math.max(...lats) + pad).gte("lng", Math.min(...lngs) - pad).lte("lng", Math.max(...lngs) + pad).limit(5000)) ?? []));
    }
    const rows = cands.map((r) => ({ id: r.id as string, fictitious: Boolean(r.fictitious), f: { externalId: r.external_id, siret: r.siret, name: r.name, address: r.address ?? "", postalCode: r.postal_code ?? "", lat: r.lat, lng: r.lng } }));
    // Une fiche réelle n'est jamais confondue avec une fiche de démonstration.
    return list.map((p) => rows.find((r) => r.fictitious === Boolean(p.fictitious) && sameEstablishment(r.f, dedupOf(p)))?.id ?? null);
  }

  return {
    getTeam,
    async listProspects() {
      // Par tranches de 1 000 (plafond d'une réponse) : tous les prospects, sans troncature silencieuse.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows: any[] = [];
      for (let from = 0; from < 50_000; from += 1000) {
        let q = db.from("prospects").select("*").order("updated_at", { ascending: false }).order("id").range(from, from + 999);
        if (opts.hideFictitious) q = q.eq("fictitious", false);
        const part = check(await q) ?? [];
        rows.push(...part);
        if (part.length < 1000) break;
      }
      return rows.map(toProspect);
    },
    async suggestProspects(query, limit = 10) {
      // Deux lectures légères (début du nom, ailleurs dans le nom) ; le classement final se fait ici.
      const { starts, inside } = suggestPatterns(query);
      if (!starts.length) return [];
      const read = async (patterns: string[]) => {
        let q = db.from("prospects").select("id, name, city, activity").or(patterns.map((p) => `name.ilike."${p}"`).join(",")).order("name").limit(40);
        if (opts.hideFictitious) q = q.eq("fictitious", false);
        const { data, error } = await q;
        if (error) throw new Error(`Suggestions de fiches : ${error.message}`);
        return (data ?? []) as { id: string; name: string; city: string | null; activity: string | null }[];
      };
      // Les deux lectures partent ensemble : la réponse arrive pendant que l'on tape encore.
      const [first, second] = await Promise.all([read(starts), read(inside)]);
      return rankSuggestions([...first, ...second], query, limit).map((p) => ({ id: p.id, name: p.name, city: p.city ?? "", activity: p.activity ?? "" }));
    },
    async pageProspects(query) {
      // La base filtre, trie, compte et pagine : seule la page demandée voyage jusqu'ici.
      const { data, error } = await db.rpc("prospects_page", {
        p: {
          status: query.status, q: query.q, city: query.city, activity: query.activity, site: query.site, demo: query.demo,
          priority: query.priority, member: query.member, ...(query.ids && { ids: query.ids }),
          hide_fictitious: Boolean(opts.hideFictitious), sort: query.sort, dir: query.dir, page: query.page, size: query.size,
        },
      });
      if (error) throw new Error(`Liste des prospects : ${error.message}`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const d = (data ?? {}) as any;
      return {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        rows: ((d.rows ?? []) as any[]).map((r) => ({ ...toProspect(r), demo: r.demo ? { id: r.demo.id, slug: r.demo.slug, published: Boolean(r.demo.published) } : null })),
        total: Number(d.total ?? 0),
        crm: Number(d.crm ?? 0),
        pendingGeo: Number(d.pending_geo ?? 0),
        statuses: d.statuses ?? {},
        cities: d.cities ?? [],
        activities: d.activities ?? [],
        members: d.members ?? {},
      };
    },
    async navSummary({ member, google, today }) {
      const { data, error } = await db.rpc("prospects_nav", { p: { member, google, today, hide_fictitious: Boolean(opts.hideFictitious), site_v: SITE_CHECK_VERSION } });
      if (error) throw new Error(`Compteurs du menu : ${error.message}`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const d = (data ?? {}) as any;
      return { open: Number(d.open ?? 0), clients: Number(d.clients ?? 0), due: Number(d.due ?? 0), siteCheck: Array.isArray(d.site_check) ? d.site_check.map(String) : [] };
    },
    async setProspectGeo(list) {
      await Promise.all(
        list.map(async (u) => {
          check(await db.from("prospects").update({ ...geoRow(u.geo), ...(u.siret !== undefined && { siret: u.siret }) }).eq("id", u.id));
        }),
      );
    },
    async upsertDiscoveries(list, label) {
      if (!list.length) return { added: 0, total: 0 };
      const now = new Date().toISOString();
      const ext = list.map((b) => b.externalId);
      const known = new Set<string>();
      for (let i = 0; i < ext.length; i += 150) {
        for (const r of check(await db.from("discoveries").select("external_id").in("external_id", ext.slice(i, i + 150))) ?? []) known.add(r.external_id);
      }
      const rows = list.map((b) => ({
        owner_id: ownerId, external_id: b.externalId, siret: siretOf(b.externalId), source: b.source, name: b.name.slice(0, 120), trade: b.trade,
        activity: b.activity.slice(0, 80), postal_code: b.postalCode, city: b.city, country_code: b.countryCode ?? "fr", commune_code: b.communeCode ?? null,
        has_phone: Boolean(b.phone), web_status: b.website ? "site" : "a_verifier", search_label: label, data: b, checked_at: now,
      }));
      for (let i = 0; i < rows.length; i += 300) check(await db.from("discoveries").upsert(rows.slice(i, i + 300), { onConflict: "owner_id,external_id" }));
      return { added: rows.filter((r) => !known.has(r.external_id)).length, total: rows.length };
    },
    async listDiscoveries(f) {
      let q = db.from("discoveries").select("data, commune_code", { count: "exact" }).eq("country_code", f.country);
      if (f.activities?.length) q = q.in("activity", f.activities);
      if (f.trade) q = q.eq("trade", f.trade);
      const { data, error, count } = await q.order("first_seen_at", { ascending: false }).order("external_id").range(f.offset, f.offset + f.limit - 1);
      if (error) throw new Error(error.message);
      return { items: (data ?? []).map(toDiscovery), total: count ?? 0 };
    },
    async discoveryStats() {
      const { count, error } = await db.from("discoveries").select("external_id", { count: "exact", head: true }).eq("country_code", "fr");
      if (error) return { france: 0, updatedAt: null };
      const last = check(await db.from("discoveries").select("checked_at").order("checked_at", { ascending: false }).limit(1));
      return { france: count ?? 0, updatedAt: last?.[0]?.checked_at ?? null };
    },
    async getProspect(id) {
      const r = check(await db.from("prospects").select("*").eq("id", id).maybeSingle());
      return r ? toProspect(r) : null;
    },
    async createProspect(p) {
      if (p.externalId) {
        const existing = check(await db.from("prospects").select("*").eq("external_id", p.externalId).order("created_at").limit(1));
        if (existing?.[0]) return toProspect(existing[0]);
      }
      const twin = (await findTwins([p]))[0];
      if (twin) {
        const r = check(await db.from("prospects").select("*").eq("id", twin).maybeSingle());
        if (r) return toProspect(r);
      }
      const t = await getTeam();
      const row = {
        owner_id: ownerId,
        team_id: t?.id ?? null,
        assigned_to: t ? ownerId : null,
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
        priority: p.priority ?? "moyenne",
        contact_name: p.contactName ?? null,
        email: p.email ?? null,
        zone: p.zone ?? null,
        notes: p.notes ?? "",
        presence: p.presence ?? {},
        siret: p.siret ?? siretOf(p.externalId),
        ...geoRow(p.geo),
        status: "nouveau",
      };
      return toProspect(check(await db.from("prospects").insert(row).select("*").single()));
    },
    async setDomain(id, patch) {
      const row: Record<string, unknown> = {};
      if (patch.domain !== undefined) row.domain = patch.domain;
      if (patch.domainStatus !== undefined) row.domain_status = patch.domainStatus;
      if (patch.domainInfo !== undefined) row.domain_info = patch.domainInfo;
      return toProspect(check(await db.from("prospects").update(row).eq("id", id).select("*").single()));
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
      const rows = check(await db.from("sites").select("*").eq("prospect_id", pid)) ?? [];
      return sortDemos(rows.map(toSite))[0] ?? null;
    },
    async listSitesForProspect(pid) {
      const rows = check(await db.from("sites").select("*").eq("prospect_id", pid)) ?? [];
      return sortDemos(rows.map(toSite));
    },
    async deleteSite(id) {
      check(await db.from("sites").delete().eq("id", id));
    },
    async listSiteRequests(prospectId) {
      let q = db.from("site_requests").select("*").order("created_at", { ascending: false }).limit(200);
      if (prospectId) q = q.eq("prospect_id", prospectId);
      return (check(await q) ?? []).map(toSiteRequest);
    },
    async markSiteRequestsSeen(prospectId) {
      check(await db.from("site_requests").update({ seen_at: new Date().toISOString() }).eq("prospect_id", prospectId).is("seen_at", null));
    },
    async deleteSiteRequest(id) {
      check(await db.from("site_requests").delete().eq("id", id));
    },
    async getSiteLegal(prospectId) {
      const r = check(await db.from("site_legal").select("company, director, siret").eq("prospect_id", prospectId).maybeSingle());
      return r ? { company: r.company ?? "", director: r.director ?? "", siret: r.siret ?? "" } : null;
    },
    async saveSiteLegal(prospectId, data) {
      const t = await getTeam();
      check(
        await db
          .from("site_legal")
          .upsert({ prospect_id: prospectId, owner_id: ownerId, team_id: t?.id ?? null, company: data.company, director: data.director, siret: data.siret, updated_at: new Date().toISOString() }, { onConflict: "prospect_id" }),
      );
    },
    async listSiteViews() {
      return (check(await db.from("site_views").select("site_id, views, first_at, last_at")) ?? []).map((r) => ({ siteId: r.site_id as string, views: Number(r.views) || 0, firstAt: r.first_at as string, lastAt: r.last_at as string }));
    },
    async createSite(input: { prospectId: string; template: TemplateId; slug: string; content: SiteContent }) {
      const t = await getTeam();
      const row = { owner_id: ownerId, team_id: t?.id ?? null, prospect_id: input.prospectId, template: input.template, slug: input.slug, content: input.content };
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
    async listDocuments() {
      return (check(await db.from("documents").select("*").order("created_at", { ascending: false })) ?? []).map(toDoc);
    },
    async getDocument(id) {
      const r = check(await db.from("documents").select("*").eq("id", id).maybeSingle());
      return r ? toDoc(r) : null;
    },
    async createDocument(input: { prospectId: string | null; kind: DocKind; data: DocData; total: number }) {
      const t = await getTeam();
      const year = Number(input.data.issuedAt.slice(0, 4));
      // Numérotation continue : en cas de création simultanée, la contrainte d'unicité fait réessayer.
      for (let attempt = 0; ; attempt++) {
        const last = check(
          await db.from("documents").select("seq").eq("owner_id", ownerId).eq("kind", input.kind).eq("year", year).order("seq", { ascending: false }).limit(1),
        );
        const seq = (last?.[0]?.seq ?? 0) + 1;
        const res = await db
          .from("documents")
          .insert({
            owner_id: ownerId,
            team_id: t?.id ?? null,
            prospect_id: input.prospectId,
            kind: input.kind,
            year,
            seq,
            number: docNumber(input.kind, year, seq),
            token: randomBytes(18).toString("base64url"),
            data: input.data,
            total: input.total,
          })
          .select("*")
          .single();
        if (res.error?.code === "23505" && attempt < 4) continue;
        return toDoc(check(res));
      }
    },
    async updateDocument(id, patch: { data?: DocData; total?: number; status?: DocStatus }) {
      const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (patch.data !== undefined) row.data = patch.data;
      if (patch.total !== undefined) row.total = patch.total;
      if (patch.status !== undefined) row.status = patch.status;
      return toDoc(check(await db.from("documents").update(row).eq("id", id).select("*").single()));
    },
    async deleteDocument(id) {
      check(await db.from("documents").delete().eq("id", id));
    },
    // En équipe, les informations de l'entreprise sont communes : elles sont rangées dans les réglages de l'équipe.
    async getIssuer() {
      const t = await getTeam();
      if (t) {
        const s = check(await db.from("crm_settings").select("data").eq("scope_id", t.id).maybeSingle());
        const company = (s?.data as { company?: DocIssuer } | undefined)?.company;
        if (company?.name) return company;
      }
      const r = check(await db.from("issuer_profiles").select("data").eq("owner_id", ownerId).maybeSingle());
      return (r?.data as DocIssuer | undefined) ?? null;
    },
    async saveIssuer(data: DocIssuer) {
      check(await db.from("issuer_profiles").upsert({ owner_id: ownerId, data, updated_at: new Date().toISOString() }));
      const t = await getTeam();
      if (t) {
        const s = check(await db.from("crm_settings").select("data").eq("scope_id", t.id).maybeSingle());
        check(await db.from("crm_settings").upsert({ scope_id: t.id, data: { ...((s?.data as object | undefined) ?? {}), company: data }, updated_at: new Date().toISOString() }));
      }
    },
    async createProspects(list, opts) {
      const ids: Record<string, string> = {};
      const ext = list.flatMap((p) => (p.externalId ? [p.externalId] : []));
      // Ceux qui sont déjà enregistrés (par morceaux : la liste peut être longue).
      const known = new Map<string, { id: string; zone: string | null }>();
      for (let i = 0; i < ext.length; i += 150) {
        const rows = check(await db.from("prospects").select("id, external_id, zone").in("external_id", ext.slice(i, i + 150))) ?? [];
        for (const row of rows) if (!known.has(row.external_id)) known.set(row.external_id, { id: row.id, zone: row.zone });
      }
      // Même établissement déjà enregistré sous un autre identifiant (SIRET, ou nom + adresse / position).
      const pending = list.filter((p) => !p.externalId || !known.has(p.externalId));
      const twinOf = new Map((await findTwins(pending)).map((id, i) => [pending[i], id] as const));
      const t = await getTeam();
      const seen = new Set<string>();
      const batch: NewProspect[] = [];
      let skipped = 0;
      const refs: string[] = [];
      const paid = opts?.charge ? await paidRefs(pending) : new Set<string>();
      const rows = list.flatMap((p) => {
        if (p.externalId && (known.has(p.externalId) || seen.has(p.externalId))) return [];
        const twin = twinOf.get(p);
        if (twin) {
          if (p.externalId) ids[p.externalId] = twin;
          return [];
        }
        if (batch.some((x) => sameEstablishment(dedupOf(x), dedupOf(p)))) return [];
        batch.push(p);
        if (p.externalId) seen.add(p.externalId);
        // Crédits CRM épuisés : les nouveaux au-delà ne sont pas enregistrés. Un commerce déjà payé (supprimé depuis) reste gratuit.
        const ref = prospectRef({ siret: p.siret ?? siretOf(p.externalId), externalId: p.externalId });
        if (!paid.has(ref)) {
          if (opts?.maxNew != null && refs.length >= opts.maxNew) {
            skipped++;
            return [];
          }
          refs.push(ref);
        }
        return [{
          owner_id: ownerId, team_id: t?.id ?? null, assigned_to: t ? ownerId : null, external_id: p.externalId, source: p.source, fictitious: p.fictitious,
          name: p.name, activity: p.activity, trade: p.trade, address: p.address, postal_code: p.postalCode, city: p.city, phone: p.phone, website: p.website,
          lat: p.lat, lng: p.lng, priority: p.priority ?? "moyenne", contact_name: p.contactName ?? null, email: p.email ?? null, zone: p.zone ?? null,
          notes: p.notes ?? "", presence: p.presence ?? {}, siret: p.siret ?? siretOf(p.externalId), ...geoRow(p.geo), status: "nouveau",
        }];
      });
      for (const [k, v] of known) ids[k] ??= v.id;
      let added = 0;
      const createdIds: string[] = [];
      let charged = 0;
      if (opts?.charge && rows.length) {
        // Fiches et débit dans une seule transaction : tout réussit, ou rien n'est écrit ni débité.
        const res = await db.rpc("import_prospects", { p_rows: rows, p_refs: refs, p_label: opts.charge.label, p_detail: { added: rows.length, known: list.length - rows.length - skipped } });
        if (res.error) throw new Error(/insufficient_credits|daily_limit/.exec(res.error.message)?.[0] ?? res.error.message);
        for (const c of (res.data.created ?? []) as { id: string; external_id: string | null }[]) {
          if (c.external_id) ids[c.external_id] = c.id;
          createdIds.push(c.id);
        }
        added = createdIds.length;
        charged = res.data.charged ?? 0;
      }
      for (let i = 0; !opts?.charge && i < rows.length; i += 200) {
        const created = check(await db.from("prospects").insert(rows.slice(i, i + 200)).select("id, external_id")) ?? [];
        for (const c of created) {
          if (c.external_id) ids[c.external_id] = c.id;
          createdIds.push(c.id);
        }
        added += created.length;
      }
      // Un prospect déjà connu prend la zone de la recherche s'il n'en avait pas.
      const zone = list.find((p) => p.zone)?.zone;
      const blank = [...known.values()].filter((v) => !v.zone).map((v) => v.id);
      for (let i = 0; zone && i < blank.length; i += 150) check(await db.from("prospects").update({ zone }).in("id", blank.slice(i, i + 150)));
      return { ids, added, created: createdIds, skipped, charged };
    },
    async quoteProspects(list) {
      const ext = list.flatMap((p) => (p.externalId ? [p.externalId] : []));
      const known = new Set<string>();
      for (let i = 0; i < ext.length; i += 150)
        for (const row of check(await db.from("prospects").select("external_id").in("external_id", ext.slice(i, i + 150))) ?? []) known.add(row.external_id);
      const pending = list.filter((p) => !p.externalId || !known.has(p.externalId));
      const twins = await findTwins(pending);
      const fresh: NewProspect[] = [];
      pending.forEach((p, i) => {
        if (!twins[i] && !fresh.some((x) => (p.externalId && x.externalId === p.externalId) || sameEstablishment(dedupOf(x), dedupOf(p)))) fresh.push(p);
      });
      const paid = await paidRefs(fresh);
      const cost = fresh.filter((p) => !paid.has(prospectRef({ siret: p.siret ?? siretOf(p.externalId), externalId: p.externalId }))).length;
      return { fresh: fresh.length, known: list.length - fresh.length, cost };
    },
    async listWatches() {
      return (check(await db.from("watches").select("id, label, params, fresh, last_run, created_at").order("created_at")) ?? []).map(toWatch);
    },
    async getWatchKnown(id) {
      const row = check(await db.from("watches").select("known").eq("id", id).maybeSingle());
      return Array.isArray(row?.known) ? (row.known as string[]) : [];
    },
    async createWatch(input) {
      const t = await getTeam();
      const row = check(
        await db
          .from("watches")
          .insert({ owner_id: ownerId, team_id: t?.id ?? null, label: input.label, params: input.params, known: input.known, last_run: new Date().toISOString() })
          .select("id, label, params, fresh, last_run, created_at")
          .single(),
      );
      return toWatch(row);
    },
    async updateWatch(id, patch) {
      const row: Record<string, unknown> = {};
      if (patch.known) row.known = patch.known;
      if (patch.fresh) row.fresh = patch.fresh;
      if (patch.lastRun) row.last_run = patch.lastRun;
      check(await db.from("watches").update(row).eq("id", id));
    },
    async deleteWatch(id) {
      check(await db.from("watches").delete().eq("id", id));
    },
    async listReminders() {
      return (check(await db.from("reminders").select("*").order("due_at")) ?? []).map(toReminder);
    },
    async createReminder(input) {
      const t = await getTeam();
      const res = await db
        .from("reminders")
        .insert({ owner_id: ownerId, team_id: t?.id ?? null, prospect_id: input.prospectId, assigned_to: input.assignedTo, type: input.type, title: input.title, due_at: input.dueAt, notes: input.notes, auto_key: input.autoKey ?? null })
        .select("*")
        .single();
      // Violation d'unicité : ce rappel automatique existe déjà.
      if (res.error?.code === "23505") return null;
      return toReminder(check(res));
    },
    async updateReminder(id, patch) {
      const row: Record<string, unknown> = {};
      if (patch.done !== undefined) Object.assign(row, { done: patch.done, done_at: patch.done ? new Date().toISOString() : null });
      if (patch.dueAt !== undefined) row.due_at = patch.dueAt;
      check(await db.from("reminders").update(row).eq("id", id));
    },
    async deleteReminder(id) {
      check(await db.from("reminders").delete().eq("id", id));
    },
    async listEvents(range) {
      let q = db.from("calendar_events").select("*").order("day");
      // Une série récurrente commencée avant la période peut y avoir lieu : on ne borne que le début.
      if (range) q = q.lte("day", range.to).or(`repeat.neq.aucune,end_day.gte.${range.from},and(end_day.is.null,day.gte.${range.from})`);
      return (check(await q) ?? []).map(toEvent);
    },
    async getEvent(id) {
      const r = check(await db.from("calendar_events").select("*").eq("id", id).maybeSingle());
      return r ? toEvent(r) : null;
    },
    async createEvent(input) {
      const t = await getTeam();
      const res = await db
        .from("calendar_events")
        .insert({ ...eventRow(input as unknown as Record<string, unknown>), owner_id: ownerId, team_id: t?.id ?? null, source_key: input.sourceKey ?? null })
        .select("*")
        .single();
      // Violation d'unicité : cette action a déjà été enregistrée.
      if (res.error?.code === "23505") return null;
      return toEvent(check(res));
    },
    async updateEvent(id, patch) {
      const r = check(await db.from("calendar_events").update(eventRow(patch as Record<string, unknown>)).eq("id", id).select("*").maybeSingle());
      return r ? toEvent(r) : null;
    },
    async deleteEvent(id) {
      check(await db.from("calendar_events").delete().eq("id", id));
    },
    async getGoals() {
      const r = check(await db.from("sales_goals").select("data").eq("owner_id", ownerId).maybeSingle());
      const g = r?.data as SalesGoals | undefined;
      return g && typeof g.monthly === "number" ? g : null;
    },
    async saveGoals(data: SalesGoals) {
      // Les objectifs d'activité partagent cette ligne : on ne les perd pas en enregistrant l'objectif de chiffre d'affaires.
      const r = check(await db.from("sales_goals").select("data").eq("owner_id", ownerId).maybeSingle());
      const activity = (r?.data as { activity?: ActivityTargets } | undefined)?.activity;
      check(await db.from("sales_goals").upsert({ owner_id: ownerId, data: { ...data, ...(activity && { activity }) }, updated_at: new Date().toISOString() }));
    },
    async getActivityGoals() {
      const r = check(await db.from("sales_goals").select("data").eq("owner_id", ownerId).maybeSingle());
      return (r?.data as { activity?: ActivityTargets } | undefined)?.activity ?? null;
    },
    async saveActivityGoals(activity) {
      const r = check(await db.from("sales_goals").select("data").eq("owner_id", ownerId).maybeSingle());
      check(await db.from("sales_goals").upsert({ owner_id: ownerId, data: { ...((r?.data as object | undefined) ?? {}), activity }, updated_at: new Date().toISOString() }));
    },
    async getSettings() {
      const t = await getTeam();
      const r = check(await db.from("crm_settings").select("data").eq("scope_id", t?.id ?? ownerId).maybeSingle());
      return (r?.data as Partial<CrmSettings> | undefined) ?? {};
    },
    async saveSettings(data) {
      const t = await getTeam();
      // Les informations de l'entreprise partagent cette ligne : on ne les perd jamais en enregistrant d'autres réglages.
      const s = check(await db.from("crm_settings").select("data").eq("scope_id", t?.id ?? ownerId).maybeSingle());
      const { company, formation } = (s?.data ?? {}) as { company?: DocIssuer; formation?: unknown };
      check(await db.from("crm_settings").upsert({ scope_id: t?.id ?? ownerId, data: { ...(company && { company }), ...(formation ? { formation } : {}), ...data }, updated_at: new Date().toISOString() }));
    },
    // La ligne de réglages propre à la personne, même quand elle fait partie d'une équipe.
    async getTraining() {
      const r = check(await db.from("crm_settings").select("data").eq("scope_id", ownerId).maybeSingle());
      return (r?.data as { formation?: unknown } | undefined)?.formation ?? null;
    },
    async saveTraining(formation) {
      const r = check(await db.from("crm_settings").select("data").eq("scope_id", ownerId).maybeSingle());
      check(await db.from("crm_settings").upsert({ scope_id: ownerId, data: { ...((r?.data as object | undefined) ?? {}), formation }, updated_at: new Date().toISOString() }));
    },
    async countDesigns(since) {
      const res = await db.from("ai_usage").select("id", { count: "exact", head: true }).eq("owner_id", ownerId).gte("created_at", since);
      if (res.error) throw new Error(res.error.message);
      return res.count ?? 0;
    },
    async logDesign(kind) {
      check(await db.from("ai_usage").insert({ owner_id: ownerId, kind }));
    },
    async getBilling() {
      // Membre d'une équipe : l'abonnement et les soldes de son responsable.
      const payer = ((await db.rpc("billing_owner")).data as string | null) ?? ownerId;
      const [plans, packs, sub, lots, ledger, operations, usage] = await Promise.all([
        db.from("billing_plans").select("*").eq("active", true).order("sort"),
        db.from("billing_packs").select("*").eq("active", true).order("sort"),
        db.from("subscriptions").select("*").eq("owner_id", payer).maybeSingle(),
        db.from("credit_lots").select("*").eq("owner_id", payer).order("granted_at", { ascending: false }).limit(500),
        db.from("credit_ledger").select("*").eq("owner_id", payer).not("reason", "in", "(prospect,generation)").order("created_at", { ascending: false }).limit(100),
        db.from("credit_operations").select("id, wallet, label, charged, detail, created_at").eq("owner_id", payer).order("created_at", { ascending: false }).limit(100),
        db.rpc("billing_usage"),
      ]);
      return {
        plans: (check(plans) ?? []).map(toPlan),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        packs: (check(packs) ?? []).map((r: any) => toPack(r)),
        subscription: sub.data ? { planId: sub.data.plan_id, status: sub.data.status, periodStart: sub.data.period_start, periodEnd: sub.data.period_end, cancelAtPeriodEnd: Boolean(sub.data.cancel_at_period_end), modelChoice: sub.data.model_choice ?? null } : null,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        lots: (check(lots) ?? []).map((r: any) => ({ id: r.id, wallet: r.wallet, origin: r.origin, quantity: r.quantity, remaining: r.remaining, grantedAt: r.granted_at, expiresAt: r.expires_at, ref: r.ref })),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ledger: (check(ledger) ?? []).map((r: any) => ({ id: String(r.id), wallet: r.wallet, lotId: r.lot_id, delta: r.delta, reason: r.reason, ref: r.ref, note: r.note ?? null, createdAt: r.created_at })),
        operations: (check(operations) ?? []).map((r) => ({ id: String(r.id), wallet: r.wallet as Wallet, label: r.label as string, charged: r.charged as number, detail: (r.detail ?? {}) as { added?: number; known?: number }, createdAt: r.created_at as string })),
        usage: { prospect: Number(usage.data?.prospect ?? 0), generation: Number(usage.data?.generation ?? 0) },
        payer,
      };
    },
    async consumeCredits(wallet, refs, label) {
      const res = await db.rpc("billing_spend", { p_wallet: wallet, p_refs: refs, p_label: label });
      if (res.error) throw new Error(res.error.message.includes("insufficient_credits") ? "insufficient_credits" : res.error.message);
      return { charged: res.data.charged ?? 0, balance: res.data.balance ?? 0 };
    },
    async ensureDiscovery() {
      const res = await db.rpc("billing_ensure_discovery");
      if (res.error) throw new Error(res.error.message);
    },
    async acceptTerms(version, userAgent) {
      const res = await db.rpc("billing_accept_terms", { p_version: version, p_user_agent: userAgent });
      if (res.error) throw new Error(res.error.message);
    },
    async chooseModel(style) {
      const res = await db.rpc("billing_choose_model", { p_style: style });
      if (res.error) throw new Error(res.error.message);
    },
  };
}

/** Ligne de la table billing_plans (colonnes en snake_case). */
type PlanRow = { id: Plan["id"]; name: string; price_cents: number; currency?: string; prospect_quota: number; generation_quota: number; rollover_months: number; rollover_cap_factor: number | string; features?: Partial<Plan["features"]>; whop_plan_id?: string | null };
/** Pack tel qu'il est lu en base. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const toPack = (r: any): Pack => ({ id: r.id, name: r.name, wallet: r.wallet, quantity: r.quantity, priceCents: r.price_cents, currency: r.currency, validityMonths: r.validity_months, whopPlanId: r.whop_plan_id ?? null });

export const toPlan = (r: PlanRow): Plan => ({
  id: r.id,
  name: r.name,
  priceCents: r.price_cents,
  currency: r.currency ?? "EUR",
  prospectQuota: r.prospect_quota,
  generationQuota: r.generation_quota,
  rolloverMonths: r.rollover_months,
  rolloverCapFactor: Number(r.rollover_cap_factor),
  features: { ...(DEFAULT_PLANS.find((p) => p.id === r.id)?.features ?? DEFAULT_FEATURES), ...(r.features ?? {}) },
  whopPlanId: r.whop_plan_id ?? null,
});

const toSiteRequest = (r: Record<string, unknown>): SiteRequest => ({
  id: r.id as string,
  siteId: r.site_id as string,
  prospectId: r.prospect_id as string,
  mode: (r.mode as string) ?? "contact",
  name: (r.name as string) ?? "",
  contact: (r.contact as string) ?? "",
  lines: Array.isArray(r.lines) ? (r.lines as unknown[]).filter((x): x is string => typeof x === "string") : [],
  mailed: Boolean(r.mailed),
  seenAt: (r.seen_at as string | null) ?? null,
  createdAt: r.created_at as string,
});

/** Écritures publiques d'un site (formulaire, compteur) : elles passent par le serveur, avec la clé des tâches de fond. */
export async function supabaseSubmitRequest(db: SupabaseClient, key: string, slug: string, input: { mode: string; name: string; contact: string; lines: string[] }, mailed: boolean): Promise<boolean> {
  const res = await db.rpc("submit_site_request", { p_key: key, p_slug: slug, p_mode: input.mode, p_name: input.name, p_contact: input.contact, p_lines: input.lines, p_mailed: mailed });
  return !res.error && Boolean(res.data);
}

export async function supabaseSiteLegal(db: SupabaseClient, slug: string): Promise<SiteLegal | null> {
  const rows = check(await db.rpc("site_legal_for", { p_slug: slug })) as { company: string; director: string; siret: string }[] | null;
  const r = rows?.[0];
  return r ? { company: r.company ?? "", director: r.director ?? "", siret: r.siret ?? "" } : null;
}

export async function supabaseCountView(db: SupabaseClient, key: string, slug: string): Promise<void> {
  await db.rpc("count_site_view", { p_key: key, p_slug: slug });
}

export async function supabasePublished(db: SupabaseClient, slug: string): Promise<PublishedSite | null> {
  const rows = check(await db.rpc("get_published_site", { p_slug: slug })) as
    | { slug: string; template: TemplateId; published: SiteContent; published_at: string; live?: boolean; domain?: string | null }[]
    | null;
  const r = rows?.[0];
  return r ? { slug: r.slug, template: r.template, content: r.published, publishedAt: r.published_at, live: Boolean(r.live), domain: r.domain ?? null } : null;
}

export async function supabaseSiteForDomain(db: SupabaseClient, domain: string): Promise<{ slug: string; connected: boolean } | null> {
  const rows = check(await db.rpc("site_for_domain", { p_domain: domain })) as { slug: string; connected: boolean }[] | null;
  const r = rows?.[0];
  return r ? { slug: r.slug, connected: Boolean(r.connected) } : null;
}

export function supabaseDocs(db: SupabaseClient): PublicDocs {
  return {
    async get(token) {
      const rows = check(await db.rpc("get_document", { p_token: token })) as PublicDoc[] | null;
      const r = rows?.[0];
      return r ? { kind: r.kind, number: r.number, status: r.status, data: r.data } : null;
    },
    async accept(token, name) {
      return Boolean(check(await db.rpc("accept_document", { p_token: token, p_name: name })));
    },
  };
}
