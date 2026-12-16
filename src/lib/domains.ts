import "server-only";
import { userError } from "./errors";

/**
 * Noms de domaine des clients, via l'API Vercel (registre + rattachement au projet).
 * Tout est réel : sans jeton configuré, rien n'est simulé et l'appelant le signale.
 */

const TOKEN = process.env.VERCEL_API_TOKEN ?? "";
const PROJECT = process.env.VERCEL_PROJECT_ID ?? "";
const TEAM = process.env.VERCEL_TEAM_ID ?? "";
const API = "https://api.vercel.com";

export const domainsEnabled = () => Boolean(TOKEN && PROJECT);

/** Coordonnées du titulaire des noms de domaine (obligatoires pour un achat), en JSON dans DOMAIN_CONTACT. */
export function registrant(): Record<string, string> | null {
  try {
    const c = JSON.parse(process.env.DOMAIN_CONTACT ?? "") as Record<string, string>;
    const need = ["firstName", "lastName", "email", "phone", "address1", "city", "state", "zip", "country"];
    return need.every((k) => typeof c[k] === "string" && c[k]) ? c : null;
  } catch {
    return null;
  }
}

/** Comptes autorisés à acheter un nom de domaine (e-mails séparés par des virgules dans DOMAIN_BUYERS). */
export function mayBuy(email: string | null) {
  if (!email) return false;
  const list = (process.env.DOMAIN_BUYERS ?? "").toLowerCase().split(",").map((x) => x.trim()).filter(Boolean);
  return list.includes(email.toLowerCase());
}

export function cleanDomain(raw: string): string | null {
  const d = raw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  return /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/.test(d) && d.length <= 100 ? d : null;
}

class VercelError extends Error {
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
    signal: AbortSignal.timeout(25000),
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
    console.warn(`[domaines] ${method} ${path} → ${res.status} ${text.slice(0, 300)}`);
    throw new VercelError(res.status, e.error?.code ?? e.code ?? "", e.error?.message ?? e.message ?? `Erreur ${res.status}`);
  }
  return data as T;
}

export interface DomainQuote {
  domain: string;
  available: boolean;
  /** Prix d'achat pour un an, en dollars (facturé sur le compte Vercel de la plateforme). */
  price: number | null;
  renewal: number | null;
}

export async function quoteDomain(domain: string): Promise<DomainQuote> {
  const d = encodeURIComponent(domain);
  const { available } = await call<{ available: boolean }>("GET", `/v1/registrar/domains/${d}/availability`);
  if (!available) return { domain, available, price: null, renewal: null };
  try {
    const p = await call<{ purchasePrice: number; renewalPrice: number }>("GET", `/v1/registrar/domains/${d}/price`);
    return { domain, available, price: p.purchasePrice, renewal: p.renewalPrice };
  } catch {
    // Extension non vendue par ce registre.
    return { domain, available: false, price: null, renewal: null };
  }
}

/** Achat ferme (non remboursable) : le prix attendu doit correspondre au prix en vigueur. */
export async function buyDomain(domain: string, expectedPrice: number) {
  const contact = registrant();
  if (!contact) throw userError("Les coordonnées du titulaire des noms de domaine ne sont pas configurées.");
  await call("POST", `/v1/registrar/domains/${encodeURIComponent(domain)}/buy`, {
    autoRenew: true,
    years: 1,
    expectedPrice,
    contactInformation: contact,
  });
}

/** Rattache le domaine (et « www ») au projet : Vercel sert alors le site et délivre le certificat HTTPS. */
export async function attachDomain(domain: string) {
  for (const body of [{ name: domain }, { name: `www.${domain}`, redirect: domain, redirectStatusCode: 308 }]) {
    try {
      await call("POST", `/v10/projects/${PROJECT}/domains`, body);
    } catch (e) {
      const err = e as VercelError;
      // Déjà rattaché à ce projet : rien à faire.
      if (!(err.status === 400 || err.status === 409) || !/already|in use by (this|your)/i.test(err.message + err.code)) {
        if (/in use|taken|owned/i.test(err.message)) throw userError("Ce nom de domaine est déjà utilisé par un autre projet ou un autre compte.");
        if (body.name === domain) throw userError("Le nom de domaine n'a pas pu être rattaché au site.");
      }
    }
  }
}

/** Les réglages DNS du domaine pointent-ils bien vers le site ? */
export async function domainReady(domain: string) {
  try {
    const c = await call<{ misconfigured: boolean }>("GET", `/v6/domains/${encodeURIComponent(domain)}/config`);
    return !c.misconfigured;
  } catch {
    return false;
  }
}

export async function detachDomain(domain: string) {
  for (const name of [`www.${domain}`, domain]) {
    await call("DELETE", `/v9/projects/${PROJECT}/domains/${encodeURIComponent(name)}`).catch(() => null);
  }
}
