import "server-only";
import type { Presence, Prospect } from "../types";

/** Plateformes de réservation, de commande ou d'annuaire reconnues dans les liens d'un site. */
const PLATFORMS: [name: string, host: RegExp][] = [
  ["Planity", /(^|\.)planity\.com$/],
  ["Treatwell", /(^|\.)treatwell\.[a-z.]+$/],
  ["Booksy", /(^|\.)booksy\.com$/],
  ["Fresha", /(^|\.)fresha\.com$/],
  ["Kiute", /(^|\.)kiute\.[a-z]+$/],
  ["Salonkee", /(^|\.)salonkee\.[a-z]+$/],
  ["TheFork", /(^|\.)(thefork|lafourchette)\.[a-z.]+$/],
  ["Zenchef", /(^|\.)zenchef\.com$/],
  ["SevenRooms", /(^|\.)sevenrooms\.com$/],
  ["Guestonline", /(^|\.)guestonline\.[a-z]+$/],
  ["Uber Eats", /(^|\.)ubereats\.com$/],
  ["Deliveroo", /(^|\.)deliveroo\.[a-z.]+$/],
  ["Doctolib", /(^|\.)doctolib\.[a-z]+$/],
  ["Calendly", /(^|\.)calendly\.com$/],
  ["Resalib", /(^|\.)resalib\.fr$/],
  ["Tripadvisor", /(^|\.)tripadvisor\.[a-z.]+$/],
  ["Pages Jaunes", /(^|\.)pagesjaunes\.fr$/],
];
const SOCIALS: [key: "instagram" | "facebook" | "tiktok", host: RegExp][] = [
  ["instagram", /(^|\.)instagram\.com$/],
  ["facebook", /(^|\.)(facebook|fb)\.com$/],
  ["tiktok", /(^|\.)tiktok\.com$/],
];

function publicUrl(raw: string, base?: string): URL | null {
  try {
    const u = new URL(raw, base);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const h = u.hostname.toLowerCase();
    // Jamais d'adresse interne : uniquement des noms de domaine publics.
    if (h === "localhost" || !h.includes(".") || /^[\d.]+$/.test(h) || h.includes(":") || /\.(local|internal|lan|home)$/.test(h)) return null;
    return u;
  } catch {
    return null;
  }
}

/** Range un lien dans la présence s'il mène à un réseau social ou à une plateforme connue. */
export function classify(url: string, into: Presence) {
  const u = publicUrl(url);
  if (!u) return;
  const h = u.hostname.toLowerCase().replace(/^www\./, "");
  const clean = `${u.origin}${u.pathname}`.replace(/\/$/, "");
  for (const [key, re] of SOCIALS) {
    // Une page de partage ou d'accueil du réseau n'est pas le compte du commerce.
    if (re.test(h) && u.pathname.length > 1 && !/^\/(sharer|share|intent|dialog|plugins|tr|p|explore|reel)\b/.test(u.pathname) && !into[key]) into[key] = clean;
  }
  for (const [name, re] of PLATFORMS) {
    if (re.test(h) && u.pathname.length > 1 && !(into.platforms ?? []).some((p) => p.name === name)) into.platforms = [...(into.platforms ?? []), { name, url: clean }];
  }
}

const attr = (tag: string, name: string) => new RegExp(`${name}\\s*=\\s*["']([^"']+)["']`, "i").exec(tag)?.[1];

/**
 * Lit la page d'accueil du commerce (son propre site, public) et relève ses liens vers
 * les réseaux sociaux et les plateformes de réservation, ainsi que ses grandes images.
 */
export async function scanWebsite(raw: string): Promise<Presence> {
  const out: Presence = {};
  const url = publicUrl(raw);
  if (!url) return out;
  // Le « site » est parfois directement une page de réseau social ou de plateforme.
  classify(url.href, out);
  if (out.instagram || out.facebook || out.tiktok || out.platforms?.length) return out;
  let html = "";
  let base = url.href;
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(7000), headers: { "User-Agent": "Mozilla/5.0 (compatible; site-check)", Accept: "text/html" } });
    if (!res.ok) return out;
    base = res.url || base;
    html = (await res.text()).slice(0, 500_000);
  } catch {
    return out;
  }
  for (const m of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attr(m[0], "href");
    const u = href ? publicUrl(href, base) : null;
    if (u) classify(u.href, out);
  }
  // Photos du commerce : l'image de partage, puis les grandes images de la page (ni logos ni pictogrammes).
  const photos: string[] = [];
  const push = (src: string | undefined) => {
    const u = src ? publicUrl(src.split(/\s+/)[0], base) : null;
    if (!u || u.protocol !== "https:" || !/\.(jpe?g|webp|png|avif)(\?|$)/i.test(u.pathname + u.search)) return;
    if (/logo|icon|favicon|sprite|avatar|badge|pixel|placeholder|loader|flag/i.test(u.pathname)) return;
    if (!photos.includes(u.href)) photos.push(u.href);
  };
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) if (/property\s*=\s*["']og:image/i.test(m[0])) push(attr(m[0], "content"));
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const w = Number(attr(m[0], "width"));
    if (w && w < 400) continue;
    push(attr(m[0], "data-src") ?? attr(m[0], "src"));
  }
  if (photos.length) out.photos = photos.slice(0, 8);
  return out;
}

/**
 * Photos que le commerce a publiées sur sa page de réservation (Planity, Treatwell, TheFork…) :
 * on lit uniquement les images que la page déclare elle-même pour les aperçus de lien et les moteurs
 * de recherche (balises « og:image » et données structurées), une page à la fois, à la demande.
 */
export async function platformPhotos(raw: string): Promise<string[]> {
  const url = publicUrl(raw);
  if (!url) return [];
  let html = "";
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(7000), headers: { "User-Agent": "Mozilla/5.0 (compatible; link-preview)", Accept: "text/html" } });
    if (!res.ok) return [];
    html = (await res.text()).slice(0, 800_000);
  } catch {
    return [];
  }
  const photos: string[] = [];
  const push = (src: unknown) => {
    const u = typeof src === "string" ? publicUrl(src.replace(/&amp;/g, "&"), url.href) : null;
    if (!u || u.protocol !== "https:" || /logo|icon|favicon|sprite|avatar|placeholder|default[-_]?(image|cover)|share[-_]?default/i.test(u.pathname)) return;
    if (!photos.includes(u.href)) photos.push(u.href);
  };
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) if (/(property|name)\s*=\s*["'](og:image|og:image:secure_url|twitter:image)["']/i.test(m[0])) push(attr(m[0], "content"));
  // Données structurées (schema.org) : la page y liste souvent toutes les photos de l'établissement.
  const walk = (node: unknown, depth = 0) => {
    if (!node || depth > 6) return;
    if (Array.isArray(node)) return node.slice(0, 40).forEach((x) => walk(x, depth + 1));
    if (typeof node !== "object") return;
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (k === "image" || k === "photo" || k === "photos") {
        for (const x of Array.isArray(v) ? v : [v]) push(typeof x === "string" ? x : (x as { url?: unknown; contentUrl?: unknown } | null)?.url ?? (x as { contentUrl?: unknown } | null)?.contentUrl);
      } else if (typeof v === "object") walk(v, depth + 1);
    }
  };
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      walk(JSON.parse(m[1]));
    } catch {
      // Données illisibles : on s'en passe.
    }
  }
  return photos.slice(0, 8);
}

/** Présence complète d'un prospect : ce qu'on savait déjà, complété par la lecture de son site. */
export async function detectPresence(p: Prospect): Promise<Presence> {
  const found = p.website ? await scanWebsite(p.website) : {};
  return {
    ...found,
    // Ce qui a été saisi à la main ou relevé à l'enregistrement n'est jamais écrasé.
    instagram: p.presence.instagram ?? found.instagram,
    facebook: p.presence.facebook ?? found.facebook,
    tiktok: p.presence.tiktok ?? found.tiktok,
    platforms: [...(p.presence.platforms ?? []), ...(found.platforms ?? []).filter((x) => !(p.presence.platforms ?? []).some((y) => y.name === x.name))],
    checkedAt: new Date().toISOString(),
  };
}
