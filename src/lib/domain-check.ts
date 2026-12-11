import "server-only";

/**
 * Disponibilité d'un nom de domaine, à partir de sources publiques :
 * le registre de l'extension (RDAP), puis à défaut la présence de serveurs DNS.
 * Aucun résultat inventé : si rien ne répond, l'état est « inconnu ».
 */

export type DomainState = "libre" | "pris" | "inconnu";

const cache = new Map<string, { at: number; state: DomainState }>();
const TTL = 10 * 60 * 1000;

async function rdap(domain: string): Promise<DomainState> {
  const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
    headers: { Accept: "application/rdap+json" },
    signal: AbortSignal.timeout(5000),
    cache: "no-store",
  });
  if (res.status === 200) return "pris";
  if (res.status === 404) return "libre";
  return "inconnu";
}

/** Un domaine sans aucun serveur DNS (NXDOMAIN) est très probablement libre. */
async function dns(domain: string): Promise<DomainState> {
  const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=NS`, {
    signal: AbortSignal.timeout(4000),
    cache: "no-store",
  });
  if (!res.ok) return "inconnu";
  const data = (await res.json()) as { Status?: number; Answer?: unknown[] };
  if (data.Status === 3) return "libre";
  if (data.Status === 0 && data.Answer?.length) return "pris";
  return "inconnu";
}

export async function domainState(domain: string): Promise<DomainState> {
  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < TTL) return hit.state;
  let state = await rdap(domain).catch(() => "inconnu" as const);
  if (state === "inconnu") state = await dns(domain).catch(() => "inconnu" as const);
  if (state !== "inconnu") {
    if (cache.size > 500) cache.clear();
    cache.set(domain, { at: Date.now(), state });
  }
  return state;
}
