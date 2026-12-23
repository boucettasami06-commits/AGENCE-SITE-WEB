"use server";

import { revalidatePath } from "next/cache";
import { hasMail, isRegistered, searchOffers, servesAnotherSite, stateOf, syncDomain } from "@/lib/domain-connect";
import { PROBLEM_TEXT, registrarOf, type DomainOffer, type DomainState } from "@/lib/domain-shared";
import { cleanDomain, hostDetach, hostPrice, hostingEnabled } from "@/lib/domains";
import { userError } from "@/lib/errors";
import { getRepo } from "@/lib/session";
import { appUrl } from "@/lib/site-url";

/* ---------- Nom de domaine d'un prospect ---------- */

export interface DomainResult {
  ok: boolean;
  /** Erreur, ou précision sur l'étape suivante. */
  message?: string;
  /** État de la demande après l'action. */
  state: DomainState;
  /** Le domaine affiche déjà un site : confirmation demandée avant de le raccorder. */
  confirm?: { domain: string };
}

/** Demandes non abouties admises par espace de travail (chaque domaine rattaché occupe une place chez l'hébergeur). */
const MAX_PENDING = { demo: 3, compte: 25 };

async function load(prospectId: string) {
  const { session, repo } = await getRepo();
  const prospect = await repo.getProspect(prospectId);
  if (!prospect) throw userError("Prospect introuvable.");
  return { session, repo, prospect, cur: stateOf(prospect) };
}

const isPlatformDomain = (d: string) => d.endsWith(".vercel.app") || d === new URL(appUrl()).hostname.replace(/^www\./, "");

/** Vérifications communes avant d'enregistrer un nouveau domaine sur une fiche. */
async function refusal(ctx: Awaited<ReturnType<typeof load>>, domain: string): Promise<string | null> {
  const { session, repo, prospect, cur } = ctx;
  // Compte de test : rien ne sort vers l'extérieur (aucun domaine réel n'est raccordé).
  if (session.beta) return "Compte de test (bêta) : le raccordement d'un nom de domaine réel n'est pas disponible.";
  if (isPlatformDomain(domain)) return "Ce nom appartient à la plateforme : indiquez le nom de domaine du commerce.";
  if (cur.domain && cur.domain !== domain && cur.status !== "aucun") {
    return `Cette fiche a déjà le domaine ${cur.domain}. Retirez-le avant d'en raccorder un autre.`;
  }
  const all = await repo.listProspects();
  const other = all.find((o) => o.id !== prospect.id && o.domain === domain);
  if (other) return `Ce domaine est déjà rattaché au site de ${other.name}.`;
  if (cur.domain !== domain) {
    const pending = all.filter((o) => o.domain && o.domainStatus !== "connecte").length;
    if (pending >= (session.demo ? MAX_PENDING.demo : MAX_PENDING.compte)) {
      return "Trop de noms de domaine sont en attente dans cet espace. Terminez ou retirez une demande avant d'en ouvrir une autre.";
    }
  }
  return null;
}

const TAKEN = "Ce domaine est déjà rattaché à un autre site Websolt.";
const isDuplicate = (e: unknown) => /prospects_domain_idx|duplicate/i.test((e as Error).message ?? "");

/**
 * Connecte un domaine que le commerce possède déjà. La saisie peut être une adresse collée.
 * Relancer l'action avec le même domaine reprend la demande en cours, sans en créer d'autre.
 */
export async function connectDomain(prospectId: string, input: string, opts: { confirmLive?: boolean } = {}): Promise<DomainResult> {
  const ctx = await load(prospectId);
  const { repo, cur } = ctx;
  const domain = cleanDomain(input);
  if (!domain) return { ok: false, state: cur, message: "Indiquez un nom de domaine valide, par exemple monrestaurant.fr." };
  const no = await refusal(ctx, domain);
  if (no) return { ok: false, state: cur, message: no };
  if (cur.domain === domain && cur.status !== "aucun") {
    // Même demande : on la reprend. Un domaine noté « à acheter » est alors déclaré acheté.
    return { ok: true, state: await syncDomain(repo, prospectId, { purchased: cur.status === "achat" }) };
  }
  // Un site déjà en ligne sur ce domaine cessera de s'afficher quand ses DNS seront modifiés.
  if (!opts.confirmLive && (await servesAnotherSite(domain))) return { ok: false, state: cur, confirm: { domain } };
  const mail = await hasMail(domain);
  try {
    await repo.setDomain(prospectId, {
      domain,
      domainStatus: "verification",
      domainInfo: { mode: "existant", requestedAt: new Date().toISOString(), ...(mail == null ? {} : { mail }) },
    });
  } catch (e) {
    if (isDuplicate(e)) return { ok: false, state: cur, message: TAKEN };
    throw e;
  }
  revalidatePath("/app", "layout");
  return { ok: true, state: await syncDomain(repo, prospectId) };
}

/** Disponibilité d'un nom et de ses variantes. Simple lecture : rien n'est réservé ni acheté. */
export async function searchDomains(prospectId: string, query: string): Promise<{ offers: DomainOffer[]; priced: boolean; message?: string }> {
  const { prospect } = await load(prospectId);
  const offers = await searchOffers(query.trim() || prospect.name, prospect.city);
  if (!offers.length) return { offers, priced: false, message: "Ce nom n'est pas valide : lettres, chiffres et tirets seulement." };
  return { offers, priced: hostingEnabled() };
}

/**
 * Note sur la fiche le domaine à acheter et le fournisseur retenu. L'achat lui-même se fait chez le fournisseur,
 * par la personne qui le règle : rien n'est commandé ici.
 */
export async function requestPurchase(prospectId: string, input: string, providerId: string | null): Promise<DomainResult> {
  const ctx = await load(prospectId);
  const { repo, cur } = ctx;
  const domain = cleanDomain(input);
  const provider = registrarOf(providerId);
  if (!domain) return { ok: false, state: cur, message: "Choisissez un nom de domaine." };
  const no = await refusal(ctx, domain);
  if (no) return { ok: false, state: cur, message: no };
  if (cur.domain === domain && cur.status !== "aucun" && cur.status !== "achat") {
    return { ok: false, state: cur, message: "Ce domaine est déjà en cours de raccordement sur cette fiche." };
  }
  if (cur.domain !== domain && (await isRegistered(domain)) === true) {
    return { ok: false, state: cur, message: "Ce domaine est déjà enregistré. S'il appartient au commerce, utilisez « Connecter un domaine existant »." };
  }
  const price = hostingEnabled() && provider?.id === "vercel" ? await hostPrice(domain) : null;
  const info = { mode: "achat" as const, requestedAt: cur.domain === domain ? (cur.info.requestedAt ?? new Date().toISOString()) : new Date().toISOString(), provider: provider?.id ?? null, price };
  try {
    await repo.setDomain(prospectId, { domain, domainStatus: "achat", domainInfo: info });
  } catch (e) {
    if (isDuplicate(e)) return { ok: false, state: cur, message: TAKEN };
    throw e;
  }
  revalidatePath("/app", "layout");
  return { ok: true, state: { domain, status: "achat", info } };
}

/** « J'ai acheté le domaine » : reprend la demande enregistrée. La déclaration ne prouve rien, la suite vérifie. */
export async function confirmPurchase(prospectId: string): Promise<DomainResult> {
  const { repo, cur } = await load(prospectId);
  if (!cur.domain) return { ok: false, state: cur, message: "Aucun nom de domaine sur cette fiche." };
  const state = await syncDomain(repo, prospectId, { purchased: true });
  if (state.status === "achat") return { ok: false, state, message: PROBLEM_TEXT.non_enregistre };
  return { ok: true, state };
}

/** Revérifie l'état réel du domaine (bouton « Vérifier » et contrôle répété tant que la fiche est ouverte). */
export async function checkDomain(prospectId: string): Promise<DomainResult> {
  const { repo, cur } = await load(prospectId);
  if (!cur.domain) return { ok: true, state: cur };
  return { ok: true, state: await syncDomain(repo, prospectId) };
}

/** Retire le domaine de la fiche et du projet d'hébergement. Le site reste accessible à son adresse Websolt. */
export async function removeDomain(prospectId: string): Promise<DomainResult> {
  const { repo, cur } = await load(prospectId);
  if (!cur.domain) return { ok: true, state: cur };
  if (cur.info.attached && hostingEnabled()) {
    await hostDetach(`www.${cur.domain}`);
    await hostDetach(cur.domain);
  }
  await repo.setDomain(prospectId, { domain: null, domainStatus: "aucun", domainInfo: {} });
  const site = await repo.getSiteForProspect(prospectId);
  revalidatePath("/app", "layout");
  if (site) revalidatePath(`/s/${site.slug}`);
  return { ok: true, state: { domain: null, status: "aucun", info: {} } };
}
