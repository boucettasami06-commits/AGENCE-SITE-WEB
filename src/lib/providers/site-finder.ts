import "server-only";
import { Resolver } from "node:dns/promises";

/**
 * Recherche du site d'un commerce absent des données ouvertes.
 *
 * On essaie les adresses de site plausibles construites à partir de son nom (« brasserielesentier.fr »,
 * « lesentier-paris.fr »…). Un site n'est retenu que si sa page montre une preuve qu'il s'agit bien de ce
 * commerce : son numéro de téléphone, ou son adresse (nom de la rue et code postal). La ressemblance du nom
 * ne suffit jamais. Aucun moteur de recherche ni annuaire n'est consulté.
 *
 * Trois compléments : le site d'une enseigne est fouillé jusqu'à la page de l'établissement (« /paris-12 ») ;
 * une adresse enregistrée qui ne fonctionne plus est réparée à partir du domaine principal ; le domaine de
 * l'adresse e-mail du commerce est essayé en premier.
 */

export interface SiteSearch {
  name: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string | null;
  /** Code pays ISO (fr, ch, be…) : décide des extensions essayées. */
  country?: string;
  /** Adresse e-mail publique du commerce : son domaine, s'il lui est propre, est essayé en premier. */
  email?: string | null;
  /** Sites que l'utilisateur a écartés (« ce n'est pas son site ») : ils ne sont plus proposés. */
  notMine?: string[];
}

/** Accès au réseau, remplaçable dans les tests. */
export interface FinderIO {
  /** Nom d'hôte qui répond (le domaine nu, sinon « www. ») ; null s'il n'existe pas ; « incertain » si la question n'a pas abouti. */
  liveHost(domain: string): Promise<string | null | "incertain">;
  /** Page HTML à cette adresse, redirections suivies ; null si elle ne répond pas. */
  page(url: string): Promise<{ html: string; url: string } | null>;
}

export interface SiteFound {
  url: string;
  evidence: string;
}

/** Site au nom proche, dans la même ville, mais sans le numéro ni l'adresse du commerce : à confirmer par l'utilisateur. */
export interface SiteMaybe {
  url: string;
  note: string;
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

/** Messageries grand public : leur domaine n'est pas celui du commerce. */
const MAILBOXES = /^(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|orange|wanadoo|free|sfr|neuf|laposte|bbox|icloud|me|mac|aol|gmx|protonmail|proton|pm|numericable|club-internet|aliceadsl|cegetel|voila|bluewin|skynet|proximus|telenet|mail|zoho|yandex|nordnet|dbmail|hey)\.[a-z.]+$/;

/** Domaine propre au commerce dans son adresse e-mail (« contact@lesgourmands.com » → « lesgourmands.com ») ; null pour une messagerie grand public. */
export function emailDomain(email: string | null | undefined): string | null {
  const d = (email ?? "").trim().toLowerCase().split("@")[1];
  if (!d || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) || MAILBOXES.test(d) || NOT_OWN.test(d) || HOSTED.test(d)) return null;
  return d;
}

const ORDINAL = /^\d+(er|e|eme)?$/;

/** Adresses de site à essayer, de la plus probable à la moins probable (24 au plus). */
export function siteCandidates(b: Pick<SiteSearch, "name" | "city" | "country" | "email">): string[] {
  const all = words(b.name);
  if (!all.length) return [];
  // Le mot d'activité compte aussi au pluriel (« Canac Menuiseries et Serrureries » → « canac »).
  const own = all.filter((w) => !GENERIC.has(w) && !(w.length > 4 && /[sx]$/.test(w) && GENERIC.has(w.slice(0, -1))));
  // Une fois le mot d'activité retiré, les liaisons restées en tête ou en queue n'ont plus de sens (« L'Atelier de Jules » → « jules »).
  while (own.length > 1 && DANGLING.has(own[0])) own.shift();
  while (own.length > 1 && DANGLING.has(own.at(-1)!)) own.pop();
  const core = own.filter((w) => !ARTICLES.has(w));
  const city = words(b.city).filter((w) => !ORDINAL.test(w) && !/^(er|e|eme|cedex|arrondissement)$/.test(w));
  const citySlug = city.join("");
  const [main, other] = TLDS[b.country ?? "fr"] ?? ["fr", "com"];
  const out: string[] = [];
  const push = (label: string, tld: string) => {
    const host = label.replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
    if (host.length < 4 || host.length > 50) return;
    const full = `${host}.${tld}`;
    if (!out.includes(full)) out.push(full);
  };
  const mail = emailDomain(b.email);
  if (mail) out.push(mail);
  // Un nom propre court et seul (« sophie », « luna ») est trop répandu pour être essayé sans la ville.
  const ownOk = own.length > 0 && (own.length > 1 || own.join("").length >= 8);
  const coreOk = core.length > 1 || core.join("").length >= 8;
  // Le nom sans la ville ni l'arrondissement : les établissements d'une enseigne partagent son site (« Botanic Barber Paris 12 » → « botanicbarber »).
  const bare = all.filter((w) => !city.includes(w) && !ORDINAL.test(w));
  const bareOk = bare.length > 0 && bare.length < all.length && (bare.length > 1 || bare.join("").length >= 8);
  push(all.join(""), main);
  push(all.join("-"), main);
  if (ownOk && own.length < all.length) push(own.join(""), main);
  push(all.join(""), other);
  if (ownOk && own.length < all.length) push(own.join(""), other);
  if (bareOk) {
    push(bare.join(""), other);
    push(bare.join(""), main);
  }
  if (own.length && citySlug) {
    push(`${own.join("")}${citySlug}`, main);
    push(`${own.join("-")}-${city.join("-")}`, main);
  }
  if (ownOk && own.length > 1) push(own.join("-"), main);
  if (coreOk && core.length < own.length) push(core.join(""), main);
  push(all.join("-"), other);
  if (all.length > own.length && citySlug) push(`${all.join("")}${citySlug}`, main);
  if (own.length && citySlug) push(`${own.join("")}${citySlug}`, other);
  // Nom raccourci à son dernier mot propre, précédé d'un article (« Le Ban des Gourmands » → « lesgourmands »).
  const last = core.length > 1 ? core.at(-1)! : "";
  if (last.length >= 6 && !city.includes(last)) {
    const arts = /[sx]$/.test(last) ? ["les"] : /^[aeiouyh]/.test(last) ? ["l"] : ["le", "la"];
    for (const art of arts) {
      push(`${art}${last}`, other);
      push(`${art}${last}`, main);
    }
    if (last.length >= 8) {
      push(last, main);
      push(last, other);
    }
  }
  if (coreOk && core.length < own.length) push(core.join(""), other);
  if (bareOk) push(bare.join("-"), main);
  // Entreprise désignée par un seul nom propre : « ets » devant ce nom est une adresse courante (« Canac » → « etscanac.fr »).
  const proper = core.filter((w) => !city.includes(w) && !ORDINAL.test(w));
  if (proper.length === 1 && proper[0].length >= 4) {
    // Toujours essayée, même quand la liste est déjà longue : elle prend la place des moins probables.
    for (const tld of [main, other]) {
      const full = `ets${proper[0]}.${tld}`;
      if (!out.includes(full)) out.splice(Math.min(out.length, 21), 0, full);
    }
    push(`ets-${proper[0]}`, main);
  }
  return out.slice(0, 24);
}

const resolver = new Resolver({ timeout: 2500, tries: 1 });

/** Adresse IP publique : jamais de réseau interne. */
function publicIp(ip: string) {
  return !/^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(ip);
}

/** Questions DNS, remplaçables dans les tests. */
export interface HostDns {
  /** Adresses IPv4 du nom ; lève une erreur portant un `code` (ENOTFOUND, ESERVFAIL, ETIMEOUT…). */
  resolve4(host: string): Promise<string[]>;
  /** Pause avant un nouvel essai. */
  wait(ms: number): Promise<void>;
}

// Pas plus de douze questions DNS à la fois par instance : dix fiches vérifiées ensemble posaient plusieurs centaines
// de questions d'un coup, une partie restait sans réponse et la recherche entière était abandonnée « sans conclusion ».
const DNS_SLOTS = 12;
let dnsBusy = 0;
const dnsWaiting: (() => void)[] = [];
async function dnsSlot<T>(run: () => Promise<T>): Promise<T> {
  if (dnsBusy >= DNS_SLOTS) await new Promise<void>((ok) => dnsWaiting.push(ok));
  else dnsBusy++;
  try {
    return await run();
  } finally {
    const next = dnsWaiting.shift();
    if (next) next();
    else dnsBusy--;
  }
}

const netDns: HostDns = {
  resolve4: (host) => dnsSlot(() => resolver.resolve4(host)),
  wait: (ms) => new Promise((ok) => setTimeout(ok, ms)),
};

/** Le nom n'existe pas, ou n'a pas d'adresse : réponse sûre. */
const NO_SUCH = new Set(["ENOTFOUND", "ENODATA", "ENONAME"]);
/** Le serveur du domaine a répondu qu'il ne peut pas servir ce nom (domaine mal configuré ou abandonné). */
const BROKEN = new Set(["ESERVFAIL", "EREFUSED", "EBADRESP", "ENOTIMP", "EBADNAME", "EFORMERR"]);
const codeOf = (e: unknown) => (e as { code?: string })?.code ?? "";

/** Un nom : « oui » avec ses adresses publiques, « non » (n'existe pas, cassé, ou adresse interne), « incertain » (aucune réponse). */
async function askHost(host: string, dns: HostDns): Promise<"oui" | "non" | "incertain"> {
  let broken = 0;
  const codes: string[] = [];
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await dns.wait(400 * attempt);
    try {
      // Toujours par le résolveur réseau : celui du système passe par une file de quatre places partagée avec tous
      // les autres appels du serveur (base de données comprise), qu'un nom hors service bloque plusieurs secondes.
      const ips = await dns.resolve4(host);
      return ips.length && ips.every(publicIp) ? "oui" : "non";
    } catch (e) {
      const code = codeOf(e);
      if (NO_SUCH.has(code)) return "non";
      if (BROKEN.has(code)) broken++;
      codes.push(code || "?");
    }
  }
  // Le domaine a répondu « en panne » à chaque question : un visiteur n'y trouverait pas de site non plus.
  if (broken >= 2) return "non";
  // Aucune réponse aux trois questions. Si, au même moment, un nom témoin répond normalement, la panne vient de ce nom
  // (domaine expiré ou mal configuré : injoignable pour un visiteur aussi) ; sinon c'est le réseau, et on ne conclut pas.
  const dead = await resolverWorks(dns);
  console.warn(`[sites] nom ${dead ? "hors service" : "sans réponse"} : ${host} (${codes.join(", ")})`);
  return dead ? "non" : "incertain";
}

/** Nom témoin, toujours en service : dit si le service de noms répond en ce moment. */
const WITNESS = "example.com";
const witness = new WeakMap<HostDns, { at: number; ok: Promise<boolean> }>();
function resolverWorks(dns: HostDns): Promise<boolean> {
  const last = witness.get(dns);
  if (last && Date.now() - last.at < 3000) return last.ok;
  const ok = dns.resolve4(WITNESS).then((ips) => ips.length > 0, () => false);
  witness.set(dns, { at: Date.now(), ok });
  return ok;
}

/** Nom d'hôte qui existe et pointe vers une adresse publique (le domaine nu, sinon « www. »). */
export async function liveHost(domain: string, dns: HostDns = netDns): Promise<string | null | "incertain"> {
  let unsure = false;
  for (const host of [domain, `www.${domain}`]) {
    const a = await askHost(host, dns);
    if (a === "oui") return host;
    if (a === "incertain") unsure = true;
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

/** Hébergeurs de pages : le domaine au-dessus d'un sous-domaine y est celui de l'hébergeur, pas du commerce. */
const HOSTED = /(^|\.)(wixsite|wix|jimdo|jimdofree|jimdosite|blogspot|wordpress|webnode|weebly|e-monsite|site-solocal|eatbu|sitew|over-blog|canalblog|pagesperso-orange|shopify|myshopify|squarespace|webflow|github|netlify|vercel|odoo|simplybook|business|google|free|orange|sfr|wanadoo|ovh|ionos|strikingly|godaddysites|mystrikingly|carrd|yolasite|site123|webador|hubside|zenchef|bookeo|linktr|tumblr|skyrock|eklablog|blog4ever|kazeo|centerblog|unblog|pagesjaunes|solocal|azurewebsites|herokuapp|pages|web|firebaseapp|appspot|cloudfront|amazonaws)\.[a-z.]+$/;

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
export function siteEvidence(html: string, b: Pick<SiteSearch, "phone" | "address" | "postalCode"> & { city?: string }): string | null {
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
  // Code postal inconnu (fréquent dans OpenStreetMap) : le numéro dans la rue, suivi du nom de la rue, et la ville sur la même page.
  const number = /^\s*(\d{1,4})\b/.exec(b.address ?? "")?.[1];
  const town = words(b.city ?? "").filter((w) => !/^\d/.test(w)).join(" ");
  if (!cp && number && street.length && town && new RegExp(`\\b${town}\\b`).test(t) && new RegExp(`(^|\\D)${number}(\\s|,|bis|ter)[^.;|]{0,30}?${street.map((w) => `\\b${w}\\b`).join("[^.;|]{0,20}?")}`).test(t)) {
    return `Son adresse (${b.address}, ${b.city}) figure sur le site.`;
  }
  return null;
}

const netIO: FinderIO = { liveHost: (domain) => liveHost(domain), page };

const frenchPhone = (raw: string): string | null => {
  let d = raw.replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
  if (d.startsWith("+33")) d = `0${d.slice(3)}`;
  else if (d.startsWith("0033")) d = `0${d.slice(4)}`;
  return /^0[1-9]\d{8}$/.test(d) ? d.replace(/(\d{2})(?=\d)/g, "$1 ") : null;
};

/**
 * Numéro de téléphone affiché sur une page du site du commerce.
 * - Un lien « tel: » : c'est le numéro que le site donne à appeler.
 * - Sinon, le numéro écrit dans la page, seulement s'il n'y en a qu'un (les fax sont ignorés) : avec plusieurs
 *   numéros différents, rien ne dit lequel est le bon, et aucun n'est repris.
 */
export function phoneOnPage(html: string): string | null {
  for (const m of html.matchAll(/href\s*=\s*["']tel:([^"']+)["']/gi)) {
    let raw = m[1];
    try {
      raw = decodeURIComponent(raw);
    } catch {
      // Adresse mal encodée : lue telle quelle.
    }
    const n = frenchPhone(raw);
    if (n) return n;
  }
  const t = text(html);
  const seen = new Set<string>();
  for (const m of t.matchAll(/(?<![\d+])(?:(?:\+|00)33[\s.\-]?(?:\(0\)[\s.\-]?)?[1-9]|0[1-9])(?:[\s.\-]?\d{2}){4}(?!\d)/g)) {
    if (/(fax|telecopie)\W{0,6}$/.test(t.slice(Math.max(0, m.index - 16), m.index))) continue;
    const n = frenchPhone(m[0]);
    if (n) seen.add(n);
  }
  return seen.size === 1 ? [...seen][0] : null;
}

/** Numéro affiché sur le site du commerce : sa page d'accueil, sinon sa page « Contact ». Null si rien de sûr. */
export async function phoneOnSite(url: string, io: FinderIO = netIO): Promise<string | null> {
  const home = await io.page(url).catch(() => null);
  if (!home) return null;
  const direct = phoneOnPage(home.html);
  if (direct) return direct;
  let origin: URL;
  try {
    origin = new URL(home.url);
  } catch {
    return null;
  }
  // Lien « Contact » du même site (adresse ou texte du lien).
  for (const m of home.html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi)) {
    if (!/contact|coordonnees|nous-trouver/i.test(norm(m[1])) && !/contact|coordonnees/i.test(norm(m[2].replace(/<[^>]+>/g, " ")))) continue;
    let link: URL;
    try {
      link = new URL(m[1], origin);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(link.protocol) || link.hostname.replace(/^www\./, "") !== origin.hostname.replace(/^www\./, "")) continue;
    const contact = await io.page(link.toString()).catch(() => null);
    return contact ? phoneOnPage(contact.html) : null;
  }
  return null;
}

/** Arrondissement lisible dans le code postal de Paris, Lyon ou Marseille (« 75012 » → 12). */
function arrondissement(cp: string | undefined): number | null {
  const m = /^(750|751|6900|130)(\d{1,2})$/.exec((cp ?? "").trim());
  const n = m ? Number(m[2]) : 0;
  return n >= 1 && n <= 20 ? n : null;
}

/**
 * Liens de la page qui mènent probablement à la fiche de cet établissement sur le site d'une enseigne :
 * son code postal, sa ville et son arrondissement (« paris-12 »), ou sa rue, dans l'adresse ou le texte du lien.
 * Les plus probables d'abord, sur le même site uniquement.
 */
export function localLinks(html: string, base: string, b: Pick<SiteSearch, "address" | "postalCode" | "city">, hints: string[] = []): string[] {
  let origin: URL;
  try {
    origin = new URL(base);
  } catch {
    return [];
  }
  const flat = (v: string) => ` ${norm(v).replace(/[^a-z0-9]+/g, " ").trim()} `;
  const city = words(b.city).filter((w) => !ORDINAL.test(w)).join(" ");
  const cp = /^\d{4,5}$/.test(b.postalCode?.trim() ?? "") ? b.postalCode.trim() : "";
  const arr = arrondissement(cp);
  const street = words(b.address ?? "", false).filter((w) => w.length >= 4 && !/^\d/.test(w) && !STREET_TYPES.has(w) && !ARTICLES.has(w));
  // « paris12 » dans l'ancienne adresse : « paris 12 ».
  const hinted = hints.map((h) => flat(h.replace(/([a-z])(\d)/gi, "$1 $2").replace(/(\d)([a-z])/gi, "$1 $2")).trim()).filter((h) => h.length >= 4);
  const scored = new Map<string, number>();
  for (const m of html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)["'][^>]*>/gi)) {
    // Texte du lien : jusqu'à sa fermeture, même quand il enveloppe une carte entière (image, titre, adresse).
    const rest = html.slice(m.index + m[0].length, m.index + m[0].length + 1500);
    const inner = rest.slice(0, Math.max(0, rest.search(/<\/a>/i))).replace(/<[^>]+>/g, " ").slice(0, 300);
    let url: URL;
    try {
      url = new URL(m[1], origin);
    } catch {
      continue;
    }
    if (url.hostname.replace(/^www\./, "") !== origin.hostname.replace(/^www\./, "") || !/^https?:$/.test(url.protocol) || url.pathname === "/" || /\.(pdf|jpe?g|png|webp|gif|svg|zip|ics|vcf)$/i.test(url.pathname)) continue;
    let path = url.pathname;
    try {
      path = decodeURIComponent(path);
    } catch {}
    const t = flat(`${path.replace(/[/_.-]+/g, " ")} ${inner}`);
    const compact = t.replace(/ /g, "");
    let score = 0;
    if (cp && t.includes(` ${cp} `)) score += 3;
    if (city && arr && (new RegExp(` ${city} ${arr}(e|er|eme)? `).test(t) || new RegExp(`${city.replace(/ /g, "")}${arr}(e|er|eme)?(\\D|$)`).test(compact))) score += 3;
    for (const h of hinted) if (t.includes(` ${h} `)) score += 3;
    for (const w of street) if (t.includes(` ${w} `)) score += 2;
    // La ville seule ne départage pas les établissements d'une grande ville : elle ne compte que hors arrondissements.
    if (city && !arr && !hinted.length && !/^(paris|lyon|marseille)$/.test(city) && t.includes(` ${city} `)) score += 2;
    if (score < 2) continue;
    url.hash = "";
    const href = url.href;
    scored.set(href, Math.max(scored.get(href) ?? 0, score));
  }
  return [...scored.entries()].sort((a, c) => c[1] - a[1]).map(([href]) => href).slice(0, 3);
}

/**
 * Ce site est-il celui du commerce ? Preuve cherchée sur la page d'accueil, puis sur la page de contact ou les
 * mentions légales, puis sur la page de l'établissement (site d'une enseigne). `local` : la page qui porte le nom
 * de son quartier ou de sa rue, quand elle existe, même sans preuve.
 */
async function evidenceOnSite(home: { html: string; url: string }, b: SiteSearch, io: FinderIO, hints: string[] = []): Promise<{ found: SiteFound | null; local: string | null }> {
  const u = new URL(home.url);
  const root = `${u.protocol}//${u.hostname}/`;
  const locals = localLinks(home.html, home.url, b, hints);
  let evidence = siteEvidence(home.html, b);
  // Commerce indépendant dont l'accueil porte la preuve : c'est son site, inutile d'aller plus loin.
  if (evidence && !hints.length) return { found: { url: root, evidence }, local: null };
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
      if (new URL(next).hostname !== u.hostname) continue;
      const sub = await io.page(next);
      evidence = sub ? siteEvidence(sub.html, b) : null;
      if (evidence) break;
    }
    if (evidence && !hints.length) return { found: { url: root, evidence }, local: null };
  }
  // Site d'une enseigne : la page de l'établissement, quand elle porte la preuve, vaut mieux que l'accueil du réseau.
  for (const href of locals) {
    const sub = await io.page(href);
    const proof = sub ? siteEvidence(sub.html, b) : null;
    if (proof && sub) {
      const page = new URL(sub.url);
      page.hash = "";
      page.search = "";
      return { found: { url: page.href.slice(0, 200), evidence: `${proof.replace(/\.$/, "")} (page de l'établissement).` }, local: href };
    }
  }
  if (evidence) return { found: { url: root, evidence }, local: locals[0] ?? null };
  return { found: null, local: locals[0] ?? null };
}

/** Ce que le nom dit de l'établissement au sein d'une enseigne (« Botanic Barber Paris 12 » → « paris12 »). */
function nameHints(b: Pick<SiteSearch, "name" | "city">): string[] {
  const city = words(b.city).filter((w) => !ORDINAL.test(w)).join(" ");
  if (!city) return [];
  const m = new RegExp(`\\b${city} (\\d{1,2})(e|er|eme)?\\b`).exec(words(b.name, false).join(" "));
  return m ? [`${city.replace(/ /g, "")}${m[1]}`] : [];
}

/**
 * Site sans preuve, mais au nom proche et dans la même ville : son adresse porte un mot propre au commerce et sa page
 * d'accueil cite la ville. Ce peut être un homonyme, ou le commerce lui-même s'il a déménagé ou changé de numéro.
 */
export function namesake(home: { html: string; url: string }, b: Pick<SiteSearch, "name" | "city" | "notMine">): SiteMaybe | null {
  const host = new URL(home.url).hostname.replace(/^www\./, "");
  if ((b.notMine ?? []).includes(host)) return null;
  const town = words(b.city).filter((w) => !ORDINAL.test(w) && !/^(er|e|eme|cedex|arrondissement)$/.test(w));
  if (!town.length) return null;
  const own = words(b.name).filter((w) => w.length >= 5 && !GENERIC.has(w) && !ARTICLES.has(w) && !town.includes(w));
  const label = host.split(".")[0].replace(/-/g, "");
  if (!own.some((w) => label.includes(w))) return null;
  const t = text(home.html);
  // Une page d'attente ou un domaine à vendre ne cite pas la ville du commerce.
  if (t.length < 300 || !new RegExp(`\\b${town.join("[ -]")}\\b`).test(t)) return null;
  const u = new URL(home.url);
  return { url: `${u.protocol}//${u.hostname}/`, note: `Ce site porte un nom proche et cite ${b.city}, mais ni son numéro ni son adresse n'y figurent.` };
}

/**
 * Cherche le site du commerce ; `found` est null si aucune adresse essayée ne montre de preuve.
 * `maybe` : un site au nom proche dans la même ville, sans preuve — proposé à l'utilisateur, jamais retenu d'office.
 */
export async function findWebsite(b: SiteSearch, budgetMs = 30_000, io: FinderIO = netIO): Promise<{ found: SiteFound | null; tried: number; unsure?: boolean; maybe?: SiteMaybe }> {
  const deadline = Date.now() + budgetMs;
  if (!b.phone && !(b.address && (b.postalCode || b.city))) return { found: null, tried: 0 };
  const candidates = siteCandidates(b);
  const looked: (string | null | "incertain")[] = [];
  for (let i = 0; i < candidates.length; i += 8) looked.push(...(await Promise.all(candidates.slice(i, i + 8).map((c) => io.liveHost(c)))));
  // Une adresse restée sans réponse est redemandée seule, une fois le gros des questions passé.
  for (let i = 0; i < candidates.length && Date.now() < deadline; i++) if (looked[i] === "incertain") looked[i] = await io.liveHost(candidates[i]);
  const hosts = [...new Set(looked.filter((h): h is string => Boolean(h) && h !== "incertain"))];
  const unsure = looked.includes("incertain");
  const hints = nameHints(b);
  let maybe: SiteMaybe | undefined;
  // Les adresses qui existent sont lues quatre par quatre ; à preuve égale, la plus probable l'emporte.
  for (let i = 0; i < hosts.length && Date.now() < deadline; i += 4) {
    const hits = await Promise.all(
      hosts.slice(i, i + 4).map(async (host) => {
        const home = await io.page(`https://${host}/`);
        if (!home || NOT_OWN.test(new URL(home.url).hostname)) return null;
        const found = (await evidenceOnSite(home, b, io, hints)).found;
        return { found, maybe: found ? null : namesake(home, b) };
      }),
    );
    const hit = hits.find((h) => h?.found)?.found;
    if (hit) return { found: hit, tried: candidates.length };
    maybe ??= hits.find((h) => h?.maybe)?.maybe ?? undefined;
  }
  // Une adresse n'a pas pu être lue jusqu'au bout : on ne conclut pas à l'absence de site, la recherche sera refaite.
  return { found: null, tried: candidates.length, unsure: unsure || Date.now() > deadline, ...(maybe && { maybe }) };
}

const TWO_LEVEL = new Set(["co.uk", "org.uk", "com.au", "co.nz", "com.br", "co.jp", "com.fr", "asso.fr", "tm.fr", "gouv.fr", "co.za", "com.mx", "com.tr", "co.il", "com.pl"]);

/**
 * Domaine principal au-dessus d'un sous-domaine (« paris12.botanicbarber.com » → « botanicbarber.com »), et ce que
 * le sous-domaine disait (« paris12 »). Null si l'adresse est déjà un domaine principal ou appartient à un hébergeur de pages.
 */
export function parentDomain(host: string): { domain: string; dropped: string[] } | null {
  const labels = host.toLowerCase().replace(/^www\./, "").split(".").filter(Boolean);
  const keep = TWO_LEVEL.has(labels.slice(-2).join(".")) ? 3 : 2;
  if (labels.length <= keep) return null;
  const domain = labels.slice(-keep).join(".");
  if (NOT_OWN.test(domain) || HOSTED.test(domain)) return null;
  return { domain, dropped: labels.slice(0, -keep) };
}

export interface SiteRepair {
  url: string;
  /** Ce qui rattache la nouvelle adresse au commerce. */
  note: string;
}

/**
 * L'adresse enregistrée ne fonctionne plus : on repart du site auquel elle appartenait. Sont essayés la page
 * d'accueil du même site (lien profond cassé), puis le domaine principal (sous-domaine supprimé). La nouvelle
 * adresse n'est retenue que si elle montre le numéro ou l'adresse du commerce, si une page porte le nom de son
 * quartier ou de sa rue, ou si le domaine principal porte un mot propre à son nom.
 */
export async function repairSite(raw: string, b: SiteSearch, io: FinderIO = netIO): Promise<SiteRepair | null> {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase();
  if (!publicHostName(host) || NOT_OWN.test(host)) return null;
  const parent = parentDomain(host);
  const tries: { host: string; hints: string[]; parent: boolean }[] = [];
  if (u.pathname.replace(/\/+$/, "") !== "") tries.push({ host, hints: [], parent: false });
  if (parent) tries.push({ host: parent.domain, hints: parent.dropped, parent: true });
  const ownWords = words(b.name).filter((w) => w.length >= 4 && !GENERIC.has(w) && !ARTICLES.has(w));
  for (const t of tries) {
    const live = t.parent ? await io.liveHost(t.host) : t.host;
    if (!live || live === "incertain") continue;
    const home = await io.page(`https://${live}/`);
    if (!home) continue;
    const final = new URL(home.url);
    if (NOT_OWN.test(final.hostname)) continue;
    const hit = await evidenceOnSite(home, b, io, t.hints);
    if (hit.found) return { url: hit.found.url, note: hit.found.evidence };
    if (hit.local) return { url: hit.local.slice(0, 200), note: "Page de cet établissement sur le site de l'enseigne." };
    // Sans preuve ni page à son nom : le domaine doit au moins porter un mot propre au commerce.
    const label = final.hostname.replace(/^www\./, "").split(".")[0].replace(/-/g, "");
    if (!t.parent || ownWords.some((w) => label.includes(w))) {
      return { url: `${final.protocol}//${final.hostname}/`, note: t.parent ? "Site principal de l'enseigne." : "Page d'accueil du même site." };
    }
  }
  return null;
}
