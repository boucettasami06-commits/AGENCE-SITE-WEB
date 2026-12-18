import "server-only";
import { revalidatePath } from "next/cache";
import { domainState } from "./domain-check";
import { SITE_HEADER, type DomainOffer, type DomainState } from "./domain-shared";
import { HostError, cleanDomain, hostAttach, hostAvailability, hostConfig, hostOwns, hostPrice, hostVerify, hostingEnabled, type HostConfig, type HostDomain } from "./domains";
import { slugify } from "./geo";
import type { Repo } from "./store/types";
import type { DomainInfo, DomainRecord, DomainStatus, Prospect } from "./types";

/**
 * Raccordement d'un nom de domaine au site d'un prospect.
 * Une seule fonction fait avancer la demande, d'où qu'elle soit relancée (clic, rechargement, vérification
 * en arrière-plan) : elle relit l'état réel chez l'hébergeur et sur le domaine, sans rien supposer.
 */

/** Délai au-delà duquel un domaine dont les DNS sont bons, mais qui n'affiche pas le site, demande une action. */
const STUCK_MS = 6 * 3600 * 1000;

const strip = (v: string) => v.replace(/\.$/, "");

/** Le domaine répond-il en HTTPS en affichant ce site ? « autre » : il répond autre chose ; « muet » : il ne répond pas. */
export async function siteAnswers(domain: string, slug: string): Promise<"ok" | "autre" | "muet"> {
  // DOMAIN_CHECK_ORIGIN ne sert qu'aux essais automatisés : un relais local y joue le rôle du domaine.
  const relay = process.env.DOMAIN_CHECK_ORIGIN?.replace(/\/+$/, "");
  try {
    const res = await fetch(relay ? `${relay}/?host=${encodeURIComponent(domain)}` : `https://${domain}/`, {
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return res.status === 200 && res.headers.get(SITE_HEADER) === slug ? "ok" : "autre";
  } catch {
    return "muet";
  }
}

/** Le domaine affiche-t-il déjà un site (qui n'est pas servi par nous) ? */
export async function servesAnotherSite(domain: string): Promise<boolean> {
  for (const url of [`https://${domain}/`, `http://${domain}/`]) {
    try {
      const res = await fetch(url, { redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (res.headers.get(SITE_HEADER)) return false;
      if (res.status < 400) return true;
    } catch {
      /* pas de réponse à cette adresse */
    }
  }
  return false;
}

/** Le domaine reçoit-il des e-mails (enregistrements MX) ? null si la question n'a pas pu être posée. */
export async function hasMail(domain: string): Promise<boolean | null> {
  try {
    const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`, { signal: AbortSignal.timeout(4000), cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { Answer?: { type: number; data?: string }[] };
    // « 0 . » : enregistrement MX vide, qui déclare justement l'absence de messagerie.
    return Boolean(data.Answer?.some((a) => a.type === 15 && !/^\d+\s+\.$/.test(a.data ?? "")));
  } catch {
    return null;
  }
}

/** Le domaine est-il enregistré auprès du registre ? null si aucune source n'a répondu. */
export async function isRegistered(domain: string): Promise<boolean | null> {
  if (hostingEnabled()) {
    try {
      const a = (await hostAvailability([domain]))[domain];
      if (typeof a === "boolean") return !a;
    } catch {
      /* registre de l'hébergeur indisponible : source publique ci-dessous */
    }
  }
  const s = await domainState(domain);
  return s === "inconnu" ? null : s === "pris";
}

/** Valeurs DNS à créer chez le fournisseur, telles que l'hébergeur les donne pour ce domaine. */
function buildRecords(domain: string, pd: HostDomain, cfg: HostConfig, cfgWww: HostConfig | null): DomainRecord[] {
  const apex = pd.apexName === domain;
  const rel = (name: string) => (name === pd.apexName ? "@" : name.endsWith(`.${pd.apexName}`) ? name.slice(0, -pd.apexName.length - 1) : name);
  const best = <T,>(list: { rank: number; value: T }[] | undefined) => [...(list ?? [])].sort((a, b) => a.rank - b.rank)[0]?.value;
  const cname = (c: HostConfig) => strip(best(c.recommendedCNAME) ?? "cname.vercel-dns.com");
  const records: DomainRecord[] = [];
  if (!pd.verified) {
    for (const v of pd.verification ?? []) {
      if (v.type === "TXT") records.push({ type: "TXT", name: rel(v.domain), value: v.value, purpose: "preuve", ok: false });
    }
  }
  if (apex) {
    records.push({ type: "A", name: "@", value: best(cfg.recommendedIPv4)?.[0] ?? "76.76.21.21", purpose: "site", ok: !cfg.misconfigured });
    records.push({ type: "CNAME", name: "www", value: cname(cfgWww ?? cfg), purpose: "www", ok: cfgWww ? !cfgWww.misconfigured : undefined });
  } else {
    records.push({ type: "CNAME", name: rel(domain), value: cname(cfg), purpose: "site", ok: !cfg.misconfigured });
  }
  return records;
}

/**
 * Fait avancer une demande d'un cran, selon l'état réel.
 * `purchased` : l'utilisateur déclare avoir acheté le domaine (ce qui ne prouve rien : la suite le vérifie).
 */
export async function advance(cur: DomainState, site: { slug: string; published: boolean } | null, opts: { purchased?: boolean } = {}): Promise<DomainState> {
  const domain = cur.domain;
  if (!domain || cur.status === "aucun") return cur;
  const stamp = new Date().toISOString();
  const base: DomainInfo = { ...cur.info, checkedAt: stamp, problem: null, detail: null };
  const out = (status: DomainStatus, extra: Partial<DomainInfo> = {}): DomainState => ({ domain, status, info: { ...base, ...extra } });
  const unchanged = (): DomainState => ({ ...cur, info: { ...cur.info, checkedAt: stamp } });

  if (cur.status === "achat") {
    // Acheté chez l'hébergeur avec le compte de la plateforme : l'achat est confirmé par son API, la suite est automatique.
    const owned = hostingEnabled() && (await hostOwns(domain));
    if (!owned) {
      if (!opts.purchased) return unchanged();
      if ((await isRegistered(domain)) === false) return out("achat", { problem: "non_enregistre" });
    }
  }
  if (!site) return out("action", { problem: "site" });
  if (!site.published) return out("action", { problem: "publication" });

  const connected = (extra: Partial<DomainInfo> = {}) => out("connecte", { ...extra, pendingSince: null, connectedAt: cur.info.connectedAt ?? stamp });
  if (!hostingEnabled()) {
    // Sans accès à l'hébergeur, rien ne peut être rattaché d'ici ; l'état réel du domaine reste vérifiable.
    return (await siteAnswers(domain, site.slug)) === "ok" ? connected() : out("action", { problem: "hebergeur" });
  }

  try {
    let pd = await hostAttach(domain);
    const apex = pd.apexName === domain;
    // Domaine racine : « www » est rattaché aussi, et renvoie vers l'adresse principale.
    const www = apex ? await hostAttach(`www.${domain}`, domain).catch(() => null) : null;
    if (!pd.verified) pd = (await hostVerify(domain)) ?? pd;
    const cfg = await hostConfig(domain);
    const cfgWww = www ? await hostConfig(`www.${domain}`).catch(() => null) : null;
    const common: Partial<DomainInfo> = { attached: true, apex, managed: cfg.serviceType === "zeit.world", records: buildRecords(domain, pd, cfg, cfgWww) };
    if (!pd.verified || cfg.misconfigured) return out("dns", { ...common, pendingSince: null });
    const live = await siteAnswers(domain, site.slug);
    if (live === "ok") return connected(common);
    // DNS en place : l'hébergeur délivre le certificat HTTPS, ce qui prend d'ordinaire quelques minutes.
    const since = cur.info.pendingSince ?? stamp;
    if (Date.now() - Date.parse(since) > STUCK_MS) return out("action", { ...common, pendingSince: since, problem: "delai" });
    return out("verification", { ...common, pendingSince: since });
  } catch (e) {
    if (e instanceof HostError) {
      if (e.status === 409) return out("action", { problem: "conflit" });
      if (e.status === 403 || e.status === 400) return out("action", { problem: "refus", detail: e.message.slice(0, 200) });
      if (e.status === 401) return out("action", { problem: "hebergeur" });
    }
    // Panne passagère (réseau, hébergeur saturé) : l'état connu est gardé, la prochaine vérification reprendra.
    console.warn(`[domaines] ${domain} : ${(e as Error).message}`);
    return unchanged();
  }
}

const sameState = (a: DomainState, b: DomainState) => {
  const bare = (i: DomainInfo) => JSON.stringify({ ...i, checkedAt: undefined });
  return a.domain === b.domain && a.status === b.status && bare(a.info) === bare(b.info);
};

export const stateOf = (p: Prospect): DomainState => ({ domain: p.domain, status: p.domainStatus, info: p.domainInfo ?? {} });

/**
 * Relit la demande d'un prospect, la fait avancer et enregistre le résultat s'il a changé.
 * Appelée par les actions de la fiche, à la publication du site, et par les vérifications répétées.
 */
export async function syncDomain(repo: Repo, prospectId: string, opts: { purchased?: boolean } = {}): Promise<DomainState> {
  const prospect = await repo.getProspect(prospectId);
  if (!prospect) throw new Error("Prospect introuvable");
  const cur = stateOf(prospect);
  if (!cur.domain) return cur;
  const site = await repo.getSiteForProspect(prospectId);
  const next = await advance(cur, site ? { slug: site.slug, published: Boolean(site.published) } : null, opts);
  const stale = !cur.info.checkedAt || Date.now() - Date.parse(cur.info.checkedAt) > 10 * 60 * 1000;
  if (!sameState(cur, next) || stale) {
    await repo.setDomain(prospectId, { domainStatus: next.status, domainInfo: next.info });
    if (cur.status !== next.status) {
      revalidatePath("/app", "layout");
      if (site) revalidatePath(`/s/${site.slug}`);
    }
  }
  return next;
}

const EXTENSIONS = [".fr", ".com", ".net", ".eu"];

/**
 * Disponibilité d'un nom et de variantes utiles (autres extensions, nom suivi de la ville).
 * Lecture seule : rien n'est réservé ni acheté.
 */
export async function searchOffers(query: string, city: string): Promise<DomainOffer[]> {
  const raw = query.trim().toLowerCase().slice(0, 80);
  const typed = raw.includes(".") && !raw.includes(" ") ? cleanDomain(raw) : null;
  const base = typed ? typed.slice(0, typed.indexOf(".")) : slugify(raw.replace(/\.[a-z]{2,}$/, ""));
  if (!base || base.length < 2 || base.length > 63) return [];
  const town = slugify(city).slice(0, 24);
  const names = [
    ...(typed ? [typed] : []),
    ...EXTENSIONS.map((e) => base + e),
    ...(town && !base.includes(town) && base.length + town.length < 60 ? [`${base}-${town}.fr`, `${base}-${town}.com`] : []),
  ];
  const domains = [...new Set(names)].slice(0, 7);
  if (hostingEnabled()) {
    try {
      const avail = await hostAvailability(domains);
      return await Promise.all(
        domains.map(async (domain): Promise<DomainOffer> => {
          const a = avail[domain];
          if (typeof a !== "boolean") return { domain, state: await domainState(domain), price: null };
          return { domain, state: a ? "libre" : "pris", price: a ? await hostPrice(domain) : null };
        }),
      );
    } catch {
      /* registre de l'hébergeur indisponible : sources publiques ci-dessous, sans prix */
    }
  }
  return Promise.all(domains.map(async (domain): Promise<DomainOffer> => ({ domain, state: await domainState(domain), price: null })));
}
