import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { ownSite } from "../site-category";
import type { LookupInput, SiteLookup } from "../site-lookup";
import { auditSite, type SiteAudit } from "./audit";
import { findWebsite, phoneOnSite, repairSite, type FinderIO, type SiteSearch } from "./site-finder";

/** Version de la méthode : la changer invalide la mémoire des recherches. */
const METHOD = 3;

const clean = (s: string | null | undefined) => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

/** Empreinte des informations publiques du commerce : deux demandes identiques partagent le même résultat. */
export const lookupKey = (b: LookupInput) =>
  createHash("sha256")
    .update([METHOD, clean(b.name), clean(b.address), clean(b.postalCode), clean(b.city), (b.phone ?? "").replace(/[^\d+]/g, ""), clean(b.website), clean(b.country)].join("|"))
    .digest("hex")
    .slice(0, 48);

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const UNSURE: SiteLookup = { state: "incertain" };

/**
 * Cherche le site d'un commerce.
 * - Aucun site connu : adresses plausibles construites depuis son nom ; un site n'est retenu que si la page porte son
 *   numéro ou son adresse.
 * - Adresse enregistrée déclarée morte : elle est relue (deux essais), réparée si le site a changé d'adresse, et à
 *   défaut un autre site à son nom est cherché. « aucun » n'est conclu que si le nom de domaine a bien disparu.
 */
export async function lookupSite(
  b: LookupInput,
  io?: FinderIO,
  audit: (url: string, opts?: { thorough?: boolean }) => Promise<SiteAudit> = auditSite,
): Promise<SiteLookup> {
  const search: SiteSearch = { name: b.name, address: b.address, postalCode: b.postalCode, city: b.city, phone: b.phone, country: b.country || "fr", email: null };
  const reads = (a: SiteAudit | null) => Boolean(a && (a.reach === "ok" || a.reach === "protege"));
  const kept = async (website: string, a: SiteAudit, evidence: string, replaced?: string): Promise<SiteLookup> => {
    // Commerce sans numéro connu : celui que son site affiche (page d'accueil, sinon page « Contact »).
    const phone = b.phone ? null : (a.sitePhone ?? (a.reach === "ok" ? await phoneOnSite(website, io).catch(() => null) : null));
    return { state: "trouve", website, siteStatus: a.siteStatus, siteIssues: a.siteIssues, evidence, ...(replaced && { replaced }), ...(phone && { phone }) };
  };
  const dead = b.website;
  if (dead) {
    // Relue avec deux essais : l'analyse rapide de la recherche peut s'être trompée.
    const first = await audit(dead, { thorough: true }).catch(() => null);
    if (!first) return UNSURE;
    if (reads(first)) return kept(dead, first, "Son adresse enregistrée répond.");
    // Le site a peut-être changé d'adresse (accueil du même site, domaine principal de l'enseigne).
    const fix = await repairSite(dead, search, io).catch(() => null);
    if (fix && fix.url !== dead) {
      const second = await audit(fix.url, { thorough: true }).catch(() => null);
      if (second && reads(second)) return kept(fix.url, second, fix.note, hostOf(dead));
    }
    // Site en erreur ou injoignable : il existe peut-être encore, rien n'est conclu. Seul un nom de domaine disparu compte.
    if (first.reach !== "introuvable") return UNSURE;
  }
  const res = await findWebsite(search, 12_000, io).catch(() => null);
  if (!res) return UNSURE;
  if (res.found && res.found.url !== dead) {
    const a = await audit(res.found.url).catch(() => null);
    return kept(res.found.url, a ?? { siteStatus: "correct", siteIssues: [], reach: "ok" }, res.found.evidence, dead ? hostOf(dead) : undefined);
  }
  if (res.unsure || !res.tried) return UNSURE;
  if (res.maybe) return { state: "possible", url: res.maybe.url, note: res.maybe.note, tried: res.tried };
  return { state: "aucun", tried: res.tried, ...(dead && { dead: hostOf(dead) }) };
}

const withTimeout = <T,>(p: Promise<T>, ms: number, fallback: T) => Promise.race([p, new Promise<T>((ok) => setTimeout(() => ok(fallback), ms))]);

/**
 * Recherche pour plusieurs commerces, avec la mémoire partagée : un résultat déjà établi n'est pas recherché de nouveau.
 * Une recherche sans conclusion n'est jamais gardée.
 */
export async function lookupSites(items: LookupInput[]): Promise<Record<string, SiteLookup>> {
  const out: Record<string, SiteLookup> = {};
  const keys = new Map(items.map((b) => [b.id, lookupKey(b)]));
  // Mémoire en base, lue et écrite par le serveur seul (clé des tâches de fond) ; sans base, chaque recherche est refaite.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const sweep = process.env.DOMAIN_SWEEP_KEY;
  const db = url && anon && sweep ? createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  if (db) {
    const { data } = await db.rpc("site_lookups_get", { p_key: sweep, p_keys: [...new Set(keys.values())] }).then((r) => r, () => ({ data: null }));
    const known = new Map(((data as { lookup_key: string; result: SiteLookup }[] | null) ?? []).map((r) => [r.lookup_key, r.result]));
    for (const b of items) {
      const hit = known.get(keys.get(b.id)!);
      if (hit) out[b.id] = hit;
    }
  }
  const fresh: { key: string; result: SiteLookup }[] = [];
  await Promise.all(
    items
      .filter((b) => !out[b.id])
      .map(async (b) => {
        const r = await withTimeout(lookupSite(b).catch(() => UNSURE), 40_000, UNSURE);
        out[b.id] = r;
        if (r.state !== "incertain") fresh.push({ key: keys.get(b.id)!, result: r });
      }),
  );
  if (db && fresh.length) await db.rpc("site_lookups_put", { p_key: sweep, p_rows: fresh }).then(() => undefined, () => undefined);
  return out;
}

/** Remet en forme une demande venue du navigateur ; null si elle n'est pas exploitable. */
export function parseLookupInput(raw: unknown): LookupInput | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const id = text(o.id, 120);
  const name = text(o.name, 120);
  if (!id || name.length < 2) return null;
  const phone = text(o.phone, 30) || null;
  const address = text(o.address, 160);
  const postalCode = text(o.postalCode, 12);
  const city = text(o.city, 80);
  if (!phone && !(address && (postalCode || city))) return null;
  // Adresse enregistrée : seulement un vrai nom de domaine public à lui (ni adresse IP, ni port, ni réseau social).
  let website: string | null = null;
  const w = text(o.website, 200);
  if (w) {
    try {
      const u = new URL(/^https?:\/\//i.test(w) ? w : `https://${w}`);
      if (/^https?:$/.test(u.protocol) && !u.port && !u.username && /^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname) && ownSite(u.href)) website = u.href;
    } catch {
      website = null;
    }
  }
  const country = /^[a-z]{2}$/.test(text(o.country, 2).toLowerCase()) ? text(o.country, 2).toLowerCase() : "fr";
  return { id, name, address, postalCode, city, phone, website, country };
}
