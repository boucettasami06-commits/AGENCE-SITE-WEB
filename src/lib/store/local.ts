import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Prospect, PublishedSite, Site } from "../types";
import type { Repo } from "./types";

/**
 * Stockage local (fichier JSON) utilisé quand Supabase n'est pas configuré.
 * Pratique pour essayer l'application en local ; en production, configurez Supabase.
 */

interface Workspace {
  prospects: Prospect[];
  sites: Site[];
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

export function localRepo(ownerId: string): Repo {
  const ws = (db: DB) => (db.workspaces[ownerId] ??= { prospects: [], sites: [] });
  const must = <T>(x: T | undefined, what: string): T => {
    if (!x) throw new Error(`${what} introuvable`);
    return x;
  };
  return {
    getTeam: async () => null,
    listProspects: () => tx((db) => [...ws(db).prospects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))),
    getProspect: (id) => tx((db) => ws(db).prospects.find((p) => p.id === id) ?? null),
    createProspect: (input) =>
      tx((db) => {
        const w = ws(db);
        const existing = input.externalId && w.prospects.find((p) => p.externalId === input.externalId);
        if (existing) return existing;
        const p: Prospect = { ...input, id: randomUUID(), status: "a_contacter", notes: "", followUpDate: null, message: null, assignedTo: null, domain: null, domainStatus: "aucun", activatedAt: null, createdAt: now(), updatedAt: now() };
        w.prospects.push(p);
        return p;
      }, true),
    updateProspect: (id, patch) =>
      tx((db) => {
        const p = must(ws(db).prospects.find((x) => x.id === id), "Prospect");
        Object.assign(p, patch, { updatedAt: now() });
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
    getSiteForProspect: (pid) => tx((db) => ws(db).sites.find((s) => s.prospectId === pid) ?? null),
    createSite: (input) =>
      tx((db) => {
        const w = ws(db);
        const existing = w.sites.find((s) => s.prospectId === input.prospectId);
        if (existing) return existing;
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
  };
}

export async function localPublished(slug: string): Promise<PublishedSite | null> {
  return tx((db) => {
    for (const w of Object.values(db.workspaces)) {
      const s = w.sites.find((x) => x.slug === slug && x.published);
      if (s?.published && s.publishedAt) {
        const p = w.prospects.find((x) => x.id === s.prospectId);
        return { slug: s.slug, template: s.template, content: s.published, publishedAt: s.publishedAt, live: Boolean(p?.status === "client" && p.activatedAt), domain: null };
      }
    }
    return null;
  });
}
