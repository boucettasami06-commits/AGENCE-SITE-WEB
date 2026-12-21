import "server-only";
import { Resolver } from "node:dns/promises";

/**
 * Recherche du site d'un commerce absent des données ouvertes.
 *
 * On essaie les adresses de site plausibles construites à partir de son nom (« brasserielesentier.fr »,
 * « lesentier-paris.fr »…). Un site n'est retenu que si sa page montre une preuve qu'il s'agit bien de ce
 * commerce : son numéro de téléphone, ou son adresse (nom de la rue et code postal). La ressemblance du nom
 * ne suffit jamais. Aucun moteur de recherche ni annuaire n'est consulté.
 */

export interface SiteSearch {
  name: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string | null;
  /** Code pays ISO (fr, ch, be…) : décide des extensions essayées. */
  country?: string;
}

export interface SiteFound {
  url: string;
  evidence: string;
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const LEGAL = new Set(["sarl", "sas", "sasu", "eurl", "sa", "sci", "snc", "ei", "eirl", "earl", "ets", "etablissements", "etablissement", "scop", "sarlu", "gmbh", "sagl", "srl", "ltd", "inc"]);
const DANGLING = new Set(["l", "d", "de", "du", "des", "et", "a", "au", "aux", "en"]);
const ARTICLES = new Set(["le", "la", "les", "l", "chez", "du", "de", "des", "d", "et", "au", "aux", "a", "en", "the"]);
/** Mots qui décrivent l'activité plutôt que le nom propre du commerce. */
const GENERIC = new Set(
  (
    "brasserie restaurant resto bar cafe bistrot bistro pizzeria pizza creperie traiteur boulangerie patisserie boucherie charcuterie " +
    "fromagerie epicerie primeur caviste cave fleuriste fleurs salon coiffure coiffeur coiffeuse barbier barber barbershop shop institut " +
    "beaute esthetique onglerie ongles nails spa massage garage carrosserie auto automobile hotel auberge gite camping pharmacie optique " +
    "opticien cabinet atelier studio boutique magasin maison sushi kebab tacos burger snack food grill wok cuisine plomberie plombier " +
    "electricite electricien menuiserie menuisier serrurerie serrurier peinture renovation batiment toiletteur toilettage pressing laverie"
  ).split(" "),
);

const words = (s: string, glue = true) =>
  norm(s)
    .replace(/&/g, " et ")
    .replace(/['’`]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w && !LEGAL.has(w))
    // L'élision reste collée au mot suivant, comme dans les noms de domaine (« l'atelier » → « latelier »).
    .reduce<string[]>((acc, w, i, arr) => (glue && i > 0 && (arr[i - 1] === "l" || arr[i - 1] === "d") && acc.at(-1) === arr[i - 1] ? [...acc.slice(0, -1), `${arr[i - 1]}${w}`] : [...acc, w]), []);

const TLDS: Record<string, string[]> = { fr: ["fr", "com"], ch: ["ch", "com"], be: ["be", "com"], ca: ["ca", "com"], ma: ["ma", "com"], lu: ["lu", "com"] };

/** Adresses de site à essayer, de la plus probable à la moins probable (12 au plus). */
export function siteCandidates(b: Pick<SiteSearch, "name" | "city" | "country">): string[] {
  const all = words(b.name);
  if (!all.length) return [];
  const own = all.filter((w) => !GENERIC.has(w));
  // Une fois le mot d'activité retiré, les liaisons restées en tête n'ont plus de sens (« L'Atelier de Jules » → « jules »).
  while (own.length > 1 && DANGLING.has(own[0])) own.shift();
  const core = own.filter((w) => !ARTICLES.has(w));
  const city = words(b.city).filter((w) => !/^\d+(er|e|eme)?$/.test(w) && !/^(er|e|eme|cedex|arrondissement)$/.test(w));
  const citySlug = city.join("");
  const [main, other] = TLDS[b.country ?? "fr"] ?? ["fr", "com"];
  const out: string[] = [];
  const push = (label: string, tld: string) => {
    const host = label.replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
    if (host.length < 4 || host.length > 50) return;
    const full = `${host}.${tld}`;
    if (!out.includes(full)) out.push(full);
  };
  // Un nom propre court et seul (« sophie », « luna ») est trop répandu pour être essayé sans la ville.
  const ownOk = own.length > 0 && (own.length > 1 || own.join("").length >= 8);
  const coreOk = core.length > 1 || core.join("").length >= 8;
  push(all.join(""), main);
  push(all.join("-"), main);
  if (ownOk && own.length < all.length) push(own.join(""), main);
  push(all.join(""), other);
  if (ownOk && own.length < all.length) push(own.join(""), other);
  if (own.length && citySlug) {
    push(`${own.join("")}${citySlug}`, main);
    push(`${own.join("-")}-${city.join("-")}`, main);
  }
  if (ownOk && own.length > 1) push(own.join("-"), main);
  if (coreOk && core.length < own.length) push(core.join(""), main);
  push(all.join("-"), other);
  if (all.length > own.length && citySlug) push(`${all.join("")}${citySlug}`, main);
  return out.slice(0, 12);
}

const resolver = new Resolver({ timeout: 2500, tries: 1 });

/** Adresse IP publique : jamais de réseau interne. */
function publicIp(ip: string) {
  return !/^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(ip);
}

/** Nom d'hôte qui existe et pointe vers une adresse publique (le domaine nu, sinon « www. »). */
async function liveHost(domain: string): Promise<string | null | "incertain"> {
  let unsure = false;
  for (const host of [domain, `www.${domain}`]) {
    try {
      const ips = await resolver.resolve4(host);
      if (ips.length && ips.every(publicIp)) return host;
    } catch (e) {
      // Domaine inexistant ou sans adresse : réponse sûre. Délai dépassé ou panne : on ne peut pas conclure.
      if (!["ENOTFOUND", "ENODATA", "ENONAME"].includes((e as { code?: string }).code ?? "")) unsure = true;
    }
  }
  return unsure ? "incertain" : null;
}

async function page(url: string): Promise<{ html: string; url: string } | null> {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; site-check)", Accept: "text/html" },
    });
    if (!res.ok || !/html/i.test(res.headers.get("content-type") ?? "html")) return null;
    const final = new URL(res.url || url);
    if (!publicHostName(final.hostname)) return null;
    return { html: (await res.text()).slice(0, 400_000), url: final.href };
  } catch {
    return null;
  }
}

const publicHostName = (h: string) => h.includes(".") && !/^[\d.]+$/.test(h) && h !== "localhost" && !/\.(local|internal|lan|home)$/.test(h);

/** Annuaires, réseaux et pages parking : jamais le site propre du commerce. */
const NOT_OWN = /(^|\.)(facebook|instagram|tiktok|linkedin|pagesjaunes|tripadvisor|thefork|lafourchette|planity|treatwell|booking|ubereats|deliveroo|google|yelp|sedo|dan|afternic|godaddy|ovh|gandi|ionos|hostinger|wix|parkingcrew|bodis)\.[a-z.]+$/i;

/** Nom de la plateforme si l'adresse mène à un réseau social ou un annuaire ; null pour un site propre. */
export function listingOf(raw: string): string | null {
  try {
    const h = new URL(raw).hostname.toLowerCase().replace(/^www\./, "");
    if (!NOT_OWN.test(h) && !/(^|\.)(fresha|booksy|kiute|salonkee|zenchef|doctolib|linktr|mappy|petitfute|justacote|guestonline|sevenrooms|resalib|calendly)\.[a-z.]+$|(^|\.)business\.site$/.test(h)) return null;
    if (h.endsWith("business.site")) return "Google Business";
    const name = h.split(".").at(-2) ?? h;
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return null;
  }
}

/** Les 9 derniers chiffres d'un numéro : comparables quel que soit le format (+33, 0033, 01…). */
const tail = (s: string) => s.replace(/\D/g, "").slice(-9);

function text(html: string) {
  return norm(
    html
      .replace(/<script\b(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/&nbsp;|&#160;/gi, " ")
      .replace(/&eacute;/gi, "é")
      .replace(/&egrave;/gi, "è")
      .replace(/&amp;/gi, "&")
      .replace(/<[^>]+>/g, " "),
  ).replace(/\s+/g, " ");
}

const STREET_TYPES = new Set(["rue", "avenue", "av", "ave", "boulevard", "bd", "blvd", "place", "pl", "chemin", "ch", "impasse", "imp", "allee", "quai", "cours", "route", "rte", "faubourg", "fbg", "passage", "square", "voie", "sentier", "rond", "point", "esplanade", "promenade", "parvis", "cite", "residence", "zone", "za", "zi", "centre", "commercial", "galerie", "lieu", "dit", "hameau"]);

/** Ce qui, dans la page, prouve qu'il s'agit bien du site de ce commerce ; null sinon. */
export function siteEvidence(html: string, b: Pick<SiteSearch, "phone" | "address" | "postalCode">): string | null {
  const want = b.phone ? tail(b.phone) : "";
  if (want.length === 9) {
    for (const m of html.matchAll(/(?:\+|00)?\d[\d\s.\-()\u00a0]{7,22}\d/g)) {
      if (tail(m[0]) === want) return `Son numéro (${b.phone}) figure sur le site.`;
    }
  }
  const t = text(html);
  const street = words(b.address, false).filter((w) => w.length >= 4 && !/^\d/.test(w) && !STREET_TYPES.has(w) && !ARTICLES.has(w));
  const cp = b.postalCode?.trim();
  if (street.length && cp && /^\d{4,5}$/.test(cp) && new RegExp(`(^|\\D)${cp}(\\D|$)`).test(t) && street.some((w) => new RegExp(`\\b${w}\\b`).test(t))) {
    return `Son adresse (${b.address}, ${cp}) figure sur le site.`;
  }
  return null;
}

/** Cherche le site du commerce ; null si aucune adresse essayée ne montre de preuve. */
export async function findWebsite(b: SiteSearch, budgetMs = 30_000): Promise<{ found: SiteFound | null; tried: number; unsure?: boolean }> {
  const deadline = Date.now() + budgetMs;
  if (!b.phone && !(b.address && b.postalCode)) return { found: null, tried: 0 };
  const candidates = siteCandidates(b);
  const looked = await Promise.all(candidates.map(liveHost));
  const hosts = looked.filter((h): h is string => Boolean(h) && h !== "incertain");
  const unsure = looked.includes("incertain");
  for (const host of hosts) {
    if (Date.now() > deadline) break;
    const home = await page(`https://${host}/`);
    if (!home || NOT_OWN.test(new URL(home.url).hostname)) continue;
    let evidence = siteEvidence(home.html, b);
    let url = home.url;
    if (!evidence) {
      // Le numéro est souvent sur la page de contact ou dans les mentions légales.
      const links = [...home.html.matchAll(/href\s*=\s*["']([^"'#]*(contact|mentions|infos|acces|nous-trouver|horaires)[^"'#]*)["']/gi)].map((m) => m[1]).slice(0, 2);
      for (const href of links.length ? links : ["/contact"]) {
        let next: string;
        try {
          next = new URL(href, home.url).href;
        } catch {
          continue;
        }
        if (new URL(next).hostname !== new URL(home.url).hostname) continue;
        const sub = await page(next);
        evidence = sub ? siteEvidence(sub.html, b) : null;
        if (evidence) break;
      }
    }
    if (evidence) {
      const u = new URL(url);
      url = `${u.protocol}//${u.hostname}/`;
      return { found: { url, evidence }, tried: candidates.length };
    }
  }
  // Une adresse n'a pas pu être lue jusqu'au bout : on ne conclut pas à l'absence de site, la recherche sera refaite.
  return { found: null, tried: candidates.length, unsure: unsure || Date.now() > deadline };
}
