import "server-only";
import { lookup } from "node:dns/promises";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { colorsOf, mergePages, parsePage, pickPages, type ParsedPage } from "../sites/import-parse";
import type { SiteImport } from "../sites/import-plan";
import { safeUrl } from "./site-reader";

/**
 * Exploration d'un site public pour en importer le contenu : l'accueil, puis ses pages utiles (présentation,
 * prestations, tarifs, galerie, contact, questions, mentions légales), huit pages au plus.
 * Chaque adresse est vérifiée avant d'être lue (jamais un réseau interne, jamais un autre protocole que http/https),
 * chaque redirection aussi. Le fichier robots.txt du site est respecté. Rien n'est contourné : une page protégée
 * ou réservée aux membres n'est pas lue.
 */

export type FailReason = "adresse" | "introuvable" | "protege" | "erreur" | "format" | "delai" | "robots";
export type PageResult = { ok: true; html: string; url: string } | { ok: false; reason: FailReason; status?: number };

export interface CrawlIO {
  page(url: string): Promise<PageResult>;
  /** Petit fichier texte du site (robots.txt, feuille de style) ; null s'il n'est pas lisible. */
  text(url: string, max: number): Promise<string | null>;
  /** Fichier binaire du site (une photo) ; null s'il est illisible ou trop lourd. */
  bytes(url: string, max: number): Promise<Uint8Array | null>;
}

export const FAIL_TEXT: Record<FailReason, string> = {
  adresse: "Cette adresse n'est pas celle d'un site public. Vérifiez-la (par exemple www.exemple.fr).",
  introuvable: "Ce site est introuvable : l'adresse ne répond pas ou la page n'existe plus.",
  protege: "Ce site refuse la lecture automatique ou demande une connexion : son contenu n'a pas été lu.",
  erreur: "Ce site est en panne pour le moment (erreur de son serveur). Réessayez plus tard.",
  format: "Cette adresse ne mène pas à une page de site (fichier ou format non lisible).",
  delai: "Ce site met trop de temps à répondre. Réessayez plus tard.",
  robots: "Ce site demande aux robots de ne pas le lire (fichier robots.txt) : l'analyse n'a pas été faite.",
};

const AGENT = "Mozilla/5.0 (compatible; WebsoltImport/1.0; +https://websolt.app)";

async function body(res: Response, max: number): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < max) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  await reader.cancel().catch(() => undefined);
  const bytes = Buffer.concat(chunks);
  // Anciens sites en ISO-8859-1 ou Windows-1252 : l'encodage annoncé est respecté.
  const head = bytes.subarray(0, 2000).toString("latin1");
  const charset = (/charset\s*=\s*["']?([\w-]+)/i.exec(res.headers.get("content-type") ?? "")?.[1] ?? /<meta[^>]+charset\s*=\s*["']?([\w-]+)/i.exec(head)?.[1] ?? "utf-8").toLowerCase();
  try {
    return new TextDecoder(charset, { fatal: false }).decode(bytes);
  } catch {
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  }
}

/** L'adresse est bien écrite mais son nom de domaine n'existe pas (faute de frappe, site fermé) : « introuvable », pas « adresse refusée ». */
async function unknownHost(raw: string): Promise<boolean> {
  try {
    const text = raw.trim();
    const u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(u.hostname) || /\.(local|internal|lan|home|localhost)$/i.test(u.hostname)) return false;
    await lookup(u.hostname);
    return false;
  } catch {
    // Nom bien écrit mais que l'annuaire d'Internet ne connaît pas (quel que soit le code d'erreur renvoyé).
    return true;
  }
}

/** Lecture par le réseau : adresse et redirections vérifiées une à une, taille et durée bornées. */
export const netIO: CrawlIO = {
  bytes: async () => null,
  async page(raw) {
    const start = await safeUrl(raw);
    if (!start) return { ok: false, reason: (await unknownHost(raw)) ? "introuvable" : "adresse" };
    let url: URL = start;
    for (let hop = 0; hop < 5; hop++) {
      let res: Response;
      try {
        res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(9000), headers: { "User-Agent": AGENT, Accept: "text/html,application/xhtml+xml", "Accept-Language": "fr-FR,fr;q=0.9" } });
      } catch (e) {
        return { ok: false, reason: (e as Error).name === "TimeoutError" ? "delai" : "introuvable" };
      }
      if (res.status >= 300 && res.status < 400) {
        const next = res.headers.get("location");
        const target: URL | null = next ? await safeUrl(next, url.href) : null;
        await res.body?.cancel().catch(() => undefined);
        if (!target) return { ok: false, reason: "adresse" };
        url = target;
        continue;
      }
      if (res.status === 401 || res.status === 403 || res.status === 429 || res.status === 451) return { ok: false, reason: "protege", status: res.status };
      if (res.status === 404 || res.status === 410) return { ok: false, reason: "introuvable", status: res.status };
      if (!res.ok) return { ok: false, reason: "erreur", status: res.status };
      if (!/html/i.test(res.headers.get("content-type") ?? "html")) return { ok: false, reason: "format" };
      return { ok: true, html: await body(res, 900_000), url: url.href };
    }
    return { ok: false, reason: "introuvable" };
  },
  async text(raw, max) {
    const url = await safeUrl(raw);
    if (!url) return null;
    try {
      const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(5000), headers: { "User-Agent": AGENT } });
      if (!res.ok) return null;
      return await body(res, max);
    } catch {
      return null;
    }
  },
};

async function netBytes(raw: string, max: number): Promise<Uint8Array | null> {
  let url = await safeUrl(raw);
  for (let hop = 0; url && hop < 4; hop++) {
    try {
      const res: Response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(8000), headers: { "User-Agent": AGENT, Accept: "image/*" } });
      if (res.status >= 300 && res.status < 400) {
        const next = res.headers.get("location");
        await res.body?.cancel().catch(() => undefined);
        url = next ? await safeUrl(next, url.href) : null;
        continue;
      }
      if (!res.ok || Number(res.headers.get("content-length") ?? 0) > max) return null;
      const reader = res.body?.getReader();
      if (!reader) return null;
      const chunks: Uint8Array[] = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > max) {
          await reader.cancel().catch(() => undefined);
          return null;
        }
        chunks.push(value);
      }
      return new Uint8Array(Buffer.concat(chunks));
    } catch {
      return null;
    }
  }
  return null;
}
netIO.bytes = netBytes;

/**
 * Lecture dans un dossier de pages d'essai (tests seulement) : « https://hote/chemin » se lit dans dossier/hote/chemin.html.
 * Jamais sur l'hébergement : la variable n'y est pas prise en compte.
 */
export function folderIO(dir: string): CrawlIO {
  const file = (raw: string, ext: string) => {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const clean = (s: string) => s.replace(/[^a-z0-9._-]/gi, "_");
    const parts = u.pathname.split("/").filter(Boolean).map(clean);
    const name = parts.length ? parts.join("__") : "index";
    return { u, path: path.join(dir, clean(u.hostname), name.endsWith(ext) || /\.[a-z]+$/i.test(name) ? name : `${name}${ext}`) };
  };
  return {
    async page(raw) {
      try {
        const { u, path: p } = file(raw, ".html");
        const html = await readFile(p, "utf8");
        const status = /^<!--\s*status:(\d{3})\s*-->/.exec(html)?.[1];
        if (status === "403") return { ok: false, reason: "protege", status: 403 };
        if (status === "500") return { ok: false, reason: "erreur", status: 500 };
        return { ok: true, html, url: u.href };
      } catch {
        return { ok: false, reason: "introuvable" };
      }
    },
    async text(raw) {
      try {
        return await readFile(file(raw, "").path, "utf8");
      } catch {
        return null;
      }
    },
    async bytes(raw, max) {
      try {
        const data = await readFile(file(raw, "").path);
        return data.length <= max ? new Uint8Array(data) : null;
      } catch {
        return null;
      }
    },
  };
}

/** Le lecteur à utiliser : le réseau, sauf hors hébergement quand un dossier de pages d'essai est indiqué. */
export function crawlIO(): CrawlIO {
  const dir = process.env.SITE_IMPORT_FIXTURES;
  return dir && !process.env.VERCEL ? folderIO(dir) : netIO;
}

/** Règles de robots.txt qui s'appliquent à tous les robots (ou au nôtre) : « Disallow » telles quelles, « Allow » précédées de « + ». */
export function robotsRules(txt: string): string[] {
  const rules: string[] = [];
  let applies = false;
  let lastWasAgent = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const field = m[1].toLowerCase();
    const value = m[2].trim();
    if (field === "user-agent") {
      const mine = value === "*" || /websolt/i.test(value);
      applies = lastWasAgent ? applies || mine : mine;
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (applies && field === "disallow" && value) rules.push(value);
    if (applies && field === "allow" && value) rules.push(`+${value}`);
  }
  return rules;
}

/** Le chemin est-il interdit par ces règles ? (préfixe, « * » et « $ » compris) */
export function robotsBlocks(rules: string[], pathname: string): boolean {
  // La règle la plus précise (la plus longue) l'emporte ; à égalité, l'autorisation.
  let best = { length: -1, allow: true };
  for (const raw of rules) {
    const allow = raw.startsWith("+");
    const rule = allow ? raw.slice(1) : raw;
    const re = new RegExp(`^${rule.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\?\$$/, "$")}`);
    if (re.test(pathname) && (rule.length > best.length || (rule.length === best.length && allow))) best = { length: rule.length, allow };
  }
  return !best.allow;
}

export type CrawlEvent = { step: "connexion" } | { step: "pages"; total: number } | { step: "page"; done: number; total: number; url: string } | { step: "tri" };
export type CrawlResult = { ok: true; import: SiteImport } | { ok: false; reason: FailReason; message: string };

/**
 * Explore le site et réunit ce qui a été lu. `onEvent` reçoit chaque étape réelle (pour l'indicateur de progression).
 * Huit pages au plus, trois à la fois, vingt-cinq secondes en tout : au-delà, on s'arrête et on le dit.
 */
export async function crawlSite(raw: string, opts: { io?: CrawlIO; onEvent?: (e: CrawlEvent) => void; maxPages?: number; deadlineMs?: number } = {}): Promise<CrawlResult> {
  const io = opts.io ?? crawlIO();
  const emit = opts.onEvent ?? (() => undefined);
  const maxPages = opts.maxPages ?? 8;
  const until = Date.now() + (opts.deadlineMs ?? 25_000);
  const fail = (reason: FailReason): CrawlResult => ({ ok: false, reason, message: FAIL_TEXT[reason] });

  emit({ step: "connexion" });
  const home = await io.page(raw);
  if (!home.ok) return fail(home.reason);
  const origin = new URL(home.url).origin;
  const rules = robotsRules((await io.text(`${origin}/robots.txt`, 60_000)) ?? "");
  if (robotsBlocks(rules, new URL(home.url).pathname || "/")) return fail("robots");

  const problems: string[] = [];
  const first = parsePage(home.html, home.url);
  // L'adresse collée peut être une page intérieure : elle est lue comme point de départ.
  const pages: ParsedPage[] = [{ ...first, kind: "accueil" }];
  if (first.jsOnly) problems.push("Ce site s'affiche avec JavaScript : son code ne contient presque aucun texte. Seuls son titre, sa description et ses données publiées ont pu être lus.");

  const wanted = pickPages(first, maxPages - 1);
  const allowed = wanted.filter((u) => !robotsBlocks(rules, new URL(u).pathname));
  if (allowed.length < wanted.length) problems.push(`${wanted.length - allowed.length} page${wanted.length - allowed.length > 1 ? "s" : ""} non lue${wanted.length - allowed.length > 1 ? "s" : ""} : le site demande aux robots de ne pas ${wanted.length - allowed.length > 1 ? "les" : "la"} lire.`);
  emit({ step: "pages", total: allowed.length + 1 });
  emit({ step: "page", done: 1, total: allowed.length + 1, url: home.url });

  let done = 1;
  let skipped = 0;
  const failed: string[] = [];
  const queue = allowed.slice();
  const read: ParsedPage[] = [];
  const worker = async () => {
    for (;;) {
      const url = queue.shift();
      if (!url) return;
      if (Date.now() > until) {
        skipped++;
        continue;
      }
      const res = await io.page(url);
      done++;
      if (res.ok) read.push(parsePage(res.html, res.url));
      else failed.push(new URL(url).pathname);
      emit({ step: "page", done, total: allowed.length + 1, url });
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  // L'ordre de lecture ne dépend pas de la vitesse de chaque page.
  read.sort((a, b) => allowed.indexOf(a.url.replace(/[#?].*$/, "").replace(/\/$/, "")) - allowed.indexOf(b.url.replace(/[#?].*$/, "").replace(/\/$/, "")));
  // Une redirection peut ramener deux liens à la même page : elle n'est comptée qu'une fois.
  const seen = new Set([home.url.replace(/\/$/, "")]);
  for (const p of read) {
    const k = p.url.replace(/\/$/, "");
    if (!seen.has(k)) {
      seen.add(k);
      pages.push(p);
    }
  }
  if (failed.length) problems.push(`${failed.length} page${failed.length > 1 ? "s" : ""} illisible${failed.length > 1 ? "s" : ""} : ${failed.slice(0, 4).join(", ")}.`);
  if (skipped) problems.push(`${skipped} page${skipped > 1 ? "s" : ""} non lue${skipped > 1 ? "s" : ""} : le site répond trop lentement.`);

  emit({ step: "tri" });
  const sheet = first.styles[0] && Date.now() < until ? await io.text(first.styles[0], 300_000) : null;
  const merged = mergePages(pages, problems, sheet ? colorsOf(sheet) : undefined);
  // Presque rien de lisible sans que la page se déclare en JavaScript : on le dit plutôt que de montrer un récapitulatif vide.
  if (!first.jsOnly && !merged.title && !merged.intro && !merged.services.length && !merged.phone && !merged.images.length) {
    merged.problems.push("Presque aucun contenu n'a pu être lu sur ce site : il s'affiche peut-être avec JavaScript, ou ne contient que des images.");
  }
  if (!merged.hours && !first.jsOnly && !merged.problems.some((x) => x.startsWith("Horaires"))) merged.problems.push("Aucun horaire d'ouverture lisible sur le site.");
  return { ok: true, import: merged };
}

const memory = new Map<string, { at: number; value: SiteImport }>();
const DAY_MS = 24 * 3600 * 1000;
const cacheKey = (url: string) => createHash("sha256").update(`import|v1|${url}`).digest("hex");

function cacheDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const sweep = process.env.DOMAIN_SWEEP_KEY;
  return url && anon && sweep ? { db: createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } }), sweep } : null;
}

/** Adresse telle qu'elle sert de clé : sans casse dans le nom de domaine, sans « / » final ni ancre. */
export function canonicalUrl(raw: string): string | null {
  try {
    const text = raw.trim();
    // Seules les adresses web : « ftp://… », « file:… », « javascript:… » sont refusées, pas réécrites.
    if (!text || /\s/.test(text) || (/^[a-z][a-z0-9+.-]*:(\/\/|[^\d])/i.test(text) && !/^https?:\/\//i.test(text))) return null;
    const u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    if ((u.protocol !== "http:" && u.protocol !== "https:") || !u.hostname.includes(".")) return null;
    u.hash = "";
    return `https://${u.hostname.toLowerCase()}${u.pathname.replace(/\/$/, "")}${u.search}`;
  } catch {
    return null;
  }
}

/**
 * Analyse avec mémoire : une même adresse n'est pas explorée deux fois en 24 heures (mémoire partagée en base
 * quand elle est disponible, mémoire du serveur sinon). Une analyse qui échoue n'est jamais gardée.
 */
export async function importSite(raw: string, opts: Parameters<typeof crawlSite>[1] & { fresh?: boolean } = {}): Promise<CrawlResult> {
  const canon = canonicalUrl(raw);
  if (!canon) return { ok: false, reason: "adresse", message: FAIL_TEXT.adresse };
  const key = cacheKey(canon);
  const store = cacheDb();
  if (!opts.fresh) {
    const hit = memory.get(key);
    if (hit && Date.now() - hit.at < DAY_MS) return { ok: true, import: { ...hit.value, cached: true } };
    if (store) {
      const { data } = await store.db.rpc("site_lookups_get", { p_key: store.sweep, p_keys: [key] }).then((r) => r, () => ({ data: null }));
      const row = (data as { lookup_key: string; result: { import?: SiteImport }; checked_at: string }[] | null)?.[0];
      if (row?.result?.import && Date.now() - new Date(row.checked_at).getTime() < DAY_MS) return { ok: true, import: { ...row.result.import, cached: true } };
    }
  }
  const res = await crawlSite(raw, opts);
  if (res.ok) {
    if (memory.size > 200) memory.clear();
    memory.set(key, { at: Date.now(), value: res.import });
    // La mémoire partagée range ses lignes par état : « aucun » est ici un simple rangement, l'import est dans « import ».
    if (store) await store.db.rpc("site_lookups_put", { p_key: store.sweep, p_rows: [{ key, result: { state: "aucun", import: res.import } }] }).then(() => undefined, () => undefined);
  }
  return res;
}
