import type { Prospect } from "./types";

/**
 * Périmètre géographique des prospects : pays et commune (code INSEE), séparés de « zone »,
 * qui reste le libellé de la recherche d'origine (« Paris », « France »…).
 * Les mêmes fonctions servent aux compteurs et à la liste : un total ne compte que ce que la liste peut montrer.
 */

export const NATIONAL = "fr";
/** Clé du filtre « Commune à vérifier » (France, commune inconnue). */
export const UNKNOWN_COMMUNE = "fr:?";
/** Fiches pas encore requalifiées (rattachement en cours) : ni ville supposée, ni « à vérifier ». */
export const PENDING_COMMUNE = "fr:…";

const COUNTRY_NAMES: Record<string, string> = { fr: "France", ch: "Suisse", be: "Belgique", lu: "Luxembourg", ma: "Maroc", ca: "Canada" };
export const countryName = (code: string) => COUNTRY_NAMES[code] ?? code.toUpperCase();

/** Paris, Lyon et Marseille : un arrondissement compte pour sa commune. */
export function parentCommune(code: string): string {
  if (/^751(0[1-9]|1\d|20)$/.test(code)) return "75056";
  if (/^6938[1-9]$/.test(code)) return "69123";
  if (/^132(0[1-9]|1[0-6])$/.test(code)) return "13055";
  return code;
}

/** « Lyon 3e Arrondissement » → « Lyon » ; « PARIS 11 » → « Paris ». */
export function cityName(city: string) {
  const c = city.replace(/\s+\d+(er|e|ème|eme)?(\s+arrondissement)?$/i, "").trim();
  return c ? c.replace(/(^|[\s'-])(\p{L})(\p{L}*)/gu, (_, a: string, b: string, d: string) => a + b.toUpperCase() + d.toLowerCase()) : "";
}

/** Pays du prospect (France par défaut : c'est le périmètre de Websolt). */
export const countryOf = (p: Pick<Prospect, "geo">) => p.geo?.country || NATIONAL;

/** Clé de commune : « fr:75056 », « fr:? » (à vérifier) ou « ch:? » pour un autre pays. */
export function communeKey(p: Pick<Prospect, "geo">): string {
  if (!p.geo) return PENDING_COMMUNE;
  const c = countryOf(p);
  return p.geo?.communeCode ? `${c}:${p.geo.communeCode}` : `${c}:?`;
}

export function communeLabel(p: Pick<Prospect, "geo" | "city">): string {
  if (!p.geo) return "Rattachement en cours";
  if (p.geo.communeCode) return p.geo.communeName || cityName(p.city) || p.geo.communeCode;
  return countryOf(p) === NATIONAL ? "Commune à vérifier" : countryName(countryOf(p));
}

/** Filtre géographique : "" (tout), « fr » (France entière), une clé de commune, ou un pays. */
export function inScope(p: Pick<Prospect, "geo">, scope: string): boolean {
  if (!scope) return true;
  if (!scope.includes(":")) return countryOf(p) === scope;
  return communeKey(p) === scope;
}

export interface ScopeChip {
  key: string;
  label: string;
  n: number;
}

/**
 * Compteurs du périmètre, calculés sur des prospects uniques avec les mêmes filtres que la liste :
 * France entière, puis chaque commune (de la plus fournie à la moins fournie), « Commune à vérifier », puis les autres pays.
 * Le total France est donc toujours ≥ celui de chacune de ses communes.
 */
export function scopeChips(items: Pick<Prospect, "id" | "geo" | "city">[]): { national: number; communes: ScopeChip[]; unknown: number; pending: number; countries: ScopeChip[]; all: number } {
  const seen = new Set<string>();
  const communes = new Map<string, ScopeChip>();
  const countries = new Map<string, ScopeChip>();
  let national = 0;
  let unknown = 0;
  let pending = 0;
  for (const p of items) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    const c = countryOf(p);
    if (c !== NATIONAL) {
      const x = countries.get(c) ?? { key: c, label: countryName(c), n: 0 };
      x.n++;
      countries.set(c, x);
      continue;
    }
    national++;
    if (!p.geo) {
      pending++;
      continue;
    }
    if (!p.geo.communeCode) {
      unknown++;
      continue;
    }
    const k = communeKey(p);
    const x = communes.get(k) ?? { key: k, label: communeLabel(p), n: 0 };
    x.n++;
    communes.set(k, x);
  }
  const byCount = (a: ScopeChip, b: ScopeChip) => b.n - a.n || a.label.localeCompare(b.label, "fr");
  return { national, communes: [...communes.values()].sort(byCount), unknown, pending, countries: [...countries.values()].sort(byCount), all: seen.size };
}

/** Ancien lien « ?ville=Paris » : la commune du même nom, sinon le pays. */
export function scopeFromLegacy(items: Pick<Prospect, "geo" | "city">[], ville: string | null): string {
  if (!ville) return "";
  const v = norm(ville);
  if (v === "france" || v === "france entiere") return NATIONAL;
  const hit = items.find((p) => p.geo?.communeCode && norm(communeLabel(p)) === v);
  return hit ? communeKey(hit) : "";
}

/* ---------- Doublons ---------- */

export const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const LEGAL = /\b(sarl|sas|sasu|eurl|sa|snc|ei|eirl|ets|etablissements?)\b/g;
export const nameKey = (s: string) => norm(s).replace(LEGAL, "").replace(/\s+/g, " ").trim();
const addrKey = (s: string) =>
  norm(s)
    .replace(/\b(bis|ter)\b/g, "")
    .replace(/\b(rue|r)\b/g, "rue")
    .replace(/\b(avenue|av|ave)\b/g, "avenue")
    .replace(/\b(boulevard|bd|bld)\b/g, "boulevard")
    .replace(/\b(place|pl)\b/g, "place")
    .replace(/\s+/g, " ")
    .trim();

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export type DedupFields = { externalId: string | null; siret?: string | null; name: string; address: string; postalCode: string; lat: number | null; lng: number | null; source?: string };

/**
 * Deux fiches désignent-elles le même établissement ?
 * SIRET identiques (ou différents : jamais le même) ; sinon même nom normalisé ET (même adresse et même code postal,
 * ou coordonnées à moins de 40 m). Deux commerces du même nom à des adresses différentes restent distincts.
 */
export function sameEstablishment(a: DedupFields, b: DedupFields): boolean {
  if (a.externalId && b.externalId && a.externalId === b.externalId) return true;
  if (a.siret && b.siret) return a.siret === b.siret;
  if (!nameKey(a.name) || nameKey(a.name) !== nameKey(b.name)) return false;
  const sameAddr = Boolean(a.address && b.address && a.postalCode && a.postalCode === b.postalCode && addrKey(a.address) === addrKey(b.address));
  if (sameAddr) return true;
  // Coordonnées fiables seulement : une fiche du registre sans position reçoit le centre de la ville.
  if (a.lat != null && a.lng != null && b.lat != null && b.lng != null) return distanceKm({ lat: a.lat, lng: a.lng }, { lat: b.lat, lng: b.lng }) < 0.04;
  return false;
}

export const siretOf = (externalId: string | null | undefined) => /^sirene-(\d{14})$/.exec(externalId ?? "")?.[1] ?? null;

/* ---------- Présence web ---------- */

export type WebState = "site" | "aucun" | "a_verifier";

/**
 * « site » : site officiel connu ; « aucun » : aucun site officiel trouvé après une recherche aboutie ;
 * « a_verifier » : pas encore recherché, recherche interrompue ou erreur du fournisseur.
 * Une page Instagram ou Facebook est une présence sociale, pas un site officiel.
 */
export function webState(p: Pick<Prospect, "website" | "presence">): WebState {
  if (p.website) return "site";
  const c = p.presence.siteCheck;
  // Un site au nom proche attend la confirmation de l'utilisateur : ni « site », ni « aucun ».
  return c && c.found === null && !c.maybe ? "aucun" : "a_verifier";
}

export const WEB_LABEL: Record<WebState, string> = {
  site: "Site officiel trouvé",
  aucun: "Aucun site officiel trouvé après recherche",
  a_verifier: "Site à vérifier",
};

export function socialPresence(p: Pick<Prospect, "presence">): string[] {
  const pr = p.presence;
  return [pr.instagram && "Instagram", pr.facebook && "Facebook", pr.tiktok && "TikTok"].filter((x): x is string => Boolean(x));
}
