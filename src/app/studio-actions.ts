"use server";

import { revalidatePath } from "next/cache";
import { userError } from "@/lib/errors";
import { studioAdmin, type StudioDb } from "@/lib/studio/db";
import { SEED_EPISODES, SEED_PLACES, SEED_SCRIPTS } from "@/lib/studio/seed";
import { spoken, unknownVars } from "@/lib/studio/text";
import { fictionEmail, fictionPhone, FIELDS, type Line, type Place, type Rebuttal, type Script, type Table } from "@/lib/studio/types";
import type { SiteContent } from "@/lib/types";

/**
 * Actions du studio de tournage. Le droit d'administrateur est vérifié ici, puis une seconde fois par la base.
 * Rien ici n'écrit dans les prospects, les devis, les factures ou les rappels, et rien n'est envoyé.
 */
type Editable = keyof typeof FIELDS;
const TABLES: Table[] = ["studio_places", "studio_scripts", "studio_mockups", "studio_episodes", "studio_scenes"];

async function admin(): Promise<StudioDb> {
  const db = await studioAdmin();
  if (!db) throw userError("Accès réservé aux administrateurs Websolt.");
  return db;
}
const done = () => { revalidatePath("/app/admin/studio", "layout"); revalidatePath("/app/scripts", "layout"); };
const text = (v: unknown, max: number) => String(v ?? "").replace(/\r/g, "").replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, max);
const uuid = (v: unknown) => (/^[0-9a-f-]{36}$/.test(String(v ?? "")) ? String(v) : null);
const link = (v: unknown, what: string) => {
  const s = text(v, 500);
  if (s && !/^https:\/\/[^\s"'<>]+$/.test(s)) throw userError(`${what} : collez une adresse complète, qui commence par https://`);
  return s;
};

/** Contrôle une fiche d'après la description de ses champs. */
function clean(table: Editable, values: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const f of FIELDS[table]) {
    const v = values[f.key];
    if (f.type === "int") {
      const n = v === "" || v == null ? null : Math.round(Number(v));
      if (n !== null && (!Number.isFinite(n) || n < (f.min ?? 0) || n > (f.max ?? 1e6))) throw userError(`${f.label} : valeur attendue entre ${f.min ?? 0} et ${f.max}.`);
      if (n !== null || !["duration_sec", "sort", "number"].includes(f.key)) out[f.key] = n;
    } else if (f.type === "bool") out[f.key] = v === true;
    else if (f.type === "ref") out[f.key] = uuid(v);
    else if (f.type === "url") out[f.key] = link(v, f.label);
    else if (f.type === "date") out[f.key] = /^20\d{2}-\d{2}-\d{2}$/.test(String(v ?? "")) ? v : null;
    else if (f.type === "datetime") out[f.key] = v && !Number.isNaN(Date.parse(String(v))) ? new Date(String(v)).toISOString() : null;
    else if (f.type === "select") {
      const known = f.options!.some(([k]) => k === (v ?? ""));
      if (known) out[f.key] = v || null;
    } else out[f.key] = text(v, f.max ?? (f.type === "area" ? 6000 : 160));
    if (f.required && (out[f.key] === "" || out[f.key] == null)) throw userError(`${f.label} : ce champ est obligatoire.`);
  }
  return out;
}

const publishable = (lines: Line[]) => {
  if (lines.filter((l) => l.who === "p").length < 3) throw userError("Un script publié doit contenir au moins trois répliques du prospecteur.");
  const bad = unknownVars(lines);
  if (bad.length) throw userError(`Variable inconnue dans les répliques : {${bad[0]}}.`);
};

export async function saveRecord(table: Editable, id: string | null, values: Record<string, unknown>): Promise<{ id: string }> {
  const db = await admin();
  if (!(table in FIELDS)) throw userError("Fiche inconnue.");
  const row = clean(table, values);
  if (table === "studio_places") {
    const p = row as unknown as Place;
    if (!fictionPhone(p.phone)) throw userError("Ce numéro pourrait appartenir à quelqu'un. Utilisez un numéro réservé à la fiction, par exemple 04 65 71 00 00.");
    if (!fictionEmail(p.email)) throw userError("Utilisez une adresse e-mail de démonstration, terminée par .example.");
  }
  if (table === "studio_scripts") {
    if (id && row.parent_id === id) row.parent_id = null;
    if (row.status === "publie") publishable(id ? ((await db.get("studio_scripts", id))?.lines ?? []) : []);
  }
  if (table === "studio_scenes" && row.real_call && !row.consent_note && (row.raw_url || row.edit_url || row.status === "publie")) throw userError("Appel réel : notez l'accord de la personne avant d'ajouter une vidéo ou de publier.");
  const saved = id ? await db.update(table, id, row) : await db.insert(table, { ...row, ...(table === "studio_scripts" && { lines: [], objections: [] }), ...(table === "studio_episodes" && { videos: [] }) });
  done();
  return { id: saved.id };
}

/** Répliques et objections d'un script. */
export async function saveScriptText(id: string, lines: unknown, objections: unknown) {
  const db = await admin();
  const s = await db.get("studio_scripts", id);
  if (!s) throw userError("Script introuvable.");
  const l: Line[] = (Array.isArray(lines) ? lines : []).slice(0, 200).flatMap((x: Partial<Line>) => { const t = text(x?.text, 1200); const play = text(x?.play, 400); return t && (x.who === "p" || x.who === "c" || x.who === "j") ? [{ who: x.who, text: t, ...(play && { play }) }] : []; });
  const o: Rebuttal[] = (Array.isArray(objections) ? objections : []).slice(0, 40).flatMap((x: Partial<Rebuttal>) => { const a = text(x?.objection, 300); return a ? [{ objection: a, reply: text(x?.reply, 1200) }] : []; });
  if (s.status === "publie") publishable(l);
  await db.update("studio_scripts", id, { lines: l, objections: o });
  done();
}

export async function saveVideos(id: string, videos: unknown) {
  const db = await admin();
  const list = (Array.isArray(videos) ? videos : []).slice(0, 20).flatMap((v: { label?: unknown; url?: unknown }) => { const url = link(v?.url, "Vidéo"); return url ? [{ label: text(v?.label, 80) || "Vidéo", url }] : []; });
  await db.update("studio_episodes", id, { videos: list });
  done();
}

export async function setStatus(table: "studio_places" | "studio_scripts", id: string, status: string) {
  const db = await admin();
  const ok = table === "studio_places" ? ["actif", "archive"] : ["brouillon", "preparation", "publie", "archive"];
  if (!ok.includes(status)) throw userError("Statut inconnu.");
  if (status === "publie") publishable((await db.get("studio_scripts", id))?.lines ?? []);
  await db.update(table, id, { status });
  done();
}

/** Copie une fiche. Un script copié repart en brouillon et garde le lien vers l'original (variante). */
export async function duplicateRecord(table: "studio_places" | "studio_scripts" | "studio_episodes" | "studio_scenes", id: string): Promise<{ id: string }> {
  const db = await admin();
  const src = (await db.get(table, id)) as unknown as Record<string, unknown> | null;
  if (!src) throw userError("Fiche introuvable.");
  const copy: Record<string, unknown> = { ...src };
  for (const k of ["id", "seed_key", "created_at", "updated_at"]) delete copy[k];
  const key = table === "studio_places" ? "name" : "title";
  copy[key] = `${String(copy[key]).slice(0, 110)} (copie)`;
  if (table === "studio_scripts") Object.assign(copy, { status: "brouillon", publish_at: null, parent_id: src.parent_id ?? src.id });
  if (table === "studio_episodes") Object.assign(copy, { status: "a_preparer", publish_day: null, videos: [] });
  if (table === "studio_scenes") Object.assign(copy, { status: "a_preparer", raw_url: "", edit_url: "", real_call: false, consent_note: "" });
  const row = await db.insert(table, copy);
  done();
  return { id: row.id };
}

export async function removeRecord(table: Table, id: string) {
  const db = await admin();
  if (!TABLES.includes(table)) throw userError("Fiche inconnue.");
  if (table === "studio_places") {
    const [s, m, e, c] = await Promise.all([db.list("studio_scripts"), db.list("studio_mockups"), db.list("studio_episodes"), db.list("studio_scenes")]);
    const n = [...s, ...m, ...e, ...c].filter((x) => x.place_id === id).length;
    if (n) throw userError(`${n} élément${n > 1 ? "s sont rattachés" : " est rattaché"} à cet établissement. Archivez-le, ou détachez-les d'abord.`);
  }
  await db.remove(table, id);
  done();
}

/** Renomme une catégorie sur tous ses scripts. */
export async function renameCategory(from: string, to: string) {
  const db = await admin();
  const name = text(to, 80);
  if (!name) throw userError("Indiquez le nouveau nom de la catégorie.");
  for (const s of (await db.list("studio_scripts")).filter((x) => x.category === from)) await db.update("studio_scripts", s.id, { category: name });
  done();
}

export async function setLibraryOpen(open: boolean) {
  await (await admin()).setLibraryOpen(open === true);
  done();
}

/** Remet le nom et les coordonnées de la fiche dans la maquette, y compris dans ses textes. */
export async function syncMockup(id: string) {
  const db = await admin();
  const m = await db.get("studio_mockups", id);
  const p = m && (await db.get("studio_places", m.place_id));
  if (!m || !p) throw userError("Maquette introuvable.");
  const swap = (v: unknown): unknown => {
    if (typeof v === "string") return [[m.content.businessName, p.name], [m.content.contact.city, p.city]].reduce((t, [a, b]) => (a && a.length > 2 && b ? t.replaceAll(a, b) : t), v);
    if (Array.isArray(v)) return v.map(swap);
    return v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v;
  };
  const c = m.content;
  const content: SiteContent = { ...c, title: swap(c.title) as string, intro: swap(c.intro) as string, ...(c.words && { words: swap(c.words) as SiteContent["words"] }), ...(c.blocks && { blocks: swap(c.blocks) as SiteContent["blocks"] }), ...(c.scene && { scene: swap(c.scene) as SiteContent["scene"] }), businessName: p.name, contact: { phone: p.phone, email: p.email, address: p.address, postalCode: p.postal_code, city: p.city } };
  await db.update("studio_mockups", id, { content });
  done();
}

/** Ajoute les contenus de départ absents. Un contenu déjà présent, même modifié, n'est jamais réécrit. */
export async function addSeed(): Promise<{ added: number }> {
  const db = await admin();
  let added = 0;
  const known = async <T extends "studio_places" | "studio_scripts" | "studio_episodes">(t: T) => new Map((await db.list(t)).map((r) => [(r as unknown as { seed_key?: string }).seed_key, r.id]));
  // Par paquets : une centaine de fiches, sans enchaîner les allers-retours un par un.
  const each = async <T,>(list: T[], fn: (x: T) => Promise<unknown>) => { for (let i = 0; i < list.length; i += 10) added += (await Promise.all(list.slice(i, i + 10).map(fn))).length; };
  const places = await known("studio_places");
  await each(SEED_PLACES.filter((p) => !places.has(p.seed_key)), async (p) => places.set(p.seed_key, (await db.insert("studio_places", { status: "actif", ...p })).id));
  const scripts = await known("studio_scripts");
  await each(SEED_SCRIPTS.filter((s) => !scripts.has(s.seed_key)), async ({ place, ...s }) => scripts.set(s.seed_key, (await db.insert("studio_scripts", { status: "preparation", ...s, place_id: places.get(place), parent_id: null, publish_at: null, duration_sec: Math.round((spoken(s.lines as Script["lines"]) * 1.25) / 5) * 5 })).id));
  const episodes = await known("studio_episodes");
  await each(SEED_EPISODES.filter((e) => !episodes.has(e.seed_key)), ({ place, script, ...e }) => db.insert("studio_episodes", { notes: "", status: "a_preparer", publish_day: null, mockup_id: null, videos: [], ...e, place_id: place ? places.get(place) : null, script_id: script ? scripts.get(script) : null }));
  done();
  return { added };
}
