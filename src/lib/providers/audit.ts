import "server-only";
import type { SiteStatus } from "../types";

/**
 * Analyse légère de la page d'accueil d'un commerce (mode réel uniquement).
 * On relève des signaux visibles dans la page : ce n'est pas une mesure de
 * la position du site dans les résultats de recherche.
 */

const SOCIAL = /(^|\.)(facebook|instagram|linktr|tiktok|x|twitter|linkedin|pagesjaunes|tripadvisor|thefork|planity|booking)\.[a-z.]+$/i;

function safeUrl(raw: string): URL | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const h = u.hostname.toLowerCase();
    // Jamais d'adresse interne : uniquement des noms de domaine publics.
    if (h === "localhost" || !h.includes(".") || /^[\d.]+$/.test(h) || h.includes(":") || /\.(local|internal|lan|home)$/.test(h)) return null;
    return u;
  } catch {
    return null;
  }
}

/** Numéro affiché sur le site du commerce (lien « tel: »), au format français lisible. */
function phoneIn(html: string): string | undefined {
  for (const m of html.matchAll(/href\s*=\s*["']tel:([^"']+)["']/gi)) {
    let d = decodeURIComponent(m[1]).replace(/[^\d+]/g, "");
    if (d.startsWith("+33")) d = `0${d.slice(3)}`;
    else if (d.startsWith("0033")) d = `0${d.slice(4)}`;
    if (/^0[1-9]\d{8}$/.test(d)) return d.replace(/(\d{2})(?=\d)/g, "$1 ");
    if (/^\+\d{8,14}$/.test(d)) return d;
  }
  return undefined;
}

export async function auditSite(raw: string): Promise<{ siteStatus: SiteStatus; siteIssues: string[]; sitePhone?: string }> {
  const url = safeUrl(raw);
  if (!url) return { siteStatus: "faible", siteIssues: ["Adresse de site invalide"] };
  if (SOCIAL.test(url.hostname)) {
    return { siteStatus: "faible", siteIssues: ["Seulement une page sur un réseau social ou un annuaire, pas de site propre"] };
  }
  const started = Date.now();
  let html = "";
  let finalUrl = url.href;
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(4000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; site-check)", Accept: "text/html" },
    });
    if (!res.ok) return { siteStatus: "faible", siteIssues: [`Le site répond par une erreur (${res.status})`] };
    finalUrl = res.url || finalUrl;
    html = (await res.text()).slice(0, 300_000);
  } catch {
    return { siteStatus: "faible", siteIssues: ["Le site ne répond pas ou met trop de temps à répondre"] };
  }
  const ms = Date.now() - started;
  const issues: string[] = [];
  if (!finalUrl.startsWith("https://")) issues.push("Pas de connexion sécurisée (https)");
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) issues.push("Non adapté aux téléphones");
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() ?? "";
  if (title.length < 5) issues.push("Pas de titre pour les moteurs de recherche");
  if (!/<meta[^>]+name=["']description["'][^>]+content=["'][^"']{20,}/i.test(html) && !/<meta[^>]+content=["'][^"']{20,}["'][^>]+name=["']description["']/i.test(html)) {
    issues.push("Aucune description pour les moteurs de recherche");
  }
  if (!/<h1[\s>]/i.test(html)) issues.push("Pas de titre principal dans la page");
  if (ms > 4000) issues.push("Site lent à charger");
  if (/<(font|marquee|frameset|center)[\s>]/i.test(html) || /<table[^>]+(cellpadding|bgcolor)/i.test(html)) issues.push("Mise en page d'ancienne génération");
  // « Non adapté aux téléphones » suffit à lui seul ; sinon il faut au moins deux points.
  const weak = issues.includes("Non adapté aux téléphones") || issues.length >= 2;
  return { siteStatus: weak ? "faible" : "correct", siteIssues: weak ? issues : [], sitePhone: phoneIn(html) };
}
