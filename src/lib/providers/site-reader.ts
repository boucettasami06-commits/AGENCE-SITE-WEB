import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { Presence } from "../types";
import { presenceFromHtml } from "./presence";

/** Ce qu'on a pu relever sur le site actuel d'un commerce : uniquement ce qui y est réellement écrit. */
export interface ExistingSite {
  url: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  postalCode: string | null;
  city: string | null;
  photos: string[];
}

/** Ce qu'une page publique dit d'un commerce : les coordonnées relevées, et de quoi reconnaître son métier. */
export interface PageFacts extends ExistingSite {
  title: string | null;
  /** Description publiée par la page (balise « description »). */
  description: string | null;
  /** Types schema.org déclarés (« HairSalon », « Restaurant »…). */
  types: string[];
  /** Nom du commerce déclaré dans les données structurées de la page (le plus sûr), s'il y en a un. */
  schemaName: string | null;
  /** Premier grand titre de la page. */
  heading: string | null;
  /** Texte visible de la page, tronqué. */
  text: string;
  /** Liens vers ses réseaux sociaux et ses plateformes. */
  presence: Presence;
}

const PRIVATE_V4 = [/^0\./, /^10\./, /^127\./, /^169\.254\./, /^172\.(1[6-9]|2\d|3[01])\./, /^192\.168\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./, /^22[4-9]\./, /^2[3-5]\d\./];

/** Adresse IP interne, locale ou réservée : on ne s'y connecte jamais. */
function privateIp(ip: string) {
  if (isIP(ip) === 4) return PRIVATE_V4.some((re) => re.test(ip));
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return privateIp(v.slice(7));
  return v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe8") || v.startsWith("fe9") || v.startsWith("fea") || v.startsWith("feb") || v.startsWith("ff");
}

/** Adresse web publique (http ou https, nom de domaine qui ne mène pas à un réseau interne), sinon null. */
export async function safeUrl(raw: string, base?: string): Promise<URL | null> {
  let u: URL;
  try {
    const text = raw.trim();
    u = new URL((base || /^https?:\/\//i.test(text)) ? text : `https://${text}`, base);
  } catch {
    return null;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (u.username || u.password || (u.port && u.port !== "80" && u.port !== "443")) return null;
  const h = u.hostname.toLowerCase();
  if (h === "localhost" || !h.includes(".") || isIP(h) || h.startsWith("[") || /\.(local|internal|lan|home|localhost)$/.test(h)) return null;
  try {
    const ips = await lookup(h, { all: true });
    if (!ips.length || ips.some((a) => privateIp(a.address))) return null;
  } catch {
    return null;
  }
  return u;
}

/** Lit une page publique en suivant au plus quatre redirections, chacune revérifiée. */
async function readPage(start: URL): Promise<{ html: string; url: string } | null> {
  let url = start;
  for (let hop = 0; hop < 5; hop++) {
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; site-check)", Accept: "text/html,application/xhtml+xml" },
    });
    if (res.status >= 300 && res.status < 400) {
      const next = res.headers.get("location");
      const target = next ? await safeUrl(next, url.href) : null;
      if (!target) return null;
      url = target;
      continue;
    }
    if (!res.ok || !/html/i.test(res.headers.get("content-type") ?? "html")) return null;
    const reader = res.body?.getReader();
    if (!reader) return null;
    // Au plus 600 Ko : la page d'accueil suffit.
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (size < 600_000) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.length;
    }
    await reader.cancel().catch(() => undefined);
    const html = new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks));
    return { html, url: url.href };
  }
  return null;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", ecirc: "ê", ocirc: "ô", rsquo: "’", ndash: "–", mdash: "—" };
export const entities = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n: string) => ENTITIES[n.toLowerCase()] ?? m);
const decode = (s: string) => entities(s).replace(/\s+/g, " ").trim();

const attr = (tag: string, name: string) => new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1];

/** Objets schema.org (JSON-LD) de la page, à plat. */
export function structured(html: string): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      out.push(o);
      if (o["@graph"]) walk(o["@graph"]);
    }
  };
  for (const m of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      walk(JSON.parse(m[1].trim()));
    } catch {
      /* bloc illisible : ignoré */
    }
  }
  return out;
}

/** Contenu d'une balise meta (name ou property), sinon null. */
function meta(html: string, key: string): string | null {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (new RegExp(`\\b(?:name|property)\\s*=\\s*["']${key}["']`, "i").test(m[0])) {
      const v = attr(m[0], "content");
      if (v && decode(v)) return decode(v).slice(0, 400);
    }
  }
  return null;
}

const str = (v: unknown) => (typeof v === "string" && v.trim() ? decode(v) : null);

/** Numéro français ou suisse mis en forme, sinon null. */
function phoneOf(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("0033")) d = `+33${d.slice(4)}`;
  if (d.startsWith("+33") && d.length === 12) d = `0${d.slice(3)}`;
  if (/^0[1-9]\d{8}$/.test(d)) return d.replace(/(\d{2})(?=\d)/g, "$1 ").trim();
  if (/^\+41\d{9}$/.test(d)) return `+41 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
  if (/^0\d{9}$/.test(d)) return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}`;
  return null;
}

const emailOf = (raw: string | null | undefined) => {
  const v = (raw ?? "").trim().toLowerCase().replace(/^mailto:/, "").split("?")[0];
  return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(v) && !/\.(png|jpe?g|webp|gif|svg)$/.test(v) && !/(example|sentry|wixpress|domain)\./.test(v) ? v : null;
};

const GENERIC_TITLE = /^(accueil|home|bienvenue|welcome|page d'accueil|site officiel|official site)$/i;

/** Nom du commerce : données structurées, nom du site, puis titre de la page sans les mots génériques. */
function nameOf(html: string, business: Record<string, unknown> | undefined): string | null {
  const fromSchema = str(business?.name);
  if (fromSchema) return fromSchema.slice(0, 120);
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (/property\s*=\s*["']og:site_name/i.test(m[0])) {
      const v = attr(m[0], "content");
      if (v && decode(v)) return decode(v).slice(0, 120);
    }
  }
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  if (!title) return null;
  const parts = decode(title)
    .split(/\s+[|\-–—:•·]\s+/)
    .map((x) => x.trim())
    .filter((x) => x && !GENERIC_TITLE.test(x));
  if (!parts.length) return null;
  // Le nom est d'ordinaire la partie la plus courte (« Boulangerie Martin | Pain au levain à Lyon »).
  return parts.reduce((a, b) => (b.length < a.length ? b : a)).slice(0, 120);
}

const STREET = /\b(\d{1,4}(?:\s?(?:bis|ter))?,?\s+(?:rue|avenue|av\.|boulevard|bd|place|chemin|all[ée]e|quai|route|impasse|cours|square|passage|faubourg|esplanade|promenade|rte|ch\.)\s+[^,<>\n\d]{2,60})/i;
const POSTAL = /\b((?:[0-8]\d|9[0-8])\d{3})\s+([A-ZÉÈÀÂÎÔ][A-Za-zÀ-ÿ'’ -]{1,40}?)(?=\s*(?:[,.<\n|–—-]|$|\s(?:France|Tél|Tel|T[ée]l[ée]phone|\d)))/;

/** Lit une page publique et relève ce qui y est écrit sur le commerce. Rien n'est deviné : un champ introuvable reste vide. */
export async function readPageFacts(raw: string): Promise<PageFacts | null> {
  const start = await safeUrl(raw);
  if (!start) return null;
  const page = await readPage(start).catch(() => null);
  return page && pageFacts(page.html, page.url);
}

/** Ce qu'une page déjà lue dit du commerce (aucun accès au réseau). */
export function pageFacts(html: string, url: string): PageFacts {
  const objects = structured(html);
  const business = objects.find((o) => {
    const t = ([] as unknown[]).concat(o["@type"] ?? []).join(" ");
    return /business|restaurant|store|shop|salon|hotel|bakery|cafe|bar|dentist|physician|clinic|organization|place|service|agent|contractor|plumber|electrician|garage|spa|gym|club|studio|parlor|lodging|company/i.test(t) && (o.address || o.telephone || o.name);
  });
  const address = (business?.address && typeof business.address === "object" ? ([] as unknown[]).concat(business.address)[0] : null) as Record<string, unknown> | null;
  // Texte visible, une ligne par élément : l'adresse et la ville ne débordent pas sur le bloc suivant.
  const text = entities(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, "\n"))
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/\s*\n\s*/g, "\n");

  const tel = [...html.matchAll(/href\s*=\s*["']tel:([^"']+)["']/gi)].map((m) => phoneOf(decodeURIComponent(m[1]))).find(Boolean);
  const phone = phoneOf(str(business?.telephone)) ?? tel ?? phoneOf(/(?:\+33\s?|\b0)[1-9](?:[\s.-]?\d{2}){4}\b/.exec(text)?.[0]) ?? null;

  const presence = presenceFromHtml(html, url);
  const email =
    emailOf(str(business?.email)) ??
    emailOf(presence.email) ??
    emailOf(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.exec(text)?.[0]) ??
    null;

  let street = str(address?.streetAddress);
  let postalCode = str(address?.postalCode);
  let city = str(address?.addressLocality);
  if (!street) street = STREET.exec(text)?.[1]?.trim() ?? null;
  if (!postalCode || !city) {
    const m = POSTAL.exec(text);
    if (m) {
      postalCode ??= m[1];
      city ??= m[2].trim();
    }
  }
  return {
    url,
    name: nameOf(html, business),
    phone,
    email,
    address: street ? street.replace(/,$/, "").slice(0, 160) : null,
    postalCode: postalCode ? postalCode.slice(0, 10) : null,
    city: city ? city.slice(0, 80) : null,
    photos: presence.photos ?? [],
    title: decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").slice(0, 200) || null,
    description: meta(html, "description") ?? meta(html, "og:description"),
    schemaName: str(business?.name)?.slice(0, 120) ?? null,
    heading: decode((/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "").replace(/<[^>]+>/g, " ")).slice(0, 120) || null,
    types: [...new Set(objects.flatMap((o) => ([] as unknown[]).concat(o["@type"] ?? []).filter((t): t is string => typeof t === "string")))].slice(0, 12),
    text: text.replace(/\n+/g, "\n").trim().slice(0, 7000),
    presence,
  };
}

/**
 * Lit la page d'accueil publique d'un commerce et relève ce qui y est écrit : nom, téléphone, e-mail,
 * adresse et photos. Rien n'est deviné : un champ introuvable reste vide.
 */
export async function readExistingSite(raw: string): Promise<ExistingSite | null> {
  const f = await readPageFacts(raw);
  return f && { url: f.url, name: f.name, phone: f.phone, email: f.email, address: f.address, postalCode: f.postalCode, city: f.city, photos: f.photos };
}
