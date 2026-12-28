import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { billingAdmin } from "../billing/admin";
import { supabaseEnabled } from "../config";
import { supabaseServer } from "../supabase/server";
import type { Rows, Script, Table } from "./types";
import { placeVars, type Vars } from "./text";

/** Accès au studio. Avec la base, chaque requête part avec la session de la personne : les politiques « studio_*_admin » décident. */
export interface StudioDb {
  list<T extends Table>(t: T): Promise<Rows[T][]>;
  get<T extends Table>(t: T, id: string): Promise<Rows[T] | null>;
  insert<T extends Table>(t: T, row: Record<string, unknown>): Promise<Rows[T]>;
  update<T extends Table>(t: T, id: string, patch: Record<string, unknown>): Promise<Rows[T]>;
  remove(t: Table, id: string): Promise<void>;
  libraryOpen(): Promise<boolean>;
  setLibraryOpen(open: boolean): Promise<void>;
}
export type Access = "ouvert" | "bientot" | "offre";
export interface LibraryItem { id: string; title: string; trade: string; category: string; kind: string; level: string; prospect_type: string; goal: string; outcome: string; main_objection: string; duration_sec: number; steps: number }
export interface Teleprompter { id: string; title: string; trade: string; kind: string; outcome: string; main_objection: string; duration_sec: number; lines: string[]; vars: Omit<Vars, "prospecteur"> }

const isId = (id: string) => /^[0-9a-f-]{36}$/.test(id);

/* ---------- Essai sur ordinateur, sans base ---------- */
/** Rôle joué en local : STUDIO_LOCAL=admin, pro ou starter. Sans effet dès qu'une base est configurée. */
const localRole = () => (supabaseEnabled() ? null : (process.env.STUDIO_LOCAL ?? null));
type LocalData = { [T in Table]: Rows[T][] } & { open: boolean };
const FILE = () => path.join(process.env.DEVANTO_DATA_DIR ?? path.join(process.cwd(), ".data"), "studio.json");
let queue: Promise<unknown> = Promise.resolve();
function local<R>(fn: (d: LocalData) => R, write = false): Promise<R> {
  const run = queue.then(async () => {
    const d = await readFile(FILE(), "utf8").then((s) => JSON.parse(s) as LocalData, (): LocalData => ({ studio_places: [], studio_scripts: [], studio_mockups: [], studio_episodes: [], studio_scenes: [], open: false }));
    const out = fn(d);
    if (write) { await mkdir(path.dirname(FILE()), { recursive: true }); await writeFile(FILE(), JSON.stringify(d)); }
    return out;
  });
  queue = run.catch(() => undefined);
  return run;
}
const rowsOf = (d: LocalData, t: Table) => d[t] as unknown as Record<string, unknown>[];
const localDb: StudioDb = {
  list: (t) => local((d) => [...rowsOf(d, t)] as never),
  get: (t, id) => local((d) => (rowsOf(d, t).find((r) => r.id === id) ?? null) as never),
  insert: (t, row) => local((d) => { const at = new Date().toISOString(); const r = { id: randomUUID(), created_at: at, ...row, updated_at: at }; rowsOf(d, t).push(r); return r as never; }, true),
  update: (t, id, patch) => local((d) => { const r = rowsOf(d, t).find((x) => x.id === id); if (!r) throw new Error("Fiche introuvable"); return Object.assign(r, patch, { updated_at: new Date().toISOString() }) as never; }, true),
  remove: (t, id) => local((d) => { (d as unknown as Record<string, unknown>)[t] = rowsOf(d, t).filter((r) => r.id !== id); }, true),
  libraryOpen: () => local((d) => d.open),
  setLibraryOpen: (open) => local((d) => { d.open = open; }, true),
};

/* ---------- Base ---------- */
type Db = Awaited<ReturnType<typeof supabaseServer>>;
const remote = (db: Db): StudioDb => {
  const ok = <T>(r: { data: T; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data; };
  return {
    list: async (t) => ok(await db.from(t).select("*").order("created_at").limit(2000)) as never,
    get: async (t, id) => (isId(id) ? ok(await db.from(t).select("*").eq("id", id).maybeSingle()) : null) as never,
    insert: async (t, row) => ok(await db.from(t).insert(row).select("*").single()) as never,
    update: async (t, id, patch) => ok(await db.from(t).update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id).select("*").single()) as never,
    remove: async (t, id) => { ok(await db.from(t).delete().eq("id", id)); },
    libraryOpen: async () => (ok(await db.from("studio_settings").select("value").eq("key", "bibliotheque").maybeSingle())?.value as { etat?: string } | undefined)?.etat === "ouvert",
    setLibraryOpen: async (open) => { ok(await db.from("studio_settings").upsert({ key: "bibliotheque", value: { etat: open ? "ouvert" : "bientot" }, updated_at: new Date().toISOString() })); },
  };
};

/** Studio réservé aux administrateurs ; null pour toute autre personne. */
export async function studioAdmin(): Promise<StudioDb | null> {
  if (localRole()) return localRole() === "admin" ? localDb : null;
  const a = await billingAdmin();
  return a ? remote(a.db) : null;
}

const live = (s: Script) => s.status === "publie" && (!s.publish_at || new Date(s.publish_at) <= new Date());

/** Droit de lire la bibliothèque. La réponse vient de la base ; en cas de doute (migration absente, panne), rien ne s'ouvre. */
export async function scriptsAccess(): Promise<Access> {
  if (!supabaseEnabled()) {
    const role = localRole();
    if (role === "admin") return "ouvert";
    if (!(await localDb.libraryOpen())) return "bientot";
    return role === "pro" || role === "business" ? "ouvert" : "offre";
  }
  const { data, error } = await (await supabaseServer()).rpc("scripts_access");
  return error ? "bientot" : data === "ouvert" || data === "offre" ? data : "bientot";
}

export async function scriptLibrary(): Promise<LibraryItem[]> {
  if (!supabaseEnabled()) {
    if ((await scriptsAccess()) !== "ouvert") return [];
    return (await localDb.list("studio_scripts")).filter(live).sort((a, b) => a.sort - b.sort).map((s) => ({ id: s.id, title: s.title, trade: s.trade, category: s.category, kind: s.kind, level: s.level, prospect_type: s.prospect_type, goal: s.goal, outcome: s.outcome, main_objection: s.main_objection, duration_sec: s.duration_sec, steps: s.lines.filter((l) => l.who === "p").length }));
  }
  const { data, error } = await (await supabaseServer()).rpc("script_library");
  return error ? [] : ((data ?? []) as LibraryItem[]);
}

/** Texte du prospecteur seul : les réponses du commerce et les indications de jeu ne quittent jamais le serveur. */
export async function scriptText(id: string): Promise<Teleprompter | null> {
  if (!isId(id)) return null;
  if (!supabaseEnabled()) {
    if ((await scriptsAccess()) !== "ouvert") return null;
    const s = await localDb.get("studio_scripts", id);
    if (!s || !live(s)) return null;
    const { etablissement, contact, nom_gerant, ville } = placeVars(s.place_id ? await localDb.get("studio_places", s.place_id) : null);
    return { id: s.id, title: s.title, trade: s.trade, kind: s.kind, outcome: s.outcome, main_objection: s.main_objection, duration_sec: s.duration_sec, lines: s.lines.filter((l) => l.who === "p").map((l) => l.text), vars: { etablissement, contact, nom_gerant, ville } };
  }
  const { data, error } = await (await supabaseServer()).rpc("script_text", { p_id: id });
  return error ? null : ((data as Teleprompter | null) ?? null);
}
