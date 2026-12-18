import "server-only";

/**
 * Hébergeur des sites (Vercel) : rattachement d'un nom de domaine au projet, preuve de contrôle,
 * valeurs DNS attendues, et lecture du registre (disponibilité, prix).
 * Tout est réel : sans jeton configuré, rien n'est simulé et l'appelant le signale.
 * Aucun achat n'est fait ici : un domaine s'achète chez le fournisseur, par la personne qui le règle.
 */

const TOKEN = process.env.VERCEL_API_TOKEN ?? "";
const PROJECT = process.env.VERCEL_PROJECT_ID ?? "";
const TEAM = process.env.VERCEL_TEAM_ID ?? "";
/** Adresse de l'API ; ne se change que pour les essais automatisés. */
const API = (process.env.VERCEL_API_URL ?? "https://api.vercel.com").replace(/\/+$/, "");

export const HOST_NAME = "Vercel";
export const hostingEnabled = () => Boolean(TOKEN && PROJECT);

/**
 * Nom de domaine propre à partir d'une saisie libre : « MonRestaurant.fr », « www.monrestaurant.fr »
 * ou une adresse collée (« https://www.monrestaurant.fr/menu?x=1 »). Le « www » est retiré.
 */
export function cleanDomain(raw: string): string | null {
  let host = raw.trim().toLowerCase();
  if (!host || host.length > 300) return null;
  host = host.replace(/^[a-z][a-z0-9+.-]*:\/\//, "").replace(/^[^/@]*@/, "");
  try {
    // L'analyse d'adresse convertit aussi les noms accentués (« café.fr ») dans leur forme technique.
    host = new URL(`http://${host}`).hostname;
  } catch {
    return null;
  }
  const d = host.replace(/\.$/, "").replace(/^www\./, "");
  const ok = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z][a-z0-9-]{0,61}[a-z0-9]$/.test(d);
  return ok && d.length <= 100 ? d : null;
}

export class HostError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const url = `${API}${path}${TEAM ? `${path.includes("?") ? "&" : "?"}teamId=${TEAM}` : ""}`;
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* réponse non JSON */
  }
  if (!res.ok) {
    const e = (data as { error?: { code?: string; message?: string }; code?: string; message?: string } | null) ?? {};
    if (res.status !== 404) console.warn(`[domaines] ${method} ${path} → ${res.status} ${text.slice(0, 300)}`);
    throw new HostError(res.status, e.error?.code ?? e.code ?? "", e.error?.message ?? e.message ?? `Erreur ${res.status}`);
  }
  return data as T;
}

const enc = encodeURIComponent;

/** Domaine tel que le projet d'hébergement le connaît. */
export interface HostDomain {
  name: string;
  /** Domaine racine dont dépend ce nom (« monrestaurant.fr » pour « www.monrestaurant.fr »). */
  apexName: string;
  /** Faux tant que l'hébergeur attend une preuve de contrôle. */
  verified: boolean;
  verification?: { type: string; domain: string; value: string; reason?: string }[];
  redirect?: string | null;
}

/** Le domaine tel qu'il est rattaché au projet, ou null s'il ne l'est pas. */
export async function hostDomain(name: string): Promise<HostDomain | null> {
  try {
    return await call<HostDomain>("GET", `/v9/projects/${PROJECT}/domains/${enc(name)}`);
  } catch (e) {
    if ((e as HostError).status === 404) return null;
    throw e;
  }
}

/** Rattache un nom au projet (sans effet s'il l'est déjà). `redirect` : nom vers lequel il renvoie. */
export async function hostAttach(name: string, redirect?: string): Promise<HostDomain> {
  const existing = await hostDomain(name);
  if (existing) return existing;
  try {
    return await call<HostDomain>("POST", `/v10/projects/${PROJECT}/domains`, redirect ? { name, redirect, redirectStatusCode: 308 } : { name });
  } catch (e) {
    // Deux demandes simultanées : l'autre vient de le rattacher.
    const again = await hostDomain(name).catch(() => null);
    if (again) return again;
    throw e;
  }
}

/** Demande à l'hébergeur de contrôler la preuve (enregistrement TXT) ; renvoie l'état à jour. */
export async function hostVerify(name: string): Promise<HostDomain | null> {
  try {
    return await call<HostDomain>("POST", `/v9/projects/${PROJECT}/domains/${enc(name)}/verify`);
  } catch {
    return hostDomain(name).catch(() => null);
  }
}

export interface HostConfig {
  /** Vrai tant que les DNS ne pointent pas vers l'hébergeur. */
  misconfigured: boolean;
  recommendedIPv4?: { rank: number; value: string[] }[];
  recommendedCNAME?: { rank: number; value: string }[];
  aValues?: string[];
  cnames?: string[];
  /** « zeit.world » : les DNS du domaine sont gérés par l'hébergeur lui-même. */
  serviceType?: string;
}

/** Réglages DNS du domaine vus par l'hébergeur, avec les valeurs qu'il recommande. */
export async function hostConfig(name: string): Promise<HostConfig> {
  return call<HostConfig>("GET", `/v6/domains/${enc(name)}/config?projectIdOrName=${enc(PROJECT)}`);
}

/** Le domaine est-il enregistré dans le compte de l'hébergeur (acheté chez lui avec ce compte) ? */
export async function hostOwns(name: string): Promise<boolean> {
  try {
    await call("GET", `/v5/domains/${enc(name)}`);
    return true;
  } catch {
    return false;
  }
}

export async function hostDetach(name: string) {
  await call("DELETE", `/v9/projects/${PROJECT}/domains/${enc(name)}`).catch(() => null);
}

/** Disponibilité à l'enregistrement, d'après le registre de l'hébergeur (lecture seule). */
export async function hostAvailability(domains: string[]): Promise<Record<string, boolean>> {
  if (!domains.length) return {};
  const { results } = await call<{ results: { domain: string; available: boolean }[] }>("POST", "/v1/registrar/domains/availability", { domains });
  return Object.fromEntries(results.map((r) => [r.domain, r.available]));
}

/** Prix pour un an chez l'hébergeur, en dollars ; null si cette extension n'y est pas vendue. */
export async function hostPrice(domain: string): Promise<{ amount: number; renewal: number | null } | null> {
  try {
    const p = await call<{ purchasePrice: number; renewalPrice?: number }>("GET", `/v1/registrar/domains/${enc(domain)}/price`);
    return typeof p.purchasePrice === "number" ? { amount: p.purchasePrice, renewal: typeof p.renewalPrice === "number" ? p.renewalPrice : null } : null;
  } catch {
    return null;
  }
}
