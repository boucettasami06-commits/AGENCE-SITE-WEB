import "server-only";
import type { SiteReach, SiteStatus } from "../types";
import { NOT_OWN_SITE as SOCIAL } from "../site-category";
import { findWebsite, repairSite, type FinderIO, type SiteSearch } from "./site-finder";

/**
 * Analyse légère de la page d'accueil d'un commerce (mode réel uniquement).
 * On relève des signaux visibles dans la page : ce n'est pas une mesure de
 * la position du site dans les résultats de recherche.
 */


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

export interface SiteAudit {
  siteStatus: SiteStatus;
  siteIssues: string[];
  sitePhone?: string;
  /** Ce que l'adresse a répondu : seul « ok » permet de juger la page. */
  reach: SiteReach;
}

type Probe =
  | { state: "ok"; html: string; finalUrl: string; ms: number }
  | { state: "erreur"; status: number }
  | { state: "protege"; status: number }
  | { state: "introuvable" | "injoignable" | "certificat" };

/** Une lecture de l'adresse, avec la raison précise d'un échec. */
async function probe(url: URL, timeoutMs: number): Promise<Probe> {
  const started = Date.now();
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; site-check)", Accept: "text/html" },
    });
    // Le site existe mais refuse la lecture automatique (pare-feu, limite de débit) : rien à en conclure sur sa qualité.
    if ([401, 403, 429].includes(res.status) || (res.status === 503 && /cloudflare|challenge/i.test(`${res.headers.get("server")} ${res.headers.get("cf-mitigated")}`))) return { state: "protege", status: res.status };
    if (!res.ok) return { state: "erreur", status: res.status };
    return { state: "ok", html: (await res.text()).slice(0, 300_000), finalUrl: res.url || url.href, ms: Date.now() - started };
  } catch (e) {
    const code = String((e as { cause?: { code?: string } }).cause?.code ?? "");
    // Nom de domaine qui n'existe pas (ou plus) : réponse sûre, à la différence d'un délai dépassé.
    if (code === "ENOTFOUND") return { state: "introuvable" };
    if (/CERT|TLS|SSL|SELF_SIGNED|UNABLE_TO_VERIFY/i.test(code)) return { state: "certificat" };
    return { state: "injoignable" };
  }
}

/**
 * Analyse la page d'accueil d'un site. En mode « thorough » (fiches du CRM), un site lent ou en erreur passagère a droit
 * à un second essai plus long, et la version http est essayée quand https ne répond pas : une fiche ne doit pas
 * afficher « site en panne » pour un simple délai. Le mode rapide (résultats de recherche) fait un seul essai court.
 */
export async function auditSite(raw: string, opts: { thorough?: boolean } = {}): Promise<SiteAudit> {
  const url = safeUrl(raw);
  if (!url) return { siteStatus: "faible", siteIssues: ["Adresse de site invalide"], reach: "erreur" };
  if (SOCIAL.test(url.hostname)) {
    return { siteStatus: "faible", siteIssues: ["Seulement une page sur un réseau social ou un annuaire, pas de site propre"], reach: "ok" };
  }
  let got = await probe(url, opts.thorough ? 7000 : 4000);
  let insecure = false;
  if (opts.thorough) {
    if (got.state === "injoignable" || (got.state === "erreur" && got.status >= 500)) {
      await new Promise((r) => setTimeout(r, 1200));
      got = await probe(url, 10_000);
    }
    // Pas de réponse en https, ou certificat refusé : le site ne fonctionne peut-être qu'en http.
    if ((got.state === "injoignable" || got.state === "certificat") && url.protocol === "https:") {
      const plain = new URL(url.href);
      plain.protocol = "http:";
      const second = await probe(plain, 7000);
      if (second.state === "ok" && !second.finalUrl.startsWith("https://")) {
        insecure = got.state === "certificat";
        got = second;
      }
    }
  }
  if (got.state === "introuvable") return { siteStatus: "faible", siteIssues: ["L'adresse enregistrée ne mène à aucun site : ce nom de domaine n'existe pas ou plus"], reach: "introuvable" };
  if (got.state === "certificat") return { siteStatus: "faible", siteIssues: ["Certificat de sécurité invalide ou expiré : le navigateur affiche une alerte avant le site"], reach: "ok" };
  if (got.state === "protege") return { siteStatus: "correct", siteIssues: [], reach: "protege" };
  if (got.state === "erreur") return { siteStatus: "faible", siteIssues: [`Le site répond par une erreur (${got.status})`], reach: "erreur" };
  if (got.state !== "ok") return { siteStatus: "faible", siteIssues: [opts.thorough ? "Le site n'a pas répondu, malgré deux essais" : "Le site n'a pas répondu dans le délai (à revérifier)"], reach: "injoignable" };
  const { html, finalUrl, ms } = got;
  const issues: string[] = [];
  if (insecure) issues.push("Certificat de sécurité invalide ou expiré");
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
  return { siteStatus: weak ? "faible" : "correct", siteIssues: weak ? issues : [], sitePhone: phoneIn(html), reach: "ok" };
}

/** Analyse rapide pour une liste de résultats de recherche : un seul essai court, sans la réponse technique de l'adresse. */
export async function listAudit(raw: string): Promise<Pick<SiteAudit, "siteStatus" | "siteIssues" | "sitePhone">> {
  const { siteStatus, siteIssues, sitePhone } = await auditSite(raw);
  return { siteStatus, siteIssues, ...(sitePhone && { sitePhone }) };
}

export interface SiteInspection extends SiteAudit {
  /** Adresse à retenir : celle d'origine, ou celle retrouvée quand l'ancienne ne fonctionne plus. */
  website: string;
  /** L'adresse d'origine ne fonctionnait plus : ce qui l'a remplacée et pourquoi. */
  fix?: { from: string; note: string };
}

/**
 * Vérification complète du site d'un commerce : la page est lue (deux essais), et si l'adresse enregistrée ne
 * fonctionne plus on cherche où le site se trouve maintenant — page d'accueil du même site, domaine principal
 * de l'enseigne, puis recherche par le nom du commerce. Une adresse de remplacement n'est retenue que si elle répond.
 */
export async function inspectSite(raw: string, b: SiteSearch, io?: FinderIO, audit: (u: string) => Promise<SiteAudit> = (u) => auditSite(u, { thorough: true })): Promise<SiteInspection> {
  const first = await audit(raw);
  if (first.reach === "ok" || first.reach === "protege") return { website: raw, ...first };
  const fix = await repairSite(raw, b, io).catch(() => null);
  if (fix && fix.url !== raw) {
    const second = await audit(fix.url);
    if (second.reach === "ok" || second.reach === "protege") return { website: fix.url, ...second, fix: { from: raw, note: fix.note } };
  }
  // Le nom de domaine a disparu : le commerce a peut-être un autre site, à son nom.
  if (first.reach === "introuvable") {
    const res = await findWebsite(b, 20_000, io).catch(() => null);
    if (res?.found && res.found.url !== raw) {
      const second = await audit(res.found.url);
      if (second.reach === "ok" || second.reach === "protege") return { website: res.found.url, ...second, fix: { from: raw, note: res.found.evidence } };
    }
  }
  return { website: raw, ...first };
}
