import { pageOf } from "../prospect-page";
import { needsSiteCheck } from "../site-check";
import "server-only";
import { consumeLocal, DEFAULT_PACKS, usedSince, walletBalance, type CreditLot, type CreditOperation, type LedgerEntry, type Subscription } from "../billing/engine";
import { DEFAULT_PLANS } from "../billing/plans";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { docNumber } from "../documents";
import { sameEstablishment, siretOf, type DedupFields } from "../prospect-scope";
import { sortDemos } from "./sort-demos";
import { rankSuggestions } from "../suggest";
import type { SiteLegal, SiteRequest, SiteViews, Business, CrmSettings, Doc, DocIssuer, NewProspect, Prospect, PublishedSite, Reminder, SalesGoals, Site, Watch } from "../types";
import type { CalendarEvent } from "../calendar";
import type { ActivityTargets } from "../calendar-stats";
import { prospectRef, type PublicDocs, type Repo } from "./types";

/**
 * Stockage local (fichier JSON) utilisé quand Supabase n'est pas configuré.
 * Pratique pour essayer l'application en local ; en production, configurez Supabase.
 */

interface Workspace {
  prospects: Prospect[];
  discoveries?: { b: Business; label: string; firstSeen: string; checkedAt: string }[];
  sites: Site[];
  documents?: Doc[];
  issuer?: DocIssuer;
  goals?: SalesGoals;
  designs?: string[];
  reminders?: Reminder[];
  events?: (CalendarEvent & { sourceKey: string | null })[];
  activityGoals?: ActivityTargets;
  settings?: Partial<CrmSettings>;
  training?: unknown;
  watches?: (Watch & { known: string[] })[];
  requests?: SiteRequest[];
  legal?: Record<string, SiteLegal>;
  views?: Record<string, SiteViews>;
  billing?: { lots: CreditLot[]; ledger: LedgerEntry[]; operations?: CreditOperation[]; subscription?: Subscription | null; accepted?: { version: string; at: string; userAgent: string }[] };
}
interface DB {
  workspaces: Record<string, Workspace>;
}

const DIR = process.env.DEVANTO_DATA_DIR ?? (process.env.VERCEL ? "/tmp/devanto" : path.join(process.cwd(), ".data"));
const FILE = path.join(DIR, "devanto.json");

let queue: Promise<unknown> = Promise.resolve();

async function load(): Promise<DB> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as DB;
  } catch {
    return { workspaces: {} };
  }
}

async function save(db: DB) {
  await mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(db));
  await rename(tmp, FILE);
}

/** Exécute une opération en série pour éviter les écritures concurrentes. */
function tx<T>(fn: (db: DB) => T | Promise<T>, write = false): Promise<T> {
  const run = queue.then(async () => {
    const db = await load();
    const out = await fn(db);
    if (write) await save(db);
    return out;
  });
  queue = run.catch(() => undefined);
  return run;
}

const now = () => new Date().toISOString();
const dedupOf = (p: Pick<Prospect, "externalId" | "name" | "address" | "postalCode" | "lat" | "lng"> & { siret?: string | null }): DedupFields => ({
  externalId: p.externalId, siret: p.siret ?? siretOf(p.externalId), name: p.name, address: p.address, postalCode: p.postalCode, lat: p.lat, lng: p.lng,
});
/** Prospect existant qui désigne le même établissement (une fiche réelle n'est jamais confondue avec une fiche de démonstration). */
const twinIn = (list: Prospect[], input: NewProspect) => list.find((p) => p.fictitious === Boolean(input.fictitious) && sameEstablishment(dedupOf(p), dedupOf(input)));

/** Supprime tout l'espace d'un utilisateur (suppression de compte). */
export function deleteLocalWorkspace(ownerId: string): Promise<void> {
  return tx((db) => {
    delete db.workspaces[ownerId];
  }, true);
}

export function localRepo(ownerId: string): Repo {
  const ws = (db: DB) => (db.workspaces[ownerId] ??= { prospects: [], sites: [] });
  const must = <T>(x: T | undefined, what: string): T => {
    if (!x) throw new Error(`${what} introuvable`);
    return x;
  };
  return {
    getTeam: async () => null,
    listProspects: () => tx((db) => [...ws(db).prospects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))),
    pageProspects: (query) => tx((db) => pageOf(ws(db).prospects, ws(db).sites, query)),
    suggestProspects: (query, limit = 10) => tx((db) => rankSuggestions(ws(db).prospects, query, limit).map((p) => ({ id: p.id, name: p.name, city: p.city, activity: p.activity }))),
    navSummary: ({ member, google, today }) =>
      tx((db) => {
        const all = ws(db).prospects;
        const mine = member ? all.filter((p) => p.assignedTo === member) : all;
        const open = mine.filter((p) => p.status !== "client" && p.status !== "pas_interesse");
        return {
          open: open.length,
          clients: all.filter((p) => p.status === "client").length,
          due: open.filter((p) => p.followUpDate && p.followUpDate <= today).length,
          siteCheck: mine.filter((p) => needsSiteCheck(p, google)).map((p) => p.id),
        };
      }),
    getProspect: (id) => tx((db) => ws(db).prospects.find((p) => p.id === id) ?? null),
    setProspectGeo: (list) =>
      tx((db) => {
        const w = ws(db);
        for (const u of list) {
          const p = w.prospects.find((x) => x.id === u.id);
          if (!p) continue;
          p.geo = u.geo;
          if (u.siret !== undefined) p.siret = u.siret;
        }
      }, true),
    upsertDiscoveries: (list, label) =>
      tx((db) => {
        const w = ws(db);
        const all = (w.discoveries ??= []);
        const at = now();
        let added = 0;
        for (const b of list) {
          const hit = all.find((d) => d.b.externalId === b.externalId);
          if (hit) Object.assign(hit, { b, checkedAt: at });
          else {
            all.push({ b, label, firstSeen: at, checkedAt: at });
            added++;
          }
        }
        return { added, total: list.length };
      }, true),
    listDiscoveries: (f) =>
      tx((db) => {
        const all = (ws(db).discoveries ?? [])
          .filter((d) => (d.b.countryCode ?? "fr") === f.country && (!f.activities?.length || f.activities.includes(d.b.activity)) && (!f.trade || d.b.trade === f.trade))
          .sort((a, b) => b.firstSeen.localeCompare(a.firstSeen) || a.b.externalId.localeCompare(b.b.externalId));
        return { items: all.slice(f.offset, f.offset + f.limit).map((d) => d.b), total: all.length };
      }),
    discoveryStats: () =>
      tx((db) => {
        const all = (ws(db).discoveries ?? []).filter((d) => (d.b.countryCode ?? "fr") === "fr");
        return { france: all.length, updatedAt: all.reduce<string | null>((m, d) => (!m || d.checkedAt > m ? d.checkedAt : m), null) };
      }),
    createProspect: (input) =>
      tx((db) => {
        const w = ws(db);
        const existing = (input.externalId && w.prospects.find((p) => p.externalId === input.externalId)) || twinIn(w.prospects, input);
        if (existing) return existing;
        const p: Prospect = { ...input, siret: input.siret ?? siretOf(input.externalId), geo: input.geo ?? null, id: randomUUID(), status: "nouveau", notes: input.notes ?? "", priority: input.priority ?? "moyenne", contactName: input.contactName ?? null, email: input.email ?? null, zone: input.zone ?? null, nextType: null, nextTime: null, nextPlace: null, calls: [], presence: input.presence ?? {}, followUpDate: null, message: null, assignedTo: null, domain: null, domainStatus: "aucun", domainInfo: {}, activatedAt: null, createdAt: now(), updatedAt: now() };
        w.prospects.push(p);
        return p;
      }, true),
    updateProspect: (id, patch) =>
      tx((db) => {
        const p = must(ws(db).prospects.find((x) => x.id === id), "Prospect");
        Object.assign(p, patch, { updatedAt: now() });
        return p;
      }, true),
    setDomain: (id, patch) =>
      tx((db) => {
        const p = must(ws(db).prospects.find((x) => x.id === id), "Prospect");
        // Comme l'index unique de la base : un domaine ne sert qu'un seul site, tous espaces confondus.
        if (patch.domain && Object.values(db.workspaces).some((w) => w.prospects.some((x) => x.id !== id && x.domain === patch.domain))) {
          throw new Error("duplicate key value violates unique constraint prospects_domain_idx");
        }
        Object.assign(p, patch);
        return p;
      }, true),
    deleteProspect: (id) =>
      tx((db) => {
        const w = ws(db);
        w.prospects = w.prospects.filter((p) => p.id !== id);
        w.sites = w.sites.filter((s) => s.prospectId !== id);
      }, true),
    listSites: () => tx((db) => ws(db).sites),
    getSite: (id) => tx((db) => ws(db).sites.find((s) => s.id === id) ?? null),
    getSiteForProspect: (pid) => tx((db) => sortDemos(ws(db).sites.filter((s) => s.prospectId === pid))[0] ?? null),
    listSitesForProspect: (pid) => tx((db) => sortDemos(ws(db).sites.filter((s) => s.prospectId === pid))),
    listSiteRequests: (pid) => tx((db) => [...(ws(db).requests ?? [])].filter((r) => !pid || r.prospectId === pid).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 200)),
    markSiteRequestsSeen: (pid) =>
      tx((db) => {
        for (const r of ws(db).requests ?? []) if (r.prospectId === pid && !r.seenAt) r.seenAt = now();
      }, true),
    deleteSiteRequest: (id) =>
      tx((db) => {
        const w = ws(db);
        w.requests = (w.requests ?? []).filter((r) => r.id !== id);
      }, true),
    getSiteLegal: (pid) => tx((db) => ws(db).legal?.[pid] ?? null),
    saveSiteLegal: (pid, data) =>
      tx((db) => {
        (ws(db).legal ??= {})[pid] = data;
      }, true),
    listSiteViews: () => tx((db) => Object.values(ws(db).views ?? {})),
    deleteSite: (id) =>
      tx((db) => {
        const w = ws(db);
        w.sites = w.sites.filter((s) => s.id !== id);
      }, true),
    createSite: (input) =>
      tx((db) => {
        const w = ws(db);
        const s: Site = { ...input, id: randomUUID(), published: null, publishedAt: null, createdAt: now(), updatedAt: now() };
        w.sites.push(s);
        return s;
      }, true),
    updateSite: (id, patch) =>
      tx((db) => {
        const s = must(ws(db).sites.find((x) => x.id === id), "Site");
        Object.assign(s, patch, { updatedAt: now() });
        return s;
      }, true),
    listDocuments: () => tx((db) => [...(ws(db).documents ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))),
    getDocument: (id) => tx((db) => (ws(db).documents ?? []).find((d) => d.id === id) ?? null),
    createDocument: (input) =>
      tx((db) => {
        const w = ws(db);
        const docs = (w.documents ??= []);
        const year = Number(input.data.issuedAt.slice(0, 4));
        const prefix = docNumber(input.kind, year, 0).slice(0, -4);
        const seq = Math.max(0, ...docs.filter((d) => d.number.startsWith(prefix)).map((d) => Number(d.number.slice(-4)))) + 1;
        const d: Doc = {
          id: randomUUID(),
          prospectId: input.prospectId,
          kind: input.kind,
          number: docNumber(input.kind, year, seq),
          status: "brouillon",
          token: randomBytes(18).toString("base64url"),
          data: input.data,
          total: input.total,
          createdAt: now(),
          updatedAt: now(),
        };
        docs.push(d);
        return d;
      }, true),
    updateDocument: (id, patch) =>
      tx((db) => {
        const d = must((ws(db).documents ?? []).find((x) => x.id === id), "Document");
        Object.assign(d, patch, { updatedAt: now() });
        return d;
      }, true),
    deleteDocument: (id) =>
      tx((db) => {
        const w = ws(db);
        w.documents = (w.documents ?? []).filter((d) => d.id !== id);
      }, true),
    getIssuer: () => tx((db) => ws(db).issuer ?? null),
    createProspects: (list, opts) =>
      tx((db) => {
        const w = ws(db);
        const b = (w.billing ??= { lots: [], ledger: [] });
        const ids: Record<string, string> = {};
        const created: string[] = [];
        const refs: string[] = [];
        let added = 0;
        let skipped = 0;
        const paid = (ref: string) => b.ledger.some((e) => e.reason === "prospect" && e.ref === ref && e.delta < 0);
        const fresh: Prospect[] = [];
        for (const input of list) {
          const all = [...w.prospects, ...fresh];
          const existing = (input.externalId ? all.find((p) => p.externalId === input.externalId) : undefined) ?? twinIn(all, input);
          if (existing) {
            if (input.externalId) ids[input.externalId] = existing.id;
            // Un prospect déjà connu prend la zone de la recherche s'il n'en avait pas.
            if (!existing.zone && input.zone) existing.zone = input.zone;
            continue;
          }
          const ref = prospectRef({ siret: input.siret ?? siretOf(input.externalId), externalId: input.externalId });
          if (!paid(ref)) {
            if (opts?.maxNew != null && refs.length >= opts.maxNew) {
              skipped++;
              continue;
            }
            refs.push(ref);
          }
          const p: Prospect = {
            ...input, siret: input.siret ?? siretOf(input.externalId), geo: input.geo ?? null, id: randomUUID(), status: "nouveau", notes: input.notes ?? "", priority: input.priority ?? "moyenne", contactName: input.contactName ?? null,
            email: input.email ?? null, zone: input.zone ?? null, nextType: null, nextTime: null, nextPlace: null, calls: [], presence: input.presence ?? {},
            followUpDate: null, message: null, assignedTo: null, domain: null, domainStatus: "aucun", domainInfo: {}, activatedAt: null, createdAt: now(), updatedAt: now(),
          };
          fresh.push(p);
          if (input.externalId) ids[input.externalId] = p.id;
          created.push(p.id);
          added++;
        }
        let charged = 0;
        if (opts?.charge && refs.length) {
          const out = consumeLocal(b, "prospect", "prospect", refs, () => randomUUID());
          if (!out) throw new Error("insufficient_credits");
          b.lots = out.lots;
          b.ledger = out.ledger;
          charged = out.charged;
        }
        w.prospects.push(...fresh);
        if (opts?.charge && added) (b.operations ??= []).push({ id: randomUUID(), wallet: "prospect", label: opts.charge.label, charged, detail: { added, known: list.length - added - skipped }, createdAt: now() });
        return { ids, added, created, skipped, charged };
      }, true),
    quoteProspects: (list) =>
      tx((db) => {
        const w = ws(db);
        const seen: NewProspect[] = [];
        let cost = 0;
        for (const input of list) {
          if ((input.externalId && (w.prospects.some((p) => p.externalId === input.externalId) || seen.some((p) => p.externalId === input.externalId))) || twinIn(w.prospects, input)) continue;
          seen.push(input);
          const ref = prospectRef({ siret: input.siret ?? siretOf(input.externalId), externalId: input.externalId });
          if (!w.billing?.ledger.some((e) => e.reason === "prospect" && e.ref === ref && e.delta < 0)) cost++;
        }
        return { fresh: seen.length, known: list.length - seen.length, cost };
      }),
    listWatches: () => tx((db) => (ws(db).watches ?? []).map((x) => ({ id: x.id, label: x.label, params: x.params, fresh: x.fresh, lastRun: x.lastRun, createdAt: x.createdAt }))),
    getWatchKnown: (id) => tx((db) => (ws(db).watches ?? []).find((x) => x.id === id)?.known ?? []),
    createWatch: (input) =>
      tx((db) => {
        const out: Watch = { id: randomUUID(), label: input.label, params: input.params, fresh: [], lastRun: now(), createdAt: now() };
        (ws(db).watches ??= []).push({ ...out, known: input.known });
        return out;
      }, true),
    updateWatch: (id, patch) =>
      tx((db) => {
        const x = (ws(db).watches ?? []).find((y) => y.id === id);
        if (x) Object.assign(x, patch);
      }, true),
    deleteWatch: (id) =>
      tx((db) => {
        const w = ws(db);
        w.watches = (w.watches ?? []).filter((x) => x.id !== id);
      }, true),
    listReminders: () => tx((db) => [...(ws(db).reminders ?? [])].sort((a, b) => a.dueAt.localeCompare(b.dueAt))),
    createReminder: (input) =>
      tx((db) => {
        const list = (ws(db).reminders ??= []);
        if (input.autoKey && list.some((r) => r.autoKey === input.autoKey)) return null;
        const r: Reminder = { ...input, autoKey: input.autoKey ?? null, id: randomUUID(), done: false, doneAt: null, createdAt: now() };
        list.push(r);
        return r;
      }, true),
    updateReminder: (id, patch) =>
      tx((db) => {
        const r = (ws(db).reminders ?? []).find((x) => x.id === id);
        if (!r) return;
        if (patch.done !== undefined) Object.assign(r, { done: patch.done, doneAt: patch.done ? now() : null });
        if (patch.dueAt !== undefined) r.dueAt = patch.dueAt;
      }, true),
    deleteReminder: (id) =>
      tx((db) => {
        const w = ws(db);
        w.reminders = (w.reminders ?? []).filter((r) => r.id !== id);
      }, true),
    listEvents: (range) =>
      tx((db) =>
        (ws(db).events ?? [])
          .filter((e) => !range || (e.day <= range.to && (e.repeat !== "aucune" || (e.endDay ?? e.day) >= range.from)))
          .sort((x, y) => x.day.localeCompare(y.day)),
      ),
    getEvent: (id) => tx((db) => (ws(db).events ?? []).find((e) => e.id === id) ?? null),
    createEvent: (input) =>
      tx((db) => {
        const list = (ws(db).events ??= []);
        if (input.sourceKey && list.some((e) => e.sourceKey === input.sourceKey)) return null;
        const e = { ...input, sourceKey: input.sourceKey ?? null, id: randomUUID(), ownerId, teamId: null, skipped: [], doneDays: [], result: "", doneAt: null, moved: 0, createdAt: now() };
        list.push(e);
        return e;
      }, true),
    updateEvent: (id, patch) =>
      tx((db) => {
        const e = (ws(db).events ?? []).find((x) => x.id === id);
        if (!e) return null;
        const moved = (patch.day !== undefined && patch.day !== e.day) || (patch.startMin !== undefined && patch.startMin !== e.startMin);
        Object.assign(e, Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)));
        if (moved) e.moved += 1;
        e.doneAt = e.status === "termine" ? e.doneAt ?? now() : null;
        return e;
      }, true),
    deleteEvent: (id) =>
      tx((db) => {
        const w = ws(db);
        w.events = (w.events ?? []).filter((e) => e.id !== id);
      }, true),
    getGoals: () => tx((db) => ws(db).goals ?? null),
    saveGoals: (data) =>
      tx((db) => {
        ws(db).goals = data;
      }, true),
    getActivityGoals: () => tx((db) => ws(db).activityGoals ?? null),
    saveActivityGoals: (data) =>
      tx((db) => {
        ws(db).activityGoals = data;
      }, true),
    getSettings: () => tx((db) => ws(db).settings ?? {}),
    saveSettings: (data) =>
      tx((db) => {
        ws(db).settings = data;
      }, true),
    getTraining: () => tx((db) => ws(db).training ?? null),
    saveTraining: (data) =>
      tx((db) => {
        ws(db).training = data;
      }, true),
    getBilling: () =>
      tx((db) => {
        const b = ws(db).billing;
        const since = b?.subscription?.periodStart ?? null;
        return {
          plans: DEFAULT_PLANS, packs: DEFAULT_PACKS, subscription: b?.subscription ?? null, lots: b?.lots ?? [],
          ledger: (b?.ledger ?? []).filter((e) => e.reason !== "prospect" && e.reason !== "generation").reverse(),
          operations: [...(b?.operations ?? [])].reverse(),
          usage: { prospect: usedSince(b?.ledger ?? [], "prospect", since), generation: usedSince(b?.ledger ?? [], "generation", since) },
          payer: null,
        };
      }),
    consumeCredits: (wallet, refs, label) =>
      tx((db) => {
        const b = (ws(db).billing ??= { lots: [], ledger: [] });
        const out = consumeLocal(b, wallet, wallet, refs, () => randomUUID());
        if (!out) throw new Error("insufficient_credits");
        b.lots = out.lots;
        b.ledger = out.ledger;
        (b.operations ??= []).push({ id: randomUUID(), wallet, label, charged: out.charged, detail: {}, createdAt: now() });
        return { charged: out.charged, balance: walletBalance(b.lots, wallet).total };
      }, true),
    ensureDiscovery: () =>
      tx((db) => {
        const b = (ws(db).billing ??= { lots: [], ledger: [] });
        if (b.subscription || b.lots.some((l) => l.origin === "discovery")) return;
        const plan = DEFAULT_PLANS[0];
        if (plan.prospectQuota + plan.generationQuota <= 0) return;
        for (const [wallet, qty] of [["prospect", plan.prospectQuota], ["generation", plan.generationQuota]] as const) {
          const lot: CreditLot = { id: randomUUID(), wallet, origin: "discovery", quantity: qty, remaining: qty, grantedAt: now(), expiresAt: null, ref: `discovery:${wallet}` };
          b.lots.push(lot);
          b.ledger.push({ id: randomUUID(), wallet, lotId: lot.id, delta: qty, reason: "decouverte", ref: lot.ref, note: null, createdAt: now() });
        }
      }, true),
    acceptTerms: (version, userAgent) =>
      tx((db) => {
        const b = (ws(db).billing ??= { lots: [], ledger: [] });
        if (!(b.accepted ??= []).some((a) => a.version === version)) b.accepted.push({ version, at: now(), userAgent: userAgent.slice(0, 300) });
      }, true),
    chooseModel: (style) =>
      tx((db) => {
        const sub = ws(db).billing?.subscription;
        if (sub && !sub.modelChoice) sub.modelChoice = style;
      }, true),
    countDesigns: (since) => tx((db) => (ws(db).designs ?? []).filter((d) => d >= since).length),
    logDesign: () =>
      tx((db) => {
        (ws(db).designs ??= []).push(now());
      }, true),
    saveIssuer: (data) =>
      tx((db) => {
        ws(db).issuer = data;
      }, true),
  };
}

export const localDocs: PublicDocs = {
  get: (token) =>
    tx((db) => {
      for (const w of Object.values(db.workspaces)) {
        const d = (w.documents ?? []).find((x) => x.token === token);
        if (d) return { kind: d.kind, number: d.number, status: d.status, data: d.data };
      }
      return null;
    }),
  accept: (token, name) =>
    tx((db) => {
      for (const w of Object.values(db.workspaces)) {
        const d = (w.documents ?? []).find((x) => x.token === token);
        if (d && d.kind === "devis" && (d.status === "brouillon" || d.status === "envoye") && name.trim().length >= 2) {
          d.status = "accepte";
          d.data = { ...d.data, acceptedBy: name.trim().slice(0, 80), acceptedAt: now().slice(0, 10) };
          d.updatedAt = now();
          return true;
        }
      }
      return false;
    }, true),
};

/** Espace et site « en ligne » qui répondent à cette adresse (site principal d'un client activé, jamais un commerce fictif). */
function liveSite(db: DB, slug: string) {
  for (const w of Object.values(db.workspaces)) {
    const s = w.sites.find((x) => x.slug === slug && x.published);
    if (!s?.published) continue;
    const p = w.prospects.find((x) => x.id === s.prospectId);
    const primary = sortDemos(w.sites.filter((x) => x.prospectId === s.prospectId))[0]?.id === s.id;
    const live = primary && Boolean((p?.status === "client" && p.activatedAt) || p?.domainInfo?.connectedAt);
    return { w, s, p, live: live && !s.published.fictitious };
  }
  return null;
}

export function localSubmitRequest(slug: string, input: { mode: string; name: string; contact: string; lines: string[] }, mailed: boolean): Promise<boolean> {
  return tx((db) => {
    const hit = liveSite(db, slug);
    if (!hit?.live) return false;
    (hit.w.requests ??= []).push({ id: randomUUID(), siteId: hit.s.id, prospectId: hit.s.prospectId, ...input, mailed, seenAt: null, createdAt: now() });
    return true;
  }, true);
}

export function localSiteLegal(slug: string): Promise<SiteLegal | null> {
  return tx((db) => {
    const hit = liveSite(db, slug);
    if (!hit?.live) return null;
    const l = hit.w.legal?.[hit.s.prospectId];
    return { company: l?.company ?? "", director: l?.director ?? "", siret: l?.siret || hit.p?.siret || "" };
  });
}

export function localCountView(slug: string): Promise<void> {
  return tx((db) => {
    for (const w of Object.values(db.workspaces)) {
      const s = w.sites.find((x) => x.slug === slug && x.published);
      if (!s) continue;
      const v = ((w.views ??= {})[s.id] ??= { siteId: s.id, views: 0, firstAt: now(), lastAt: now() });
      v.views += 1;
      v.lastAt = now();
      return;
    }
  }, true);
}

export async function localPublished(slug: string): Promise<PublishedSite | null> {
  return tx((db) => {
    for (const w of Object.values(db.workspaces)) {
      const s = w.sites.find((x) => x.slug === slug && x.published);
      if (s?.published && s.publishedAt) {
        const p = w.prospects.find((x) => x.id === s.prospectId);
        // Seule la démo principale (publiée le plus récemment) est le site « en ligne » du commerce.
        const primary = sortDemos(w.sites.filter((x) => x.prospectId === s.prospectId))[0]?.id === s.id;
        const connected = primary && p?.domainStatus === "connecte";
        return { slug: s.slug, template: s.template, content: s.published, publishedAt: s.publishedAt, live: primary && Boolean((p?.status === "client" && p.activatedAt) || p?.domainInfo?.connectedAt), domain: connected ? p.domain : null };
      }
    }
    return null;
  });
}

const SERVED: string[] = ["en_attente", "dns", "verification", "connecte", "action"];

export async function localSiteForDomain(domain: string): Promise<{ slug: string; connected: boolean } | null> {
  return tx((db) => {
    for (const w of Object.values(db.workspaces)) {
      const p = w.prospects.find((x) => x.domain === domain && SERVED.includes(x.domainStatus));
      const s = p && sortDemos(w.sites.filter((x) => x.prospectId === p.id && x.published))[0];
      if (p && s) return { slug: s.slug, connected: p.domainStatus === "connecte" };
    }
    return null;
  });
}
