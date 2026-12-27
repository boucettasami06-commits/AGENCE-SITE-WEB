"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { config, supabaseEnabled } from "@/lib/config";
import { GoogleError, placeProfile } from "@/lib/providers/google";
import { googleBudget, googleOn, googleReserve, lookupPhones, pauseGoogle, rememberPlace, type PhoneAnswer, type PhoneQuery as GoogleQuery, type PhoneStatus } from "@/lib/providers/google-phones";
import { meter } from "@/lib/costs/meter";
import { osmElement } from "@/lib/providers/osm";
import { sireneOrg } from "@/lib/providers/sirene";
import { isPhotoName, photoUrl } from "@/lib/providers/google-photos";
import { cleanName, openDemoSession } from "@/lib/demo-session";
import { slugify } from "@/lib/geo";
import { addDays, canEdit, cleanDocData, cleanIssuer, EMPTY_ISSUER, issuerReady, missingMentions, money, today, totals } from "@/lib/documents";
import { userError } from "@/lib/errors";
import { allow, clientIp, ipMark } from "@/lib/rate-limit";
import { mailEnabled, sendMail } from "@/lib/mail";
import { cleanStageName } from "@/lib/stages";
import { STATUSES as STAGE_DEFAULTS } from "@/lib/types";
import { estimatePrice } from "@/lib/pricing";
import { cleanGoals, DEFAULT_RATES } from "@/lib/goals";
import { DEMO_COOKIE, getRepo, publicDocs, sandbox } from "@/lib/session";
import { deleteLocalWorkspace } from "@/lib/store/local";
import { cleanStyle } from "@/lib/sites/style";
import { siteFormats, sitePhotos, formatLook } from "@/lib/sites/formats";
import { isVariant, modelContent, publicShowcase, SECTORS, tradeById } from "@/lib/catalog";
import { isUniverse } from "@/lib/catalog/universes";
import { modelFor } from "@/lib/sites/content";
import { hashSeed } from "@/lib/sites/style";
import { supabaseServer } from "@/lib/supabase/server";
import { clientFromProspect } from "@/lib/providers/client-info";
import { CALL_RESULTS, NEXT_TYPES, NOTE_RESULT } from "@/lib/crm";
import { REMINDER_TYPES, runAutomations, withDefaults } from "@/lib/crm-auto";
import { todayIn } from "@/lib/calendar";
import { classify, detectPresence, scanWebsite } from "@/lib/providers/presence";
import { addPlatform } from "@/lib/platforms";
import { ownSite } from "@/lib/site-category";
import { auditSite, inspectSite } from "@/lib/providers/audit";
import { readExistingSite } from "@/lib/providers/site-reader";
import { findWebsite, listingOf, phoneOnSite, repairSite } from "@/lib/providers/site-finder";
import { needsSiteCheck, needsSiteOnly, SITE_CHECK_VERSION } from "@/lib/site-check";
import { siretOf } from "@/lib/prospect-scope";
import { resolveCommune } from "@/lib/providers/commune";
import { linkPresence, linkSource, readLink, type LinkReading } from "@/lib/prospect-url";
import { guessTrade } from "@/lib/trades";
import { activityGroup } from "@/lib/activity-groups";
import { assertSiteOpen, billingView, charge, guardGeneration, outOfCredits, paywalled, planAutomations, PREVIEW_LIMIT, requireFeature, type BillingView } from "@/lib/billing/server";
import { redactContent } from "@/lib/sites/redact";
import { IMPORT_MAX, type Feature } from "@/lib/billing/plans";
import type { SiteBlock, SiteScene, TemplateId } from "@/lib/types";
import type { ProspectGeo, Prospect, GoogleSnapshot, SalesGoals, SiteWords, Business, CallEntry, Presence, Priority, Doc, DocData, DocIssuer, DocKind, DocStatus, ProspectPatch, ProspectStatus, SiteContent } from "@/lib/types";

import { syncDomain } from "@/lib/domain-connect";
import { claimReferral } from "@/lib/referral/server";
const STATUSES: ProspectStatus[] = ["nouveau", "a_contacter", "r1", "r2", "rdv", "r3", "client", "pas_interesse", "a_relancer"];

const PRIORITIES: Priority[] = ["haute", "moyenne", "basse"];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Un commerce trouvé par la recherche, prêt à être enregistré comme prospect. */
function businessToProspect(b: Business, zone: string | null) {
  // Une page Facebook, Instagram, un annuaire ou une plateforme n'est pas un site à soi : le commerce est rangé
  // « sans site internet », et l'adresse est gardée dans sa présence en ligne.
  const own = ownSite(b.website);
  const presence: Presence = { ...b.presence, siteStatus: own ? b.siteStatus : "aucun", siteIssues: own ? b.siteIssues : [] };
  if (b.website && !own) {
    const url = /^https?:\/\//i.test(b.website) ? b.website.replace(/^http:/i, "https:") : `https://${b.website}`;
    const net = (["facebook", "instagram", "tiktok"] as const).find((k) => new RegExp(`(^|[./])${k}\\.com`, "i").test(url));
    if (net) presence[net] ??= url;
    else addPlatform(url, presence, b.source === "google" ? "google" : "osm");
  }
  return {
    externalId: String(b.externalId).slice(0, 80),
    source: b.source,
    fictitious: Boolean(b.fictitious),
    name: String(b.name).slice(0, 120),
    activity: String(b.activity ?? "").slice(0, 80),
    trade: b.trade,
    address: String(b.address ?? "").slice(0, 160),
    postalCode: String(b.postalCode ?? "").slice(0, 10),
    city: String(b.city ?? "").slice(0, 80),
    phone: b.phone ? String(b.phone).slice(0, 30) : null,
    website: b.website && own ? String(b.website).slice(0, 200) : null,
    lat: Number.isFinite(b.lat) ? b.lat : null,
    lng: Number.isFinite(b.lng) ? b.lng : null,
    presence: cleanPresence(presence),
    zone,
    siret: siretOf(String(b.externalId)),
  };
}

/** Compte réel : un commerce fictif de démonstration ne peut pas entrer dans le CRM. */
const realOnly = (demo: boolean, b: Business) => demo || (!b.fictitious && b.source !== "demo");

/** Adresse e-mail plausible, ou rien. */
const cleanEmail = (v: unknown) => {
  const x = String(v ?? "").trim().toLowerCase().slice(0, 160);
  return /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/.test(x) ? x : null;
};

/* ---------- Prospects ---------- */

const link = (v: unknown) => (typeof v === "string" && /^https:\/\/[^\s"'<>]{4,300}$/.test(v.trim()) ? v.trim() : undefined);

/** Ne garde de la présence en ligne que des liens https bien formés. */
function cleanPresence(input: unknown): Presence {
  const x = (input && typeof input === "object" ? input : {}) as Presence;
  const out: Presence = {};
  for (const k of ["instagram", "facebook", "tiktok"] as const) if (link(x[k])) out[k] = link(x[k]);
  const platforms = (Array.isArray(x.platforms) ? x.platforms : []).flatMap((p) => (p && typeof p.name === "string" && link(p.url) ? [{ name: p.name.slice(0, 40), url: link(p.url)!, ...(["site", "google", "osm", "manuel"].includes(p.via as string) && { via: p.via }) }] : [])).slice(0, 8);
  if (platforms.length) out.platforms = platforms;
  const photos = (Array.isArray(x.photos) ? x.photos : []).flatMap((u) => (link(u) ? [link(u)!] : [])).slice(0, 8);
  if (photos.length) out.photos = photos;
  if (typeof x.checkedAt === "string") out.checkedAt = x.checkedAt.slice(0, 30);
  if (x.platformsChecked === true) out.platformsChecked = true;
  if (typeof x.openDataAt === "string") out.openDataAt = x.openDataAt.slice(0, 30);
  if (typeof x.osmRef === "string" && /^osm-[nwr]\d{1,15}$/.test(x.osmRef)) out.osmRef = x.osmRef;
  const mail = cleanEmail(x.email);
  if (mail) out.email = mail;
  if (link(x.linkedin)) out.linkedin = link(x.linkedin);
  const str = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : undefined);
  if (x.hours && str(x.hours.raw, 400) && (x.hours.source === "osm" || x.hours.source === "site")) {
    out.hours = { raw: str(x.hours.raw, 400)!, source: x.hours.source, checkedAt: str(x.hours.checkedAt, 30) ?? new Date().toISOString() };
  }
  if (x.org && typeof x.org === "object") {
    const o = x.org;
    const org: Presence["org"] = { checkedAt: str(o.checkedAt, 30) ?? new Date().toISOString() };
    if (str(o.brand, 80)) org.brand = str(o.brand, 80);
    if (str(o.brandWikidata, 20) && /^Q\d+$/.test(o.brandWikidata!)) org.brandWikidata = o.brandWikidata;
    if (Number.isFinite(o.establishments) && o.establishments! >= 0) org.establishments = Math.round(o.establishments!);
    if (str(o.category, 10)) org.category = str(o.category, 10);
    if (typeof o.headOffice === "boolean") org.headOffice = o.headOffice;
    if (str(o.legalName, 160)) org.legalName = str(o.legalName, 160);
    out.org = org;
  }
  if (x.siteStatus === "aucun" || x.siteStatus === "faible" || x.siteStatus === "correct") out.siteStatus = x.siteStatus;
  if (x.siteReach && ["ok", "introuvable", "injoignable", "erreur", "protege"].includes(x.siteReach)) out.siteReach = x.siteReach;
  if (Number.isInteger(x.siteV) && x.siteV! > 0 && x.siteV! < 1000) out.siteV = x.siteV;
  if (x.siteFix && typeof x.siteFix === "object" && /^https?:\/\/[^\s"'<>]{4,300}$/.test(String(x.siteFix.from ?? ""))) {
    out.siteFix = { from: String(x.siteFix.from).slice(0, 200), at: String(x.siteFix.at ?? "").slice(0, 40) || new Date().toISOString(), note: String(x.siteFix.note ?? "").slice(0, 200) };
  }
  const issues = (Array.isArray(x.siteIssues) ? x.siteIssues : []).flatMap((v) => (str(v, 120) ? [str(v, 120)!] : [])).slice(0, 8);
  if (issues.length) out.siteIssues = issues;
  if (str(x.googlePlaceId, 200) && /^[\w-]+$/.test(x.googlePlaceId!)) out.googlePlaceId = x.googlePlaceId;
  if (x.origins && typeof x.origins === "object") {
    const origins: NonNullable<Presence["origins"]> = {};
    for (const [k, v] of Object.entries(x.origins)) {
      if (["instagram", "facebook", "tiktok", "linkedin", "email", "website", "phone"].includes(k) && ["osm", "site", "registre", "manuel", "recherche", "google"].includes(v as string)) origins[k as keyof typeof origins] = v as "osm";
    }
    if (Object.keys(origins).length) out.origins = origins;
  }
  if (x.siteCheck && typeof x.siteCheck === "object" && str(x.siteCheck.at, 40)) {
    const c = x.siteCheck;
    out.siteCheck = { at: str(c.at, 40)!, found: str(c.found, 200) ?? null };
    if (str(c.evidence, 200)) out.siteCheck.evidence = str(c.evidence, 200);
    if (Number.isInteger(c.tried) && c.tried! >= 0 && c.tried! < 100) out.siteCheck.tried = c.tried;
    if (c.google === true) out.siteCheck.google = true;
    if (c.manual === true) out.siteCheck.manual = true;
    if (c.maybe && typeof c.maybe === "object" && cleanWebsite(str(c.maybe.url, 200) ?? "")) out.siteCheck.maybe = { url: str(c.maybe.url, 200)!, note: str(c.maybe.note, 240) ?? "" };
    if (Array.isArray(c.refused)) {
      const hosts = c.refused.filter((h): h is string => typeof h === "string" && /^[a-z0-9.-]{4,80}$/.test(h)).slice(0, 20);
      if (hosts.length) out.siteCheck.refused = hosts;
    }
    if (str(c.listing, 40)) out.siteCheck.listing = str(c.listing, 40);
  }
  const pc = x.phoneCheck;
  if (pc && typeof pc === "object" && str(pc.at, 40) && (pc.status === "trouve" || pc.status === "sans_numero" || pc.status === "introuvable")) {
    out.phoneCheck = { at: str(pc.at, 40)!, source: "google", status: pc.status };
  }
  return out;
}

/** Analyse le site du commerce : réseaux sociaux, plateformes de réservation, photos. */
export async function analysePresence(id: string) {
  const { repo } = await getRepo();
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  const next = await repo.updateProspect(id, { presence: cleanPresence({ ...p.presence, ...(await detectPresence(p)) }) });
  revalidatePath(`/app/prospects/${id}`);
  return next;
}

/**
 * Relit les données ouvertes d'un prospect enregistré : horaires, marque, e-mail et réseaux (OpenStreetMap),
 * taille de l'entreprise (registre SIRENE). Ce qui a été saisi à la main n'est jamais remplacé.
 */
export async function refreshPublicData(id: string): Promise<Prospect> {
  const { repo } = await getRepo();
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  if (p.fictitious || !p.externalId) return p;
  const [osm, org] = await Promise.all([
    p.externalId.startsWith("osm-") ? osmElement(p.externalId) : p.presence.osmRef ? osmElement(p.presence.osmRef) : null,
    p.externalId.startsWith("sirene-") ? sireneOrg(p.externalId) : null,
  ]);
  const pr = p.presence;
  const fresh = osm?.presence ?? {};
  const next: Presence = {
    ...pr,
    instagram: pr.instagram ?? fresh.instagram,
    facebook: pr.facebook ?? fresh.facebook,
    tiktok: pr.tiktok ?? fresh.tiktok,
    linkedin: pr.linkedin ?? fresh.linkedin,
    email: pr.email ?? fresh.email,
    // Pages de réservation déclarées dans OpenStreetMap (Planity, Salonkee…), en plus de celles déjà connues.
    platforms: [...(pr.platforms ?? []), ...(fresh.platforms ?? []).filter((x) => !(pr.platforms ?? []).some((y) => y.name === x.name))],
    // Les horaires des données ouvertes sont relus : ils peuvent avoir changé.
    hours: fresh.hours ?? pr.hours,
    org: org || fresh.org ? { ...pr.org, ...fresh.org, ...org, checkedAt: new Date().toISOString() } : pr.org,
    origins: { ...fresh.origins, ...pr.origins },
    openDataAt: new Date().toISOString(),
  };
  const patch: ProspectPatch = { presence: cleanPresence(next) };
  if (!p.phone && osm?.phone) patch.phone = osm.phone.slice(0, 30);
  if (!p.website && osm?.website) patch.website = osm.website.slice(0, 200);
  return repo.updateProspect(id, patch);
}


/** Pays d'un prospect, déduit de son numéro : décide des extensions de site essayées. */
function countryOf(p: Prospect) {
  const d = (p.phone ?? "").replace(/[^\d+]/g, "");
  if (/^(\+|00)41/.test(d)) return "ch";
  if (/^(\+|00)32/.test(d)) return "be";
  if (/^(\+|00)352/.test(d)) return "lu";
  if (/^(\+|00)212/.test(d)) return "ma";
  if (/^(\+|00)1/.test(d)) return "ca";
  return "fr";
}

/** Prospects par requalification : assez peu pour répondre vite, assez pour qu'un compte de 2 000 fiches passe en quelques appels. */
const REQUALIFY_BATCH = 120;

/**
 * Requalifie le pays et la commune (code INSEE) des prospects qui ne l'ont pas encore été, d'après leur adresse
 * (code postal + ville), leurs coordonnées ou le registre. Notes, statuts, historiques et autres données du CRM ne sont pas touchés.
 * Renvoie le nombre de fiches traitées et le nombre restant.
 */
export async function requalifyProspects(): Promise<{ done: number; left: number; updates: { id: string; geo: ProspectGeo; siret?: string | null }[] }> {
  const { repo } = await getRepo();
  const pending = (await repo.listProspects()).filter((p) => !p.geo);
  const batch = pending.slice(0, REQUALIFY_BATCH);
  const updates: { id: string; geo: ProspectGeo; siret?: string | null }[] = [];
  const cache = new Map<string, Promise<ProspectGeo | undefined>>();
  // Huit à la fois : le service public limite le débit.
  for (let i = 0; i < batch.length; i += 8) {
    await Promise.all(
      batch.slice(i, i + 8).map(async (p) => {
        const reliable = !p.fictitious && p.source !== "sirene" && p.source !== "demo" && p.lat != null;
        const key = `${p.postalCode}|${p.city.toLowerCase()}|${p.source === "sirene" ? "s" : ""}|${reliable && !/^\d{5}$/.test(p.postalCode) ? `${p.lat?.toFixed(4)},${p.lng?.toFixed(4)}` : ""}|${p.phone?.slice(0, 4) ?? ""}`;
        if (!cache.has(key)) cache.set(key, resolveCommune(p).catch(() => undefined));
        const geo = await cache.get(key)!;
        if (geo) updates.push({ id: p.id, geo, siret: p.siret ?? siretOf(p.externalId) });
      }),
    );
  }
  if (updates.length) await repo.setProspectGeo(updates);
  return { done: updates.length, left: pending.length - updates.length, updates };
}

/** Prospects du compte dont le site n'a pas encore été recherché. */
export async function pendingSiteChecks(): Promise<string[]> {
  const { session, repo } = await getRepo();
  const google = await googleUsable(session);
  return (await repo.listProspects()).filter((p) => needsSiteCheck(p, google)).map((p) => p.id);
}

/** Ce qu'il faut pour reconnaître le site d'un prospect : son nom, son adresse, son numéro, son e-mail. */
const siteSearchOf = (p: Prospect) => ({ name: p.name, address: p.address, postalCode: p.postalCode, city: p.city, phone: p.phone, country: countryOf(p), email: p.email ?? p.presence.email ?? null, notMine: p.presence.siteCheck?.refused });

/** Ce qu'une nouvelle recherche garde de la précédente : les sites que l'utilisateur a écartés. */
const keptRefusals = (p: Prospect) => (p.presence.siteCheck?.refused?.length ? { refused: p.presence.siteCheck.refused } : {});

/** Présence en ligne après la lecture d'un site : ce qui a été saisi ou relevé avant n'est jamais remplacé. */
function mergeScan(pr: Presence, scan: Presence, platforms?: Presence["platforms"]): Presence {
  const base = platforms ?? pr.platforms ?? [];
  return {
    ...scan,
    ...pr,
    instagram: pr.instagram ?? scan.instagram,
    facebook: pr.facebook ?? scan.facebook,
    tiktok: pr.tiktok ?? scan.tiktok,
    linkedin: pr.linkedin ?? scan.linkedin,
    email: pr.email ?? scan.email,
    hours: pr.hours ?? scan.hours,
    photos: pr.photos?.length ? pr.photos : scan.photos,
    platforms: [...base, ...(scan.platforms ?? []).filter((x) => !base.some((y) => y.name === x.name))],
    origins: { ...scan.origins, ...pr.origins },
  };
}

/** Google Places est utilisable pour ce compte : activé par un administrateur, recherches encore permises ce mois-ci, jamais en démonstration ni en test. */
async function googleUsable(session: { demo: boolean; ownerId: string } & Parameters<typeof sandbox>[0]): Promise<boolean> {
  return !sandbox(session) && (await googleBudget(session.ownerId)) > 0;
}

const placeIdOf = (p: Prospect) => p.presence.googlePlaceId ?? (p.externalId?.startsWith("google-") ? p.externalId.slice(7) : null);
const phoneQueryOf = (p: Prospect): GoogleQuery => ({ id: p.id, name: p.name, address: p.address, postalCode: p.postalCode, city: p.city, lat: p.lat, lng: p.lng, placeId: placeIdOf(p) });
const conclusive = (a: PhoneAnswer | undefined): a is PhoneAnswer & { status: "trouve" | "sans_numero" | "introuvable" } => Boolean(a && (a.status === "trouve" || a.status === "sans_numero" || a.status === "introuvable"));

/**
 * Ce qu'une réponse de Google change sur une fiche : le numéro (seulement si la fiche n'en a pas), sa provenance, la date
 * et l'issue de la vérification, l'identifiant du lieu ; et, pour une fiche sans site, le site ou la page de réservation
 * qu'indique sa fiche Google. Une réponse sans conclusion (plafond atteint, erreur de Google) ne change rien.
 */
async function googlePatch(p: Prospect, a: PhoneAnswer | undefined): Promise<ProspectPatch | null> {
  if (!conclusive(a)) return null;
  const at = a.checkedAt ?? new Date().toISOString();
  const next: Presence = { ...p.presence, phoneCheck: { at, source: "google", status: a.status }, ...(a.placeId && { googlePlaceId: a.placeId }) };
  const patch: ProspectPatch = {};
  if (a.phone && !p.phone) {
    patch.phone = a.phone.slice(0, 30);
    next.origins = { ...next.origins, phone: "google" };
  }
  if (next.siteCheck) next.siteCheck = { ...next.siteCheck, google: true };
  const site = a.website && !p.website && !p.presence.siteCheck?.manual ? cleanWebsite(a.website.slice(0, 200)) : null;
  if (site) {
    const listing = listingOf(site);
    let host = "";
    try {
      host = new URL(site).hostname.replace(/^www\./, "");
    } catch {}
    if (listing || !ownSite(site)) {
      // Sa fiche Google renvoie vers une page de réservation ou un annuaire (Planity, Facebook…) : notée, ce n'est pas un site à lui.
      addPlatform(site, next, "google");
      next.siteCheck = { ...(next.siteCheck ?? { at, found: null }), google: true, ...(listing && { listing }) };
    } else if (host && !p.presence.siteCheck?.refused?.includes(host)) {
      const [audit, scan] = await Promise.all([auditSite(site, { thorough: true }).catch(() => null), scanWebsite(site).catch(() => ({}) as Presence)]);
      Object.assign(next, mergeScan(next, scan), {
        siteStatus: audit?.siteStatus ?? "correct",
        siteIssues: audit?.siteIssues ?? [],
        siteReach: audit?.reach ?? "ok",
        siteCheck: { at, found: site, evidence: "Site indiqué sur sa fiche Google.", tried: p.presence.siteCheck?.tried, google: true },
        checkedAt: at,
        siteV: SITE_CHECK_VERSION,
      });
      next.origins = { ...next.origins, website: "recherche" };
      patch.website = site;
    }
  }
  patch.presence = cleanPresence(next);
  return patch;
}

/**
 * Vérifie le site de quelques prospects (10 au plus par appel).
 * - Sans site connu : recherche de son site ; il n'est retenu que si son numéro ou son adresse figurent sur la page.
 * - Avec un site : l'adresse est relue (deux essais) ; si elle ne fonctionne plus, on cherche où le site se trouve
 *   maintenant (domaine principal de l'enseigne, page de l'établissement), puis le site est analysé.
 * - Sans numéro après ces recherches gratuites : sa fiche Google est consultée, si Google est activé et dans les plafonds.
 * `force` : revérifie même une fiche déjà passée par la méthode actuelle.
 */
/** `retry` : les fiches dont la vérification n'a pas pu aboutir (réseau), à reprendre un peu plus tard. */
export async function verifySites(ids: string[], opts: { force?: boolean } = {}): Promise<{ checked: number; found: number; fixed: number; retry: string[] }> {
  const { session, repo } = await getRepo();
  const useGoogle = await googleUsable(session);
  const list = (await Promise.all([...new Set(ids)].slice(0, 10).map((id) => repo.getProspect(id)))).filter((p): p is Prospect =>
    Boolean(p && (opts.force ? !p.fictitious : needsSiteCheck(p, useGoogle))),
  );
  let found = 0;
  let fixed = 0;
  const retry: string[] = [];
  await Promise.all(
    list.map(async (p) => {
      // Son site est déjà vérifié : seul son numéro manque (fiche Google, plus bas).
      if (!opts.force && !needsSiteOnly(p)) return;
      const at = new Date().toISOString();
      const search = siteSearchOf(p);
      // --- Un site est déjà enregistré : fonctionne-t-il, et est-ce bien un site à lui ?
      if (p.website) {
        const pr = p.presence;
        if (!ownSite(p.website)) {
          // Page Facebook, annuaire ou plateforme : ce n'est pas un site à lui. On cherche s'il en a un vrai.
          const res: Awaited<ReturnType<typeof findWebsite>> = await findWebsite(search).catch(() => ({ found: null, tried: 0, unsure: true }));
          if (res.found) {
            found++;
            const url = res.found.url;
            const [audit, scan] = await Promise.all([auditSite(url, { thorough: true }).catch(() => null), scanWebsite(url).catch(() => ({}) as Presence)]);
            const kept: Presence = { ...pr };
            classify(p.website, kept, "osm");
            const next: Presence = { ...mergeScan(kept, scan), siteStatus: audit?.siteStatus ?? "correct", siteIssues: audit?.siteIssues ?? [], siteReach: audit?.reach ?? "ok", siteCheck: { at, found: url, evidence: res.found.evidence, tried: res.tried }, checkedAt: at, siteV: SITE_CHECK_VERSION };
            next.origins = { ...next.origins, website: "recherche" };
            await repo.updateProspect(p.id, { website: url, presence: cleanPresence(next) }).catch(() => void retry.push(p.id));
          } else if (!res.unsure) {
            await repo.updateProspect(p.id, { presence: cleanPresence({ ...pr, siteCheck: { at, found: null, tried: res.tried, ...(res.maybe && { maybe: res.maybe }), ...keptRefusals(p) }, siteV: SITE_CHECK_VERSION }) }).catch(() => void retry.push(p.id));
          } else retry.push(p.id);
          return;
        }
        // Adresse déjà réparée vers l'accueil d'une enseigne : la page de l'établissement est préférée quand elle existe.
        let current = p.website;
        let refined: string | null = null;
        if (pr.siteFix?.from && /^https?:\/\/[^/]+\/?$/.test(p.website)) {
          const better = await repairSite(pr.siteFix.from, search).catch(() => null);
          if (better && better.url !== p.website && better.url.startsWith(p.website.replace(/\/?$/, "/"))) {
            current = better.url.slice(0, 200);
            refined = better.note;
          }
        }
        let insp = await inspectSite(current, search).catch(() => null);
        if (refined && !(insp && (insp.reach === "ok" || insp.reach === "protege"))) {
          // La page de l'établissement ne répond pas : l'adresse en place est gardée.
          current = p.website;
          refined = null;
          insp = await inspectSite(p.website, search).catch(() => null);
        }
        if (!insp) {
          retry.push(p.id);
          return;
        }
        const alive = insp.reach === "ok" || insp.reach === "protege";
        const scan = alive && insp.reach === "ok" ? await scanWebsite(insp.website).catch(() => ({}) as Presence) : ({} as Presence);
        const next: Presence = { ...mergeScan(pr, scan), siteStatus: insp.siteStatus, siteIssues: insp.siteIssues, siteReach: insp.reach, checkedAt: at, siteV: SITE_CHECK_VERSION };
        if (insp.fix) {
          fixed++;
          next.siteFix = { from: insp.fix.from, at, note: insp.fix.note };
        } else if (refined && pr.siteFix && insp.website === current) {
          fixed++;
          next.siteFix = { from: pr.siteFix.from, at, note: refined };
        }
        const patch: ProspectPatch = { presence: cleanPresence(next) };
        if (insp.website !== p.website) patch.website = insp.website.slice(0, 200);
        if (!p.phone && insp.sitePhone) {
          patch.phone = insp.sitePhone;
          next.origins = { ...next.origins, phone: "site" };
          patch.presence = cleanPresence(next);
        }
        await repo.updateProspect(p.id, patch).catch(() => void retry.push(p.id));
        return;
      }
      // --- Aucun site connu. L'utilisateur a indiqué lui-même qu'il n'en a pas : son choix n'est pas remis en cause.
      if (p.presence.siteCheck?.manual && !opts.force) {
        await repo.updateProspect(p.id, { presence: cleanPresence({ ...p.presence, siteV: SITE_CHECK_VERSION }) }).catch(() => void retry.push(p.id));
        return;
      }
      // --- Sinon, on le cherche, par les sources gratuites.
      const res: Awaited<ReturnType<typeof findWebsite>> = await findWebsite(search).catch(() => ({ found: null, tried: 0, unsure: true }));
      if (!res.found) {
        // Recherche incomplète (réseau, site injoignable) : rien n'est conclu, elle sera refaite plus tard.
        if (res.unsure) {
          retry.push(p.id);
          return;
        }
        const before = p.presence.siteCheck;
        await repo
          .updateProspect(p.id, { presence: cleanPresence({ ...p.presence, siteCheck: { at, found: null, tried: res.tried, ...(before?.google && { google: true }), ...(before?.listing && { listing: before.listing }), ...(res.maybe && { maybe: res.maybe }), ...keptRefusals(p) }, siteV: SITE_CHECK_VERSION }) })
          .catch(() => void retry.push(p.id));
        return;
      }
      found++;
      const url = res.found.url;
      const [audit, scan] = await Promise.all([auditSite(url, { thorough: true }).catch(() => null), scanWebsite(url).catch(() => ({}) as Presence)]);
      const next: Presence = {
        ...mergeScan(p.presence, scan),
        siteStatus: audit?.siteStatus ?? "correct",
        siteIssues: audit?.siteIssues ?? [],
        siteReach: audit?.reach ?? "ok",
        siteCheck: { at, found: url, evidence: res.found.evidence, tried: res.tried, ...(p.presence.siteCheck?.google && { google: true }) },
        checkedAt: at,
        siteV: SITE_CHECK_VERSION,
      };
      next.origins = { ...next.origins, website: "recherche" };
      // Le numéro que son site affiche est repris si la fiche n'en a pas.
      const tel = p.phone ? null : (audit?.sitePhone ?? (audit?.reach === "ok" ? await phoneOnSite(url).catch(() => null) : null));
      if (tel) next.origins = { ...next.origins, phone: "site" };
      await repo.updateProspect(p.id, { website: url, ...(tel && { phone: tel }), presence: cleanPresence(next) }).catch(() => void retry.push(p.id));
    }),
  );
  // --- Numéro toujours absent après les sources gratuites : sa fiche Google, en un seul lot (mémoire partagée d'abord,
  // puis appels payants dans les plafonds). Jamais pour une fiche qui a déjà un numéro, ni deux fois pour la même fiche.
  let phones = 0;
  if (useGoogle) {
    const after = (await Promise.all(list.filter((p) => !retry.includes(p.id)).map((p) => repo.getProspect(p.id).catch(() => null)))).filter((p): p is Prospect =>
      Boolean(p && !p.fictitious && !p.phone && p.name && p.city && (opts.force || !p.presence.phoneCheck)),
    );
    if (after.length) {
      const answers = await lookupPhones(session.ownerId, after.map(phoneQueryOf), "verification").catch(() => ({}) as Record<string, PhoneAnswer>);
      await Promise.all(
        after.map(async (p) => {
          const patch = await googlePatch(p, answers[p.id]).catch(() => null);
          if (!patch) return;
          if (patch.phone) phones++;
          if (patch.website) found++;
          await repo.updateProspect(p.id, patch).catch(() => undefined);
        }),
      );
    }
  }
  if (found || fixed || phones) revalidatePath("/app", "layout");
  return { checked: list.length, found, fixed, retry };
}

/** Recherche le site d'un prospect (à l'ouverture de sa fiche) et renvoie la fiche à jour. */
export async function checkProspectSite(id: string, force = false): Promise<Prospect | null> {
  await verifySites([id], { force });
  const { repo } = await getRepo();
  return repo.getProspect(id);
}

/** « Ce n'est pas son site » : le site proposé (nom proche, même ville) est écarté et ne sera plus proposé pour ce prospect. */
export async function refuseSuggestedSite(id: string): Promise<Prospect> {
  const { repo } = await getRepo();
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  const c = p.presence.siteCheck;
  if (!c?.maybe) return p;
  let host = "";
  try {
    host = new URL(c.maybe.url).hostname.replace(/^www\./, "");
  } catch {}
  const rest = { ...c };
  delete rest.maybe;
  const refused = [...new Set([...(c.refused ?? []), ...(host ? [host] : [])])].slice(-20);
  const out = await repo.updateProspect(id, { presence: cleanPresence({ ...p.presence, siteCheck: { ...rest, ...(refused.length && { refused }) } }) });
  revalidatePath("/app", "layout");
  return out;
}

/**
 * L'utilisateur indique lui-même le site d'un prospect — ou, avec une adresse vide, que le commerce n'en a pas
 * (l'adresse enregistrée était erronée). L'adresse est ouverte et analysée avant d'être enregistrée : une adresse qui
 * ne mène à aucun site est refusée. Ce choix n'est plus remis en cause par les vérifications automatiques.
 */
export async function setProspectWebsite(id: string, raw: string | null): Promise<Prospect> {
  const { repo } = await getRepo();
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  const at = new Date().toISOString();
  const text = (raw ?? "").trim();
  const pr = p.presence;
  if (!text) {
    const origins = { ...pr.origins };
    delete origins.website;
    const next: Presence = { ...pr, origins, siteCheck: { at, found: null, manual: true }, siteV: SITE_CHECK_VERSION };
    delete next.siteStatus;
    delete next.siteIssues;
    delete next.siteReach;
    delete next.siteFix;
    const out = await repo.updateProspect(id, { website: null, presence: cleanPresence(next) });
    revalidatePath("/app", "layout");
    return out;
  }
  const url = cleanWebsite(text);
  if (!url) throw userError("Adresse de site invalide. Exemple : www.nomducommerce.fr");
  if (!ownSite(url)) throw userError("Cette adresse est une page sur un réseau social, un annuaire ou une plateforme, pas un site à lui. Ajoutez-la avec « + Instagram », « + Facebook » ou « + Plateforme ».");
  const audit = await auditSite(url, { thorough: true });
  if (audit.reach === "introuvable") throw userError("Cette adresse ne mène à aucun site : le nom de domaine n'existe pas. Vérifiez l'orthographe.");
  const scan = audit.reach === "ok" ? await scanWebsite(url).catch(() => ({}) as Presence) : ({} as Presence);
  const next: Presence = { ...mergeScan(pr, scan), siteStatus: audit.siteStatus, siteIssues: audit.siteIssues, siteReach: audit.reach, siteCheck: { at, found: url.slice(0, 200), evidence: "Adresse indiquée par vous.", manual: true }, checkedAt: at, siteV: SITE_CHECK_VERSION };
  delete next.siteFix;
  next.origins = { ...next.origins, website: "manuel" };
  const patch: ProspectPatch = { website: url.slice(0, 200), presence: cleanPresence(next) };
  if (!p.phone && audit.sitePhone) patch.phone = audit.sitePhone;
  const out = await repo.updateProspect(id, patch);
  revalidatePath("/app", "layout");
  return out;
}

/** Renseigne à la main un compte ou une plateforme (lien vide : on l'efface). */
export async function setPresenceLink(id: string, kind: "instagram" | "facebook" | "tiktok" | "platform", url: string) {
  const { repo } = await getRepo();
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  const raw = url.trim();
  const full = raw && !/^https?:\/\//.test(raw) ? `https://${raw.replace(/^@/, kind === "instagram" ? "www.instagram.com/" : "")}` : raw.replace(/^http:/, "https:");
  if (raw && !link(full)) throw userError("Lien invalide.");
  const presence: Presence = { ...p.presence };
  if (kind === "platform") {
    if (raw) {
      const found: Presence = {};
      classify(full, found, "manuel");
      const item = found.platforms?.[0] ?? { name: new URL(full).hostname.replace(/^www\./, ""), url: full, via: "manuel" as const };
      presence.platforms = [...(presence.platforms ?? []).filter((x) => x.name !== item.name), item];
    }
  } else if (raw) {
    presence[kind] = full;
    presence.origins = { ...presence.origins, [kind]: "manuel" };
  } else delete presence[kind];
  const next = await repo.updateProspect(id, { presence: cleanPresence(presence) });
  revalidatePath(`/app/prospects/${id}`);
  return next;
}

/**
 * « Ajouter un prospect » depuis un lien : lit la page qui présente le commerce (page de réservation, annuaire,
 * page d'information) et renvoie de quoi préremplir la fiche. Rien n'est enregistré ici : l'utilisateur relit puis ajoute.
 */
export async function readProspectLink(raw: string): Promise<LinkReading> {
  const { session } = await getRepo();
  const src = linkSource(raw);
  if (!src) throw userError("Ce lien n'est pas une adresse web valide. Exemple : www.planity.com/nom-du-salon.");
  const read = await readLink(src, session.ownerId);
  if (!read) throw userError("Cette page n'a pas pu être lue. Vérifiez le lien, ou saisissez les informations à la main.");
  return read;
}

/** Ajoute à la main un commerce rencontré sur le terrain ou recommandé. */
export async function addProspect(input: {
  name: string;
  activity: string;
  city: string;
  address: string;
  postalCode: string;
  phone: string;
  contactName: string;
  email?: string;
  priority: Priority;
  notes: string;
  /** Lien de la page d'où viennent les informations (facultatif). */
  sourceUrl?: string;
  /** Ce lien est le site internet du commerce lui-même : la fiche passe alors « Avec site internet ». */
  ownSite?: boolean;
}) {
  const { repo } = await getRepo();
  const name = String(input.name ?? "").trim().slice(0, 120);
  if (!name) throw userError("Le nom du commerce est obligatoire.");
  const activity = String(input.activity ?? "").trim().slice(0, 80);
  // Le lien est reclassé ici, côté serveur : un réseau social ou une plateforme ne devient jamais « le site » du commerce.
  const src = input.sourceUrl ? linkSource(input.sourceUrl) : null;
  if (input.sourceUrl && !src) throw userError("Ce lien n'est pas une adresse web valide.");
  const website = src && src.kind === "page" && input.ownSite === true ? src.url : null;
  const p = await repo.createProspect({
    externalId: null,
    source: "manuel",
    fictitious: false,
    name,
    activity: activity || "Commerce",
    trade: guessTrade(activity) ?? "artisan",
    address: String(input.address ?? "").trim().slice(0, 160),
    postalCode: String(input.postalCode ?? "").trim().slice(0, 10),
    city: String(input.city ?? "").trim().slice(0, 80),
    phone: String(input.phone ?? "").replace(/[^\d+ ().-]/g, "").trim().slice(0, 30) || null,
    website,
    lat: null,
    lng: null,
    priority: PRIORITIES.includes(input.priority) ? input.priority : "moyenne",
    contactName: String(input.contactName ?? "").trim().slice(0, 80) || null,
    email: cleanEmail(input.email),
    notes: String(input.notes ?? "").slice(0, 5000),
    ...(src && !website ? { presence: cleanPresence(linkPresence(src)) } : {}),
  });
  revalidatePath("/app", "layout");
  return { id: p.id };
}

interface NextInput {
  type: string;
  date: string;
  time: string | null;
  place: string;
}

const cleanNext = (n: NextInput | null) => {
  if (!n) return { followUpDate: null, nextType: null, nextTime: null, nextPlace: null };
  if (!(NEXT_TYPES as readonly string[]).includes(n.type)) throw userError("Prochaine étape inconnue.");
  if (!DAY.test(n.date)) throw userError("Indiquez la date de la prochaine étape.");
  return {
    followUpDate: n.date,
    nextType: n.type,
    nextTime: n.time && TIME.test(n.time) ? n.time : null,
    nextPlace: String(n.place ?? "").trim().slice(0, 160) || null,
  };
};

/** Nom affiché dans l'historique : celui du membre de l'équipe, sinon « Moi ». */
async function authorName() {
  const { session, repo } = await getRepo();
  const team = await repo.getTeam();
  return team?.members.find((m) => m.userId === session.ownerId)?.name ?? "Moi";
}

/**
 * Enregistre un appel : il entre dans l'historique, fixe la prochaine étape
 * et, si besoin, fait avancer le prospect dans le suivi.
 */
export async function logCall(id: string, input: { result: string; note: string; status: ProspectStatus; next: NextInput | null }) {
  const { repo } = await getRepo();
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  if (!CALL_RESULTS.some((r) => r.v === input.result)) throw userError("Indiquez comment s'est passé l'appel.");
  const entry: CallEntry = { at: new Date().toISOString(), by: await authorName(), result: input.result, note: String(input.note ?? "").trim().slice(0, 2000) };
  const patch: ProspectPatch = { ...cleanNext(input.next), calls: [entry, ...p.calls].slice(0, 200) };
  if (STATUSES.includes(input.status)) patch.status = input.status;
  const next = await repo.updateProspect(id, patch);
  revalidatePath("/app", "layout");
  return next;
}

/** Ajoute une remarque à l'historique, sans toucher au statut ni à la prochaine étape. */
export async function addRemark(id: string, note: string) {
  const { repo } = await getRepo();
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  const text = String(note ?? "").trim().slice(0, 2000);
  if (!text) throw userError("Écrivez la remarque.");
  const entry: CallEntry = { at: new Date().toISOString(), by: await authorName(), result: NOTE_RESULT, note: text };
  const next = await repo.updateProspect(id, { calls: [entry, ...p.calls].slice(0, 200) });
  revalidatePath("/app", "layout");
  return next;
}

/** Planifie (ou efface, avec null) la prochaine étape : rappel, rendez-vous, relance de devis. */
export async function planNext(id: string, input: NextInput | null) {
  const { repo } = await getRepo();
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  const fields = cleanNext(input);
  const patch: ProspectPatch = { ...fields };
  if (input) {
    const where = fields.nextPlace ? ` · ${fields.nextPlace}` : "";
    const when = `${fields.followUpDate!.split("-").reverse().join("/")}${fields.nextTime ? ` à ${fields.nextTime}` : ""}`;
    const entry: CallEntry = { at: new Date().toISOString(), by: await authorName(), result: NOTE_RESULT, note: `${fields.nextType} planifié le ${when}${where}` };
    patch.calls = [entry, ...p.calls].slice(0, 200);
  }
  const next = await repo.updateProspect(id, patch);
  revalidatePath("/app", "layout");
  return next;
}

/** Zone d'un prospect : la ville (ou le pays) cherchée, en clair. */
const cleanZone = (v: unknown) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || null;

export async function saveProspect(b: Business, zone?: string) {
  const { session, repo } = await getRepo();
  if (sandbox(session) && b.source === "google") throw userError("Cette source n'est pas disponible dans un espace de démonstration.");
  if (!realOnly(sandbox(session), b)) throw userError("Ce commerce est fictif (mode démonstration) : il ne peut pas être ajouté à votre CRM.");
  const view = await billingView(repo, session);
  if (view.enforced && b && typeof b.externalId === "string") {
    // Un commerce déjà enregistré, ou déjà payé puis supprimé, ne coûte rien ; un nouveau prend un crédit CRM.
    const out = await importOrExplain(repo, view, [businessToProspect(b, cleanZone(zone))], `Ajout : ${String(b.name).slice(0, 100)}`);
    if (out.skipped) throw userError(outOfCredits(view, "prospect"));
    revalidatePath("/app", "layout");
    return { id: out.ids[b.externalId] };
  }
  const p = await repo.createProspect(businessToProspect(b, cleanZone(zone)));
  revalidatePath("/app", "layout");
  return { id: p.id };
}

/** Enregistre et débite ensemble (offres lancées), ou enregistre seulement ; les refus de la base deviennent des messages clairs. */
async function importOrExplain(repo: Awaited<ReturnType<typeof getRepo>>["repo"], view: BillingView, list: ReturnType<typeof businessToProspect>[], label: string) {
  try {
    return await repo.createProspects(list, view.enforced ? { maxNew: view.balance.prospect.total, charge: { label } } : undefined);
  } catch (e) {
    const m = (e as Error).message;
    if (m === "insufficient_credits") throw userError(outOfCredits(view, "prospect"));
    if (m === "daily_limit") throw userError("Vous avez atteint 1 000 nouveaux prospects en 24 heures. Rien n'a été débité : reprenez votre import demain.");
    throw e;
  }
}

/**
 * Range d'un coup les commerces d'une recherche dans les prospects, sous la ville cherchée.
 * Seuls les commerces qu'on peut appeler sont gardés (300 au plus par recherche).
 */
export async function saveSearchResults(
  list: Business[],
  zone: string,
): Promise<{ ids: Record<string, string>; added: number; skipped: number; limit?: string }> {
  const { session, repo } = await getRepo();
  const items = usable(session, list).filter((b) => b.phone);
  if (!items.length) return { ids: {}, added: 0, skipped: 0 };
  const z = cleanZone(zone);
  // Offres lancées : seuls les nouveaux prospects consomment un crédit, et jamais au-delà du solde.
  const view = await billingView(repo, session);
  const out = await importOrExplain(repo, view, items.map((b) => businessToProspect(b, z)), `Import : ${z ?? "recherche"}`);
  if (out.added) revalidatePath("/app", "layout");
  return { ids: out.ids, added: out.added, skipped: out.skipped, ...(out.skipped ? { limit: outOfCredits(view, "prospect") } : {}) };
}

/** Commerces qu'un compte peut importer : réels (ou fictifs dans un espace d'essai), 300 au plus. */
const usable = (session: Awaited<ReturnType<typeof getRepo>>["session"], list: Business[]) =>
  (Array.isArray(list) ? list : [])
    .filter((b) => b && typeof b.externalId === "string" && typeof b.name === "string" && !(sandbox(session) && b.source === "google") && realOnly(sandbox(session), b))
    .slice(0, IMPORT_MAX);

export interface ImportQuote {
  /** Nouveaux commerces qui seraient ajoutés. */
  fresh: number;
  /** Déjà dans le CRM : ignorés, sans rien coûter. */
  known: number;
  /** Crédits CRM nécessaires ; null quand les crédits ne s'appliquent pas à ce compte. */
  cost: number | null;
  balance: number;
}

/** Ce qu'un import coûterait, calculé avant toute confirmation : rien n'est écrit. */
export async function quoteImport(items: { b: Business; zone?: string }[]): Promise<ImportQuote> {
  const { session, repo } = await getRepo();
  const list = usable(session, (Array.isArray(items) ? items : []).map((x) => x?.b));
  const [view, q] = await Promise.all([billingView(repo, session), list.length ? repo.quoteProspects(list.map((b) => businessToProspect(b, null))) : { fresh: 0, known: 0, cost: 0 }]);
  return { fresh: q.fresh, known: q.known, cost: view.enforced ? q.cost : null, balance: view.balance.prospect.total };
}

/** Importe la sélection confirmée par l'utilisateur : enregistrement et débit ensemble, jamais au-delà du solde. */
export async function importSelection(items: { b: Business; zone?: string }[], what: string): Promise<{ ids: Record<string, string>; added: number; known: number; skipped: number; charged: number }> {
  const { session, repo } = await getRepo();
  const zones = new Map((Array.isArray(items) ? items : []).map((x) => [x?.b?.externalId, cleanZone(x?.zone)]));
  const list = usable(session, (Array.isArray(items) ? items : []).map((x) => x?.b));
  if (!list.length) throw userError("Sélectionnez au moins un commerce.");
  const view = await billingView(repo, session);
  const places = [...new Set([...zones.values()].filter(Boolean))];
  const label = `Import : ${String(what || "commerces").slice(0, 60)}${places.length ? `, ${places.slice(0, 3).join(", ")}${places.length > 3 ? "…" : ""}` : ""}`;
  const out = await importOrExplain(repo, view, list.map((b) => businessToProspect(b, zones.get(b.externalId) ?? null)), label);
  if (out.added) revalidatePath("/app", "layout");
  return { ids: out.ids, added: out.added, known: list.length - out.added - out.skipped, skipped: out.skipped, charged: out.charged };
}

/** Met la recherche en veille : elle sera relancée chaque jour pour signaler les commerces apparus depuis. */
export async function addWatch(input: { q: string; pays: string; metier: string; known: string[] }) {
  const { repo } = await getRepo();
  const params = { q: String(input.q ?? "").trim().slice(0, 60), pays: String(input.pays ?? "").trim().slice(0, 40), metier: String(input.metier ?? "").trim().slice(0, 40) };
  if (!params.q && !params.pays) throw userError("Indiquez une ville ou un pays.");
  const existing = await repo.listWatches();
  const same = existing.find((w) => w.params.q.toLowerCase() === params.q.toLowerCase() && w.params.pays.toLowerCase() === params.pays.toLowerCase() && w.params.metier.toLowerCase() === params.metier.toLowerCase());
  if (same) return { id: same.id };
  if (existing.length >= 10) throw userError("Dix veilles au plus : supprimez-en une avant d'en ajouter.");
  const label = `${params.metier ? `${params.metier[0].toUpperCase()}${params.metier.slice(1)}` : "Tous les commerces"} · ${params.q || params.pays}`.slice(0, 120);
  const known = (Array.isArray(input.known) ? input.known : []).filter((x) => typeof x === "string" && x.length < 80).slice(0, 3000);
  const w = await repo.createWatch({ label, params, known });
  revalidatePath("/app", "layout");
  return { id: w.id };
}

export async function removeWatch(id: string) {
  const { repo } = await getRepo();
  await repo.deleteWatch(id);
  revalidatePath("/app", "layout");
}

export async function updateProspect(id: string, patch: ProspectPatch) {
  const { repo } = await getRepo();
  const clean: ProspectPatch = {};
  if (patch.status && STATUSES.includes(patch.status)) clean.status = patch.status;
  if (typeof patch.notes === "string") clean.notes = patch.notes.slice(0, 5000);
  if (patch.followUpDate !== undefined)
    clean.followUpDate = patch.followUpDate && DAY.test(patch.followUpDate) ? patch.followUpDate : null;
  if (patch.followUpDate === null) Object.assign(clean, { nextType: null, nextTime: null, nextPlace: null });
  if (patch.phone !== undefined) clean.phone = patch.phone?.replace(/[^\d+ ().-]/g, "").trim().slice(0, 30) || null;
  if (patch.message !== undefined) clean.message = patch.message?.slice(0, 5000) ?? null;
  if (patch.priority && PRIORITIES.includes(patch.priority)) clean.priority = patch.priority;
  if (patch.contactName !== undefined) clean.contactName = patch.contactName?.trim().slice(0, 80) || null;
  if (patch.email !== undefined) {
    const raw = (patch.email ?? "").trim();
    if (raw && !cleanEmail(raw)) throw userError("Adresse e-mail invalide.");
    clean.email = cleanEmail(raw);
  }
  if (patch.assignedTo !== undefined) {
    const team = await repo.getTeam();
    if (!team) throw userError("Aucune équipe.");
    if (patch.assignedTo !== null && !team.members.some((m) => m.userId === patch.assignedTo)) throw userError("Membre inconnu.");
    clean.assignedTo = patch.assignedTo;
  }
  const p = await repo.updateProspect(id, clean);
  revalidatePath("/app", "layout");
  return p;
}

export async function deleteProspect(id: string) {
  const { repo } = await getRepo();
  await repo.deleteProspect(id);
  revalidatePath("/app", "layout");
  redirect("/app/prospects");
}

/* ---------- Sites ---------- */

/**
 * Crée le site d'un prospect, sans choix de modèle : le métier donne la base,
 * le commerce donne le reste (textes, photos, couleurs, police, mise en page).
 */
export async function createSite(prospectId: string, format = 0) {
  const { session, repo } = await getRepo();
  const prospect = await repo.getProspect(prospectId);
  if (!prospect) throw userError("Prospect introuvable");
  // Chaque création est une nouvelle démo : les précédentes restent dans « Mes démos ».
  // Compte sans abonnement : le site est généré, puis affiché flouté sous les offres.
  const locked = await paywalled(repo, session);
  if (locked) await previewRoom(repo);
  const guarded = locked ? null : await guardGeneration(repo, session, { fromProspect: true });
  const { template, contents } = await siteFormats(repo, prospect, sandbox(session) ? null : session.ownerId);
  const slug = `${slugify(`${prospect.name} ${prospect.city}`)}-${randomBytes(3).toString("hex")}`;
  const content = contents[Number.isInteger(format) && format >= 0 && format < contents.length ? format : 0];
  const site = await repo.createSite({ prospectId, template, slug, content: locked ? { ...content, preview: true } : content });
  if (guarded) await chargeSite(repo, `${site.id}:1`, content.businessName);
  revalidatePath("/app", "layout");
  return { siteId: site.id, locked };
}

/**
 * Crée le site d'un commerce à partir d'un modèle de la galerie : la composition, les sections et les effets
 * de la démonstration sont conservés ; le nom, les coordonnées et les photos du commerce prennent la place de ceux du commerce fictif.
 * Le commerce est un prospect existant, ou un nouveau commerce saisi à la main.
 */
export async function createSiteFromModel(input: {
  trade: string;
  variant: string;
  prospectId?: string | null;
  business?: { name: string; city: string; address?: string; postalCode?: string; phone?: string; email?: string; website?: string } | null;
  /** Ancienne option : le modèle crée désormais toujours une nouvelle démo, sans remplacer les précédentes. */
  replace?: boolean;
  /** Offre « un modèle au choix » : l'utilisateur confirme que ce rendu devient son modèle. */
  choose?: boolean;
  /** Format choisi à la première étape (0 à 3) : sa couleur, sa typographie et son accroche habillent le modèle. */
  format?: number | null;
  /** Modèle de la collection (univers graphique) : sa mise en page, ses textes et sa couleur servent de base. */
  showcase?: string | null;
}) {
  const { session, repo } = await getRepo();
  const trade = tradeById(String(input.trade ?? ""));
  if (!trade || !isVariant(input.variant)) throw userError("Ce modèle n'existe pas.");
  const showcase = input.showcase ? publicShowcase(String(input.showcase)) : null;
  if (input.showcase && (!showcase || showcase.trade !== trade.id)) throw userError("Ce modèle n'existe pas.");
  // Compte sans abonnement : la génération a lieu, le site s'affiche ensuite flouté sous les offres (aucun crédit débité).
  const locked = await paywalled(repo, session);
  // Le rendu et le métier du modèle doivent faire partie de l'offre, avant toute écriture.
  const guarded = locked ? null : await guardGeneration(repo, session, { style: input.variant, fromProspect: Boolean(input.prospectId), choose: input.choose === true, sector: SECTORS.find((x) => x.trades.includes(trade.id))?.id ?? activityGroup(trade.activity).id });
  let prospect = input.prospectId ? await repo.getProspect(String(input.prospectId)) : null;
  if (input.prospectId && !prospect) throw userError("Prospect introuvable.");
  if (!prospect) {
    const b = input.business;
    const name = String(b?.name ?? "").trim().slice(0, 120);
    if (!name) throw userError("Indiquez le nom du commerce.");
    prospect = await repo.createProspect({
      externalId: null,
      source: "manuel",
      fictitious: false,
      name,
      activity: trade.activity,
      trade: guessTrade(trade.activity) ?? guessTrade(trade.name) ?? "artisan",
      address: String(b?.address ?? "").trim().slice(0, 160),
      postalCode: String(b?.postalCode ?? "").trim().slice(0, 10),
      city: String(b?.city ?? "").trim().slice(0, 80),
      phone: String(b?.phone ?? "").replace(/[^\d+ ().-]/g, "").trim().slice(0, 30) || null,
      // Son site actuel, s'il a été indiqué : ses photos passent alors devant celles du modèle.
      website: cleanWebsite(b?.website),
      lat: null,
      lng: null,
      priority: "moyenne",
      contactName: null,
      email: cleanEmail(b?.email),
      notes: "",
    });
  }
  if (locked) await previewRoom(repo);
  // Les photos du commerce (fiche Google, pages de réservation, son propre site) passent devant celles du modèle.
  const seed = hashSeed(`${prospect.name}|${prospect.address}|${prospect.city}|${prospect.id}`);
  const own = await sitePhotos(repo, prospect, seed, false, sandbox(session) ? null : session.ownerId).catch(() => [] as string[]);
  const base = sanitizeContent(modelContent(trade, input.variant, prospect, own, showcase));
  // Format choisi pour ce commerce : il donne la couleur, la typographie et l'accroche ; le style donne la mise en page.
  const look = input.prospectId && typeof input.format === "number" ? await formatLook(repo, prospect, input.format).catch(() => null) : null;
  // Dans un univers graphique, la couleur et la typographie font partie de l'univers : seule l'accroche du format est reprise.
  const dressed: SiteContent = look ? { ...base, title: look.title, intro: look.intro, ...(base.style && !showcase && { style: { ...base.style, color: look.color, font: look.font } }) } : base;
  const content: SiteContent = { ...dressed, ...(locked && { preview: true }) };
  // Une nouvelle démo, à côté des précédentes (aucune n'est remplacée).
  const slug = `${slugify(`${prospect.name} ${prospect.city}`)}-${randomBytes(3).toString("hex")}`;
  const site = await repo.createSite({ prospectId: prospect.id, template: modelFor(prospect).template, slug, content });
  if (guarded) await chargeSite(repo, `${site.id}:1`, content.businessName);
  revalidatePath("/app", "layout");
  return { siteId: site.id, locked };
}

/**
 * Supprime une démo (et ses photos importées). Refusé pour le site en ligne d'un client
 * (activé ou relié à son nom de domaine) : il faut d'abord le repasser en démonstration.
 */
export async function deleteDemo(siteId: string) {
  const { session, repo } = await getRepo();
  const site = await repo.getSite(String(siteId));
  if (!site) throw userError("Cette démo n'existe plus.");
  const prospect = await repo.getProspect(site.prospectId);
  const primary = await repo.getSiteForProspect(site.prospectId);
  const live = Boolean(prospect && ((prospect.status === "client" && prospect.activatedAt) || prospect.domainStatus !== "aucun"));
  if (live && primary?.id === site.id && site.published) {
    throw userError("C'est le site en ligne de ce client : repassez-le en démonstration (ou détachez son nom de domaine) avant de le supprimer.");
  }
  await repo.deleteSite(site.id);
  if (session.backend === "supabase") {
    // Photos importées pour cette démo : rangées dans le dossier du compte, effacées par l'API de stockage.
    const paths = (site.content.photos?.own ?? [])
      .map((u) => u.split("/site-photos/")[1]?.split("?")[0])
      .filter((x): x is string => Boolean(x) && x.startsWith(`${session.ownerId}/${site.id}/`));
    if (paths.length) {
      const db = await supabaseServer();
      await db.storage.from("site-photos").remove(paths).catch(() => undefined);
    }
  }
  revalidatePath("/app", "layout");
  if (site.published) revalidatePath(`/s/${site.slug}`);
  return { ok: true };
}

/** Adresse http(s) d'un site indiqué à la main, sinon null. */
function cleanWebsite(raw: unknown): string | null {
  const text = String(raw ?? "").trim().slice(0, 300);
  if (!text) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

/**
 * Lit le site actuel d'un commerce (page d'accueil publique) pour préremplir « Nouveau commerce » :
 * nom, téléphone, e-mail, adresse et photos, seulement ce qui y est écrit.
 */
export async function readBusinessSite(raw: string) {
  await getRepo();
  const text = String(raw ?? "").trim().slice(0, 300);
  if (!text) throw userError("Indiquez l'adresse du site, par exemple www.exemple.fr.");
  const found = await readExistingSite(text);
  if (!found) throw userError("Ce site n'a pas pu être lu. Vérifiez l'adresse, ou saisissez les informations à la main.");
  return found;
}

/** Limite des sites en attente d'abonnement : au-delà, on invite à choisir une offre pour les afficher. */
async function previewRoom(repo: Awaited<ReturnType<typeof getRepo>>["repo"]) {
  const waiting = (await repo.listSites().catch(() => [])).filter((s) => s.content.preview).length;
  if (waiting >= PREVIEW_LIMIT) throw userError(`Vous avez déjà ${waiting} sites prêts en attente : choisissez votre abonnement pour les afficher et en générer d'autres.`);
}

/**
 * Aperçu d'un site juste généré, pour l'écran de génération : le contenu réel si le site est ouvert,
 * sinon une version illisible (faux textes, miniatures) que l'écran affiche floutée sous les offres.
 */
export async function sitePreview(siteId: string): Promise<{ locked: boolean; template: TemplateId; content: SiteContent | null; name: string }> {
  const { session, repo } = await getRepo();
  const site = await repo.getSite(String(siteId));
  if (!site) throw userError("Site introuvable.");
  const locked = Boolean(site.content.preview) && (await paywalled(repo, session));
  return { locked, template: site.template, content: locked ? redactContent(site.content) : site.content, name: site.content.businessName };
}

/** Refuse une action dont la fonctionnalité n'est pas incluse dans l'offre du compte (contrôle côté serveur). */
async function gate(feature: Feature) {
  const { session, repo } = await getRepo();
  await requireFeature(repo, session, feature);
}

/** Débite une génération réussie ; le site reste créé même si le débit échoue (aucune perte pour l'utilisateur). */
async function chargeSite(repo: Awaited<ReturnType<typeof getRepo>>["repo"], ref: string, name: string) {
  await charge(repo, "generation", [ref], `Site : ${name}`).catch((e) => console.error("Débit de génération", e));
}

/** Vocabulaire du métier : uniquement des textes courts. */
function cleanWords(input: unknown): SiteWords | undefined {
  if (!input || typeof input !== "object") return undefined;
  const x = input as Record<string, unknown>;
  const out: Record<string, string | string[]> = {};
  for (const k of ["list", "listKicker", "listNote", "gallery", "galleryKicker", "book", "cta", "more", "visit", "tagline"]) {
    if (typeof x[k] === "string" && x[k]) out[k] = (x[k] as string).slice(0, 140);
  }
  for (const k of ["journey", "captions"]) {
    const list = Array.isArray(x[k]) ? (x[k] as unknown[]).filter((v): v is string => typeof v === "string" && v.length > 0).slice(0, 6).map((v) => v.slice(0, 90)) : [];
    if (list.length) out[k] = list;
  }
  return Object.keys(out).length ? (out as SiteWords) : undefined;
}

const BLOCK_TYPES = ["offer", "feature", "plans", "steps", "planning", "facts", "faq", "team", "zone", "gallery", "booking"];
const BOOKING_MODES = ["table", "rdv", "devis", "sejour", "essai", "commande", "estimation", "contact"];

/** Sections d'un site issu d'un modèle : uniquement des textes courts, dans les types connus. */
function cleanBlocks(input: unknown): SiteBlock[] {
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const list = Array.isArray(input) ? input : [];
  return list
    .filter((x): x is SiteBlock => Boolean(x) && typeof x === "object" && BLOCK_TYPES.includes((x as SiteBlock).type))
    .slice(0, 12)
    .map((x) => ({
      type: x.type,
      ...(str(x.title, 120) && { title: str(x.title, 120) }),
      ...(str(x.kicker, 80) && { kicker: str(x.kicker, 80) }),
      ...(str(x.text, 600) && { text: str(x.text, 600) }),
      ...(Array.isArray(x.items) && {
        items: x.items.slice(0, 12).map((i) => ({
          title: str(i?.title, 160),
          ...(str(i?.text, 500) && { text: str(i?.text, 500) }),
          ...(str(i?.value, 60) && { value: str(i?.value, 60) }),
          ...(Array.isArray(i?.points) && { points: i.points.filter((v): v is string => typeof v === "string" && v.length > 0).slice(0, 10).map((v) => v.slice(0, 120)) }),
        })),
      }),
      ...(x.mode && BOOKING_MODES.includes(x.mode) && { mode: x.mode }),
      ...(Number.isInteger(x.photo) && (x.photo as number) >= 0 && (x.photo as number) < 9 && { photo: x.photo }),
    }));
}

/** Mise en scène du style Immersif : rangs de photos et textes courts. */
function cleanScene(input: unknown): SiteScene | undefined {
  if (!input || typeof input !== "object") return undefined;
  const x = input as SiteScene;
  if (!["plat", "visite", "vitrine"].includes(x.kind)) return undefined;
  const rank = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < 9 ? (v as number) : 0);
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const chips = Array.isArray(x.chips) ? x.chips.filter((v): v is string => typeof v === "string" && v.length > 0).slice(0, 8).map((v) => v.slice(0, 40)) : [];
  return {
    kind: x.kind,
    hero: rank(x.hero),
    ...(chips.length && { chips }),
    chapters: (Array.isArray(x.chapters) ? x.chapters : []).slice(0, 4).map((c) => ({ photo: rank(c?.photo), title: str(c?.title, 80), text: str(c?.text, 240) })),
  };
}

function sanitizeContent(c: SiteContent): SiteContent {
  const s = (v: unknown, max = 400) => (typeof v === "string" ? v.slice(0, max) : "");
  const url = (v: unknown) => {
    const x = s(v, 600);
    return x.startsWith("/photos/") || /^\/api\/photo\?n=places%2F[\w-]+%2Fphotos%2F[\w-]+$/.test(x) || /^https:\/\/[^\s"'<>]+$/.test(x) ? x : "";
  };
  // Site issu d'un modèle de la galerie : son métier, son style, ses sections et sa mise en scène sont conservés.
  const model = c.model && tradeById(c.model.trade) && isVariant(c.model.variant) ? { trade: c.model.trade, variant: c.model.variant, ...(isUniverse(c.model.univers) && { univers: c.model.univers }) } : null;
  return {
    businessName: s(c.businessName, 120),
    activity: s(c.activity, 80),
    title: s(c.title, 160),
    intro: s(c.intro, 2000),
    services: (c.services ?? []).slice(0, model ? 30 : 20).map((x) => ({ id: s(x.id, 40), name: s(x.name, 120), description: s(x.description, 300), price: s(x.price, 40), ...(model && typeof x.group === "string" && x.group && { group: s(x.group, 60) }) })),
    hours: (c.hours ?? []).slice(0, 7).map((h) => ({
      day: s(h.day, 12),
      closed: Boolean(h.closed),
      slots: (h.slots ?? []).slice(0, 3).map((x) => ({ from: s(x.from, 5), to: s(x.to, 5) })),
    })),
    hoursConfirmed: Boolean(c.hoursConfirmed),
    photos: {
      hero: url(c.photos?.hero),
      gallery: (c.photos?.gallery ?? []).slice(0, model ? 8 : 6).map(url),
      ...((c.photos?.own ?? []).length && { own: (c.photos?.own ?? []).map(url).filter((x) => x.startsWith("https://")).slice(0, 12) }),
    },
    contact: {
      phone: s(c.contact?.phone, 30),
      email: s(c.contact?.email, 120),
      address: s(c.contact?.address, 160),
      postalCode: s(c.contact?.postalCode, 10),
      city: s(c.contact?.city, 80),
    },
    accent: ["cuivre", "encre", "sauge", "bordeaux"].includes(c.accent) ? c.accent : "cuivre",
    ...(cleanStyle(c.style) && { style: cleanStyle(c.style) }),
    ctaLabel: s(c.ctaLabel, 60),
    ...(cleanWords(c.words) && { words: cleanWords(c.words) }),
    ...(model && { model, blocks: cleanBlocks(c.blocks), ...(cleanScene(c.scene) && { scene: cleanScene(c.scene) }) }),
    fictitious: Boolean(c.fictitious),
    touched: (c.touched ?? []).filter((x) => typeof x === "string").slice(0, 20),
  };
}

export async function saveSiteContent(siteId: string, content: SiteContent) {
  const { session, repo } = await getRepo();
  await assertSiteOpen(repo, session, await repo.getSite(siteId));
  const site = await repo.updateSite(siteId, { content: sanitizeContent(content) });
  return { updatedAt: site.updatedAt };
}

/** Un domaine noté sur la fiche avant la publication du site : le raccordement reprend ici, sans bloquer la publication. */
async function resumeDomain(repo: Awaited<ReturnType<typeof getRepo>>["repo"], prospectId: string) {
  try {
    const p = await repo.getProspect(prospectId);
    if (p?.domain && p.domainStatus === "action") await syncDomain(repo, prospectId);
  } catch (e) {
    console.warn(`[domaines] reprise après publication : ${(e as Error).message}`);
  }
}

export async function publishSite(siteId: string, content: SiteContent) {
  const { session, repo } = await getRepo();
  await assertSiteOpen(repo, session, await repo.getSite(siteId));
  const clean = sanitizeContent(content);
  const now = new Date().toISOString();
  const site = await repo.updateSite(siteId, { content: clean, published: clean, publishedAt: now });
  await resumeDomain(repo, site.prospectId);
  revalidatePath("/app", "layout");
  revalidatePath(`/s/${site.slug}`);
  return { slug: site.slug, publishedAt: now };
}

/** Publie un site conçu par l'IA : le document enregistré devient la version en ligne. */
export async function publishDesignedSite(siteId: string) {
  const { session, repo } = await getRepo();
  const current = await repo.getSite(siteId);
  await assertSiteOpen(repo, session, current);
  if (!current?.content.html) throw userError("Site introuvable.");
  if (current.content.qa?.blocked) throw userError("Ce site a un défaut bloquant : corrigez-le ou reconcevez-le avant de publier.");
  const now = new Date().toISOString();
  const site = await repo.updateSite(siteId, { published: current.content, publishedAt: now });
  await resumeDomain(repo, site.prospectId);
  revalidatePath("/app", "layout");
  revalidatePath(`/s/${site.slug}`);
  return { slug: site.slug, publishedAt: now };
}

/** Photos du commerce ajoutées à un site conçu par l'IA : elles serviront à la prochaine conception ou modification. */
export async function attachOwnPhotos(siteId: string, urls: string[]) {
  const { session, repo } = await getRepo();
  const current = await repo.getSite(siteId);
  await assertSiteOpen(repo, session, current);
  if (!current) throw userError("Site introuvable.");
  const own = [...new Set([...(current.content.photos.own ?? []), ...urls.filter((u) => /^https:\/\/[^\s"'<>]+$/.test(u))])].slice(0, 12);
  // Elles prennent la place des photos de bibliothèque : la principale d'abord, puis la galerie.
  const gallery = current.content.photos.gallery.map((g, i) => own[i + 1] ?? g);
  await repo.updateSite(siteId, { content: { ...current.content, photos: { hero: own[0] ?? current.content.photos.hero, gallery, own } } });
  revalidatePath(`/app/sites/${siteId}`);
  return own;
}

/** Retire une photo du commerce d'un site (conçu par l'IA) : la bibliothèque reprend sa place. */
export async function detachOwnPhoto(siteId: string, url: string) {
  const { session, repo } = await getRepo();
  const current = await repo.getSite(siteId);
  await assertSiteOpen(repo, session, current);
  if (!current) throw userError("Site introuvable.");
  const own = (current.content.photos.own ?? []).filter((u) => u !== url);
  const lib = current.content.photos.gallery.filter((g) => !(current.content.photos.own ?? []).includes(g));
  const fallback = lib[0] ?? current.content.photos.hero;
  const photos = {
    ...current.content.photos,
    own,
    hero: current.content.photos.hero === url ? (own[0] ?? fallback) : current.content.photos.hero,
    gallery: current.content.photos.gallery.map((g) => (g === url ? fallback : g)),
  };
  await repo.updateSite(siteId, { content: { ...current.content, photos } });
  revalidatePath(`/app/sites/${siteId}`);
  return own;
}

/** Abandonne la conception par l'IA et revient au site composé par Websolt. */
export async function dropDesignedSite(siteId: string) {
  const { session, repo } = await getRepo();
  const current = await repo.getSite(siteId);
  await assertSiteOpen(repo, session, current);
  if (!current) throw userError("Site introuvable.");
  await repo.updateSite(siteId, { content: sanitizeContent(current.content) });
  revalidatePath("/app", "layout");
}

/* ---------- Rappels, commissions, automatisations ---------- */

const DUE = /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/;

export async function addReminder(input: { prospectId: string | null; assignedTo: string | null; type: string; title: string; dueAt: string; notes: string }) {
  const { repo } = await getRepo();
  const title = String(input.title ?? "").trim().slice(0, 200);
  if (!title) throw userError("Écrivez ce qu'il faut faire.");
  if (!DUE.test(input.dueAt)) throw userError("Choisissez la date.");
  const team = await repo.getTeam();
  const assignedTo = input.assignedTo && team?.members.some((m) => m.userId === input.assignedTo) ? input.assignedTo : null;
  const prospectId = input.prospectId && (await repo.getProspect(input.prospectId)) ? input.prospectId : null;
  const r = await repo.createReminder({ prospectId, assignedTo, type: REMINDER_TYPES.includes(input.type) ? input.type : "Autre", title, dueAt: input.dueAt, notes: String(input.notes ?? "").slice(0, 2000) });
  revalidatePath("/app", "layout");
  return r;
}

export async function setReminderDone(id: string, done: boolean) {
  const { repo } = await getRepo();
  await repo.updateReminder(id, { done: Boolean(done) });
  revalidatePath("/app", "layout");
}

export async function removeReminder(id: string) {
  const { repo } = await getRepo();
  await repo.deleteReminder(id);
  revalidatePath("/app", "layout");
}

/** Seul un administrateur de l'équipe (ou l'utilisateur seul) modifie les réglages. */
async function settingsAccess() {
  const { session, repo } = await getRepo();
  const team = await repo.getTeam();
  if (team && team.members.find((m) => m.userId === session.ownerId)?.role !== "admin") throw userError("Réservé aux administrateurs de l'équipe.");
  return { repo, team, settings: withDefaults(await repo.getSettings()) };
}

export interface SearchHit {
  href: string;
  /** « Prospect », « Client », « Devis », « Facture ». */
  kind: string;
  title: string;
  sub: string;
}

/** Recherche dans tout l'espace : prospects et clients (nom, ville, téléphone, contact, e-mail), devis et factures (numéro, client). */
export async function globalSearch(query: string): Promise<SearchHit[]> {
  const norm = (v: string | null | undefined) => (v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const q = norm(String(query ?? "").trim().slice(0, 60));
  if (q.length < 2) return [];
  const digits = q.replace(/\D/g, "");
  const { repo } = await getRepo();
  const [prospects, docs] = await Promise.all([repo.listProspects(), repo.listDocuments().catch(() => [])]);
  const hits: (SearchHit & { rank: number })[] = [];
  for (const p of prospects) {
    const name = norm(p.name);
    const rank = name.startsWith(q) ? 0 : name.includes(q) ? 1 : norm(p.contactName).includes(q) || norm(p.email).includes(q) ? 2 : norm(p.city).includes(q) || norm(p.activity).includes(q) ? 3 : digits.length >= 4 && (p.phone ?? "").replace(/\D/g, "").includes(digits) ? 2 : -1;
    if (rank < 0) continue;
    hits.push({ rank, href: `/app/prospects/${p.id}`, kind: p.status === "client" ? "Client" : "Prospect", title: p.name, sub: [p.activity, p.city, p.phone].filter(Boolean).join(" · ") });
  }
  for (const d of docs) {
    if (!norm(d.number).includes(q) && !norm(d.data.client.name).includes(q)) continue;
    hits.push({ rank: norm(d.number).includes(q) ? 0 : 2, href: `/app/documents/${d.id}`, kind: d.kind === "devis" ? "Devis" : "Facture", title: `${d.number} — ${d.data.client.name}`, sub: money(d.total) });
  }
  return hits.sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title)).slice(0, 10).map((h) => ({ href: h.href, kind: h.kind, title: h.title, sub: h.sub }));
}

/** Renomme les étapes du suivi (le nom seulement : l'étape et ses prospects ne changent pas). */
export async function saveStageNames(names: Record<string, string>) {
  const { repo, settings } = await settingsAccess();
  const stages: Partial<Record<ProspectStatus, string>> = {};
  const seen = new Set<string>();
  for (const s of STAGE_DEFAULTS) {
    const name = cleanStageName(names?.[s.id]) || s.label;
    if (seen.has(name.toLowerCase())) throw userError(`Deux étapes ne peuvent pas porter le même nom (« ${name} »).`);
    seen.add(name.toLowerCase());
    // On ne garde que les noms qui diffèrent de l'origine.
    if (name !== s.label) stages[s.id] = name;
  }
  await repo.saveSettings({ ...settings, stages });
  revalidatePath("/app", "layout");
}

export async function saveCommissionRates(rates: Record<string, number>) {
  await gate("team");
  const { repo, team, settings } = await settingsAccess();
  const allowed = team ? team.members.map((m) => m.userId) : ["moi"];
  const commissions = Object.fromEntries(allowed.map((k) => [k, Math.max(0, Math.min(100, Math.round((Number(rates[k]) || 0) * 10) / 10))]));
  await repo.saveSettings({ ...settings, commissions });
  revalidatePath("/app/commissions");
}

export async function saveAutomations(rules: Record<string, { on: boolean; days: number }>) {
  await gate("automations");
  const { repo, settings } = await settingsAccess();
  const { session } = await getRepo();
  // Les règles non incluses dans l'offre restent éteintes, quoi que demande le navigateur.
  const next = await planAutomations(repo, session, withDefaults({ ...settings, automations: rules as never }));
  await repo.saveSettings(next);
  revalidatePath("/app/automatisations");
}

export async function runAutomationsNow() {
  await gate("automations");
  const { session, repo } = await getRepo();
  const settings = await planAutomations(repo, session, withDefaults(await repo.getSettings()));
  const result = await runAutomations(repo, settings);
  await repo.saveSettings({ ...settings, lastAutoRun: todayIn() });
  revalidatePath("/app", "layout");
  return result;
}

/* ---------- Équipe ---------- */

function teamError(msg: string) {
  if (/already_member/.test(msg)) return "Vous faites déjà partie d'une équipe.";
  if (/invalid_invite/.test(msg)) return "Ce lien d'invitation n'est plus valable.";
  if (/team_full/.test(msg)) return "Cette équipe est complète : le nombre d'utilisateurs de l'offre est atteint. Son responsable peut passer à l'offre supérieure.";
  return "L'opération n'a pas abouti. Réessayez dans un instant.";
}

export async function createTeam(_: AuthState, form: FormData): Promise<AuthState> {
  await gate("team");
  if (!supabaseEnabled()) return { error: "Les équipes demandent une base Supabase configurée." };
  const prenom = cleanName(form.get("prenom"), 40);
  const equipe = cleanName(form.get("equipe"), 60);
  if (!prenom) return { error: "Indiquez votre prénom." };
  await getRepo();
  const db = await supabaseServer();
  const { error } = await db.rpc("create_team", { p_name: equipe || `Équipe de ${prenom}`, p_member_name: prenom });
  if (error) return { error: teamError(error.message) };
  revalidatePath("/app", "layout");
  redirect("/app/equipe");
}

/** Rejoindre une équipe depuis un lien d'invitation (ouvre un espace si besoin). */
export async function joinTeam(_: AuthState, form: FormData): Promise<AuthState> {
  if (!supabaseEnabled()) return { error: "Les équipes demandent une base Supabase configurée." };
  const token = String(form.get("token") ?? "");
  const prenom = cleanName(form.get("prenom"), 40);
  if (!/^[a-f0-9]{32}$/.test(token)) return { error: "Ce lien d'invitation n'est plus valable." };
  if (!prenom) return { error: "Indiquez votre prénom." };
  const db = await supabaseServer();
  const { data } = await db.auth.getUser();
  if (!data.user && !(await openDemoSession(db))) return { error: "Impossible d'ouvrir votre espace pour le moment." };
  const { error } = await db.rpc("join_team", { p_token: token, p_name: prenom });
  if (error) return { error: teamError(error.message) };
  revalidatePath("/app", "layout");
  redirect("/app/prospects");
}

export async function removeMember(userId: string) {
  await gate("team");
  await getRepo();
  if (!/^[0-9a-f-]{36}$/i.test(userId)) throw userError("Membre inconnu.");
  const db = await supabaseServer();
  const { error } = await db.rpc("remove_team_member", { p_user: userId });
  if (error) throw userError(teamError(error.message));
  revalidatePath("/app", "layout");
}

/* ---------- Authentification ---------- */

export interface AuthState {
  error?: string;
  info?: string;
}

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  if (!supabaseEnabled()) return { error: "Supabase n'est pas configuré sur ce serveur." };
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const mode = form.get("mode") === "inscription" ? "inscription" : "connexion";
  if (!email || password.length < 8) return { error: "Indiquez un e-mail et un mot de passe d'au moins 8 caractères." };
  const db = await supabaseServer();
  if (mode === "inscription") {
    const made = await register(db, email, password);
    if (made.error) return { error: made.error };
    if (made.confirm) return { info: "Compte créé. Confirmez votre adresse via l'e-mail reçu, puis connectez-vous." };
  } else {
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) return { error: traduire(error.message) };
  }
  redirect("/app");
}

/** Inscription à la fin du questionnaire de démarrage (avec création de l'équipe si elle a été annoncée). */
export async function signUpOnboarding(input: { email: string; password: string; prenom?: string; equipe?: string; revenu?: number; prix?: number }): Promise<{ error?: string; confirm?: boolean; href?: string }> {
  if (!supabaseEnabled()) return { error: "L'inscription n'est pas disponible sur ce serveur." };
  const email = String(input.email ?? "").trim().slice(0, 200);
  const password = String(input.password ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Indiquez une adresse e-mail valide." };
  if (password.length < 8) return { error: "Choisissez un mot de passe d'au moins 8 caractères." };
  const db = await supabaseServer();
  const made = await register(db, email, password);
  if (made.error) return { error: made.error };
  if (made.confirm) return { confirm: true };
  // L'objectif de revenus donné dans le questionnaire devient le premier objectif du compte (modifiable ensuite).
  const goals = cleanGoals({ monthly: input.revenu, avgPrice: input.prix, rates: DEFAULT_RATES, daysPerWeek: 5 });
  const { data: who } = await db.auth.getUser();
  if (typeof goals !== "string" && who.user) await db.from("sales_goals").upsert({ owner_id: who.user.id, data: goals, updated_at: new Date().toISOString() });
  const prenom = cleanName(input.prenom ?? null, 40);
  if (prenom) {
    const equipe = cleanName(input.equipe ?? null, 60);
    await db.rpc("create_team", { p_name: equipe || `Équipe de ${prenom}`, p_member_name: prenom });
  }
  // Juste inscrit : on commence par l'explorateur (le reste de l'outil s'ouvre avec l'abonnement).
  return { href: "/app/explorer?bienvenue=1" };
}

/**
 * Crée le compte et ouvre la session. Le serveur crée le compte déjà confirmé (aucun e-mail de confirmation à attendre),
 * puis connecte la personne. Sans le secret serveur, on retombe sur l'inscription classique avec e-mail de confirmation.
 */
async function register(db: Awaited<ReturnType<typeof supabaseServer>>, email: string, password: string): Promise<{ error?: string; confirm?: boolean }> {
  if (!(await allow("inscription", ipMark(clientIp(await headers()))))) return { error: "Trop de comptes créés depuis votre connexion. Réessayez dans une heure." };
  if (!config.demoAccountSecret) {
    const { data, error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: await confirmUrl() } });
    if (error) return { error: traduire(error.message) };
    // Session ouverte : le parrainage est rattaché tout de suite ; sinon au retour du lien de confirmation.
    if (data.session) await claimReferral(db);
    return data.session ? {} : { confirm: true };
  }
  const made = await db.rpc("create_account", { p_secret: config.demoAccountSecret, p_email: email, p_password: password });
  if (made.error) {
    const m = made.error.message;
    if (/email_taken/.test(m)) return { error: "Un compte existe déjà avec cet e-mail. Connectez-vous." };
    if (/invalid_email/.test(m)) return { error: "Cette adresse e-mail n'est pas valide." };
    if (/weak_password/.test(m)) return { error: "Choisissez un mot de passe d'au moins 8 caractères." };
    if (/rate_limited/.test(m)) return { error: "Trop d'inscriptions en même temps : réessayez dans une minute." };
    console.warn(`[inscription] ${m}`);
    return { error: "L'inscription n'a pas abouti. Réessayez dans un instant." };
  }
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) return { error: traduire(error.message) };
  // Lien de parrainage suivi avant l'inscription : la base décide si le compte peut être rattaché.
  await claimReferral(db);
  return {};
}

/** Adresse où ramène le lien de confirmation reçu par e-mail : ce site, pas une adresse par défaut. */
async function confirmUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  if (!host) return undefined;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}/auth/callback`;
}

function traduire(msg: string) {
  if (/invalid login/i.test(msg)) return "E-mail ou mot de passe incorrect.";
  if (/already registered/i.test(msg)) return "Un compte existe déjà avec cet e-mail.";
  if (/password/i.test(msg) && /(weak|short|at least)/i.test(msg)) return "Mot de passe trop simple : au moins 8 caractères.";
  if (/rate limit|too many/i.test(msg)) return "Trop de tentatives : réessayez dans quelques minutes.";
  if (/invalid/i.test(msg) && /email/i.test(msg)) return "Cette adresse e-mail n'est pas acceptée.";
  if (/error sending/i.test(msg)) return "L'e-mail de confirmation n'a pas pu être envoyé. Réessayez dans quelques minutes, ou continuez avec Google.";
  if (/email not confirmed/i.test(msg)) return "Adresse e-mail non confirmée : vérifiez votre boîte de réception.";
  return msg;
}

export async function signOut() {
  if (supabaseEnabled()) {
    const db = await supabaseServer();
    await db.auth.signOut();
  }
  const store = await cookies();
  store.delete(DEMO_COOKIE);
  // Session d'administrateur mise de côté pendant l'usage d'un compte de test : elle ne survit pas à une déconnexion.
  for (const c of store.getAll()) if (c.name.startsWith("ws-admin-")) store.delete(c.name);
  redirect("/");
}

/**
 * Suppression définitive du compte et de toutes ses données (prospects, sites, documents, rappels, réglages,
 * photos importées). Refusée tant qu'un abonnement est en cours.
 */
export async function deleteMyAccount(confirm: string) {
  const { session, repo } = await getRepo();
  if (session.beta) throw userError("Ce compte de test ne se supprime pas : remettez-le à zéro depuis le panneau bêta.");
  if (String(confirm ?? "").trim().toUpperCase() !== "SUPPRIMER") throw userError("Tapez SUPPRIMER pour confirmer.");
  if (session.backend === "supabase") {
    const db = await supabaseServer();
    // Photos importées : rangées dans un dossier au nom du compte, effacées par l'API de stockage.
    const sites = await repo.listSites().catch(() => []);
    const paths = sites
      .flatMap((s) => s.content.photos?.own ?? [])
      .map((u) => u.split("/site-photos/")[1]?.split("?")[0])
      .filter((x): x is string => Boolean(x) && x.startsWith(`${session.ownerId}/`));
    if (paths.length) await db.storage.from("site-photos").remove(paths);
    const { error } = await db.rpc("delete_my_account");
    if (error) {
      if (error.message.includes("subscription_active")) throw userError("Un abonnement est en cours : résiliez-le d'abord, la suppression sera possible ensuite.");
      console.error("Suppression de compte", error.message);
      throw userError("La suppression n'a pas abouti. Réessayez dans un instant.");
    }
    await db.auth.signOut().catch(() => undefined);
  } else {
    await deleteLocalWorkspace(session.ownerId);
  }
  (await cookies()).delete(DEMO_COOKIE);
  redirect("/?compte=supprime");
}

/* ---------- Clients : mise en ligne ---------- */

export interface ActivationResult {
  ok: boolean;
  /** Message à afficher (erreur ou étape suivante). */
  message?: string;
}

async function clientAndSite(id: string) {
  const { session, repo } = await getRepo();
  const prospect = await repo.getProspect(id);
  if (!prospect || prospect.status !== "client") throw userError("Client introuvable.");
  const site = await repo.getSiteForProspect(id);
  return { session, repo, prospect, site };
}

/**
 * Met le site d'un client en ligne : sans bandeau de démonstration, ouvert aux moteurs de recherche.
 * Son nom de domaine se raccorde à part, depuis la section « Nom de domaine ».
 */
export async function activateClient(id: string): Promise<ActivationResult> {
  await gate("clients");
  const { repo, prospect, site } = await clientAndSite(id);
  if (!site?.published) return { ok: false, message: "Publiez d'abord le site de ce client depuis l'éditeur." };
  await repo.updateProspect(id, { activatedAt: prospect.activatedAt ?? new Date().toISOString() });
  revalidatePath("/app", "layout");
  revalidatePath(`/s/${site.slug}`);
  return { ok: true };
}

/** Repasse le site en démonstration (bandeau, non indexé). Le nom de domaine reste enregistré. */
export async function deactivateClient(id: string) {
  await gate("clients");
  const { repo, site } = await clientAndSite(id);
  await repo.updateProspect(id, { activatedAt: null });
  revalidatePath("/app", "layout");
  if (site) revalidatePath(`/s/${site.slug}`);
}

/* ---------- Devis et factures ---------- */

const DOC_PATHS = () => revalidatePath("/app", "layout");

/** Crée un devis ou une facture pour un prospect, prérempli (client, prestation, vos coordonnées du dernier document). */
export async function createDocument(prospectId: string, kind: DocKind): Promise<{ id: string }> {
  await gate("quotes");
  if (kind !== "devis" && kind !== "facture") throw userError("Type de document inconnu.");
  const { session, repo } = await getRepo();
  const [p, docs, profile] = await Promise.all([repo.getProspect(prospectId), repo.listDocuments(), repo.getIssuer()]);
  if (!p) throw userError("Prospect introuvable.");
  const range = estimatePrice(p.trade, p.website ? "faible" : "aucun");
  const issuedAt = today();
  const data: DocData = {
    issuer: profile ?? docs[0]?.data.issuer ?? { ...EMPTY_ISSUER, email: session.email ?? "" },
    client: await clientFromProspect(p),
    lines: [
      { label: `Création du site vitrine ${p.name} : maquette, textes, photos, version mobile`, qty: 1, unitPrice: range?.[0] ?? 900 },
      { label: "Nom de domaine, hébergement et référencement local — 1re année", qty: 1, unitPrice: 120 },
    ],
    vatRate: docs[0]?.data.vatRate ?? 0,
    notes: kind === "devis" ? "Acompte de 30 % à la commande, solde à la mise en ligne." : "",
    issuedAt,
    dueAt: addDays(issuedAt, 30),
    fromQuote: null,
    acceptedBy: null,
    acceptedAt: null,
  };
  const d = await repo.createDocument({ prospectId: p.id, kind, data, total: totals(data).ttc });
  DOC_PATHS();
  return { id: d.id };
}

export async function saveDocument(id: string, input: DocData): Promise<Doc> {
  await gate("quotes");
  const { repo } = await getRepo();
  const doc = await repo.getDocument(id);
  if (!doc) throw userError("Document introuvable.");
  if (!canEdit(doc)) throw userError("Ce document a déjà été envoyé : il n'est plus modifiable.");
  const data = cleanDocData(input, doc.data);
  const saved = await repo.updateDocument(id, { data, total: totals(data).ttc });
  // Les coordonnées saisies sur un document deviennent celles de l'entreprise, pour ne plus avoir à les retaper.
  // (en équipe, seul l'administrateur change les informations communes)
  if (issuerReady(data.issuer)) {
    const team = await repo.getTeam();
    const { session } = await getRepo();
    if (!team || team.members.find((m) => m.userId === session.ownerId)?.role === "admin") await repo.saveIssuer(data.issuer);
  }
  DOC_PATHS();
  return saved;
}

/** Enregistre les coordonnées de l'entreprise et les applique aux documents encore en brouillon. */
export async function saveIssuer(input: DocIssuer): Promise<{ ok: true }> {
  await gate("quotes");
  const { session, repo } = await getRepo();
  const issuer = cleanIssuer(input);
  if (!issuer.name.trim()) throw userError("Indiquez au moins le nom de votre entreprise.");
  if (issuer.email.trim() && !cleanEmail(issuer.email)) throw userError("L'adresse e-mail de l'entreprise n'est pas valide.");
  // En équipe, ces informations sont communes : seul l'administrateur les modifie.
  const team = await repo.getTeam();
  if (team && team.members.find((m) => m.userId === session.ownerId)?.role !== "admin") {
    throw userError("Seul l'administrateur de l'équipe peut modifier les informations de l'entreprise.");
  }
  await repo.saveIssuer(issuer);
  const drafts = (await repo.listDocuments()).filter((d) => d.status === "brouillon");
  await Promise.all(drafts.map((d) => repo.updateDocument(d.id, { data: { ...d.data, issuer } })));
  DOC_PATHS();
  return { ok: true };
}

const NEXT: Record<DocKind, Partial<Record<DocStatus, DocStatus[]>>> = {
  devis: { brouillon: ["envoye"], envoye: ["accepte", "refuse", "brouillon"], accepte: ["envoye"], refuse: ["brouillon"] },
  facture: { brouillon: ["envoye"], envoye: ["paye"], paye: ["envoye"] },
};

/** Change l'état d'un document. Une facture payée fait passer le prospect dans les clients. */
export async function setDocumentStatus(id: string, status: DocStatus): Promise<Doc> {
  await gate("quotes");
  const { repo } = await getRepo();
  const doc = await repo.getDocument(id);
  if (!doc) throw userError("Document introuvable.");
  if (doc.status === status) return doc;
  if (!NEXT[doc.kind][doc.status]?.includes(status)) throw userError("Changement d'état impossible.");
  if (status === "envoye" && doc.status === "brouillon") {
    const missing = missingMentions(doc);
    if (missing.length) throw userError(`Avant l'envoi, complétez : ${missing.join(", ")}.`);
  }
  // Dates d'envoi et de paiement : elles servent au suivi de l'objectif du mois.
  const stamp = new Date().toISOString();
  const data = status === "paye" ? { ...doc.data, paidAt: stamp } : status === "envoye" && doc.status === "brouillon" ? { ...doc.data, sentAt: stamp } : undefined;
  const saved = await repo.updateDocument(id, data ? { status, data } : { status });
  if (status === "paye" && doc.prospectId) {
    const p = await repo.getProspect(doc.prospectId);
    if (p && p.status !== "client") await repo.updateProspect(p.id, { status: "client" });
  }
  DOC_PATHS();
  return saved;
}

/**
 * Envoie le devis ou la facture au client par e-mail, depuis l'outil : le message porte le nom de l'entreprise,
 * contient le lien du document, et les réponses du client arrivent à l'adresse e-mail de l'entreprise.
 * Le document passe à l'état « envoyé ».
 */
export async function sendDocumentEmail(id: string, origin: string): Promise<Doc> {
  await gate("quotes");
  const { session, repo } = await getRepo();
  if (session.demo) throw userError("L'envoi d'e-mails depuis l'outil est réservé aux comptes inscrits. En démo, utilisez « Ouvrir ma messagerie ».");
  // Compte de test : aucun e-mail réel ne part pendant les essais.
  if (session.beta) throw userError("Compte de test (bêta) : aucun e-mail réel n'est envoyé depuis ce compte.");
  if (!mailEnabled()) throw userError("L'envoi d'e-mails n'est pas encore activé sur ce site.");
  const doc = await repo.getDocument(id);
  if (!doc) throw userError("Document introuvable.");
  const to = cleanEmail(doc.data.client.email);
  if (!to) throw userError("Renseignez l'adresse e-mail du client sur le document.");
  const missing = missingMentions(doc);
  if (missing.length) throw userError(`Avant l'envoi, complétez : ${missing.join(", ")}.`);
  const replyTo = cleanEmail(doc.data.issuer.email);
  if (!replyTo) throw userError("Renseignez l'adresse e-mail de votre entreprise (espace Équipe) : c'est là que le client répondra.");
  // Le lien ne peut mener qu'à ce site.
  const base = /^https:\/\/[a-z0-9.-]+$/i.test(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin) ? origin : "";
  if (!base) throw userError("Adresse du site invalide.");
  const link = `${base}/d/${doc.token}`;
  const quote = doc.kind === "devis";
  const company = doc.data.issuer.name.trim();
  await sendMail({
    to,
    fromName: company,
    replyTo,
    subject: `${quote ? "Devis" : "Facture"} ${doc.number} — ${company}`,
    paragraphs: quote
      ? [`Bonjour,`, `Voici le devis ${doc.number} pour ${doc.data.client.name}, d'un montant de ${money(doc.total)}.`, `Vous pouvez le consulter, l'enregistrer en PDF et donner votre accord directement en ligne.`, `Pour toute question, répondez simplement à ce message${doc.data.issuer.phone ? ` ou appelez le ${doc.data.issuer.phone}` : ""}.`, `Cordialement,\n${company}`]
      : [`Bonjour,`, `Voici la facture ${doc.number} pour ${doc.data.client.name}, d'un montant de ${money(doc.total)}.`, `Vous pouvez la consulter et l'enregistrer en PDF en ligne.`, `Pour toute question, répondez simplement à ce message${doc.data.issuer.phone ? ` ou appelez le ${doc.data.issuer.phone}` : ""}.`, `Cordialement,\n${company}`],
    button: { label: quote ? "Voir le devis" : "Voir la facture", url: link },
  });
  const saved = doc.status === "brouillon" ? await repo.updateDocument(id, { status: "envoye", data: { ...doc.data, sentAt: new Date().toISOString() } }) : doc;
  // L'adresse utilisée est gardée sur la fiche du commerce, pour les prochains documents.
  if (doc.prospectId) {
    const p = await repo.getProspect(doc.prospectId);
    if (p && !p.email) await repo.updateProspect(p.id, { email: to }).catch(() => undefined);
  }
  DOC_PATHS();
  return saved;
}

/** Crée la facture correspondant à un devis (mêmes lignes, numéro de facture suivant). */
export async function invoiceFromQuote(id: string): Promise<{ id: string }> {
  await gate("quotes");
  const { repo } = await getRepo();
  const quote = await repo.getDocument(id);
  if (!quote || quote.kind !== "devis") throw userError("Devis introuvable.");
  const issuedAt = today();
  const data: DocData = { ...quote.data, issuedAt, dueAt: addDays(issuedAt, 30), notes: "", fromQuote: quote.number, acceptedBy: null, acceptedAt: null };
  const d = await repo.createDocument({ prospectId: quote.prospectId, kind: "facture", data, total: totals(data).ttc });
  DOC_PATHS();
  return { id: d.id };
}

export async function deleteDocument(id: string) {
  await gate("quotes");
  const { repo } = await getRepo();
  const docs = await repo.listDocuments();
  const doc = docs.find((d) => d.id === id);
  if (!doc) return;
  if (doc.kind === "facture") {
    // La numérotation des factures doit rester continue : seul le dernier brouillon peut être supprimé.
    if (doc.status !== "brouillon") throw userError("Une facture envoyée ne peut pas être supprimée.");
    if (docs.some((d) => d.kind === "facture" && d.createdAt > doc.createdAt))
      throw userError("Seule la dernière facture en brouillon peut être supprimée, pour garder une numérotation continue.");
  }
  await repo.deleteDocument(id);
  DOC_PATHS();
}

/** Acceptation d'un devis par le commerçant, depuis le lien qu'il a reçu. */
export async function acceptQuote(token: string, name: string): Promise<{ ok: boolean }> {
  if (typeof token !== "string" || token.length < 24 || token.length > 64 || typeof name !== "string") return { ok: false };
  const ok = await publicDocs().accept(token, name.trim().slice(0, 80));
  if (ok) revalidatePath(`/d/${token}`);
  return { ok };
}

/** Enregistre l'objectif commercial de l'utilisateur. */
export async function saveGoals(input: Partial<SalesGoals>): Promise<{ ok: true }> {
  await gate("business_plan");
  const { repo } = await getRepo();
  const goals = cleanGoals(input);
  if (typeof goals === "string") throw userError(goals);
  await repo.saveGoals(goals);
  revalidatePath("/app/objectifs");
  return { ok: true };
}

type PhoneQuery = { externalId: string; name: string; address?: string; postalCode?: string; city: string; lat?: number | null; lng?: number | null };

export interface PhoneSearch {
  /** Numéros trouvés, par identifiant de commerce. */
  found: Record<string, string>;
  /** Issue de la recherche pour chaque commerce : trouvé, fiche sans numéro, fiche introuvable, plafond atteint, erreur de Google. */
  status: Record<string, PhoneStatus>;
  /** Date de la vérification chez Google, par commerce (réponses abouties seulement). */
  checkedAt: Record<string, string>;
  checked: number;
  /** Réponses servies par la mémoire partagée : aucune recherche payante. */
  cached: number;
  /** Recherches Google encore permises ce mois-ci pour ce compte. */
  left: number;
}

const GOOGLE_OFF = "La recherche des numéros sur Google n'est pas activée sur Websolt pour le moment. Les liens de recherche restent disponibles.";

/**
 * Cherche sur Google Places le numéro de commerces qui n'en ont pas (25 au plus par appel).
 * La mémoire partagée est consultée d'abord ; une recherche payante n'a lieu que dans les plafonds du mois.
 * Les prospects déjà enregistrés reçoivent le numéro trouvé. Réservé aux comptes inscrits ; aucun crédit n'est consommé.
 */
export async function findPhones(list: PhoneQuery[]): Promise<PhoneSearch> {
  const { session, repo } = await getRepo();
  if (sandbox(session)) throw userError("La recherche des numéros sur Google est réservée aux comptes inscrits.");
  if (!(await googleOn())) throw userError(GOOGLE_OFF);
  if (!(await allow("googleTel", session.ownerId))) throw userError("Trop de recherches de numéros à la suite. Réessayez dans quelques minutes.");
  const batch = (Array.isArray(list) ? list : []).slice(0, 25).map((b) => ({
    id: String(b?.externalId ?? "").slice(0, 120),
    name: String(b?.name ?? "").slice(0, 120),
    address: String(b?.address ?? "").slice(0, 160),
    postalCode: String(b?.postalCode ?? "").slice(0, 12),
    city: String(b?.city ?? "").slice(0, 80),
    lat: typeof b?.lat === "number" ? b.lat : null,
    lng: typeof b?.lng === "number" ? b.lng : null,
    placeId: /^google-[\w-]{5,200}$/.test(String(b?.externalId ?? "")) ? String(b.externalId).slice(7) : null,
  })).filter((b) => b.id && b.name && b.city);
  const answers = await lookupPhones(session.ownerId, batch, "telephone");
  const out: PhoneSearch = { found: {}, status: {}, checkedAt: {}, checked: batch.length, cached: 0, left: 0 };
  for (const b of batch) {
    const a = answers[b.id];
    if (!a) continue;
    out.status[b.id] = a.status;
    if (a.checkedAt && conclusive(a)) out.checkedAt[b.id] = a.checkedAt;
    if (a.cached) out.cached++;
    if (a.status === "trouve" && a.phone) out.found[b.id] = a.phone;
  }
  out.left = await googleBudget(session.ownerId, true).catch(() => 0);
  if (Object.keys(out.found).length) {
    // Les commerces déjà enregistrés dans le CRM reçoivent leur numéro, avec sa provenance et la date de vérification.
    const prospects = await repo.listProspects();
    await Promise.all(
      prospects
        .filter((p) => p.externalId && out.found[p.externalId] && !p.phone)
        .map(async (p) => {
          const patch = await googlePatch(p, { ...answers[p.externalId!], website: null });
          if (patch) await repo.updateProspect(p.id, patch).catch(() => undefined);
        }),
    );
    revalidatePath("/app", "layout");
  }
  return out;
}

/**
 * Fiche Google d'un prospect (note, avis, horaires, photos), consultée à la demande et comptée dans les plafonds du mois.
 * Seul l'identifiant du lieu est enregistré ; le reste est affiché tel que Google le renvoie, avec l'heure de consultation.
 */
export async function googleProfile(id: string): Promise<GoogleSnapshot | null> {
  const { session, repo } = await getRepo();
  if (sandbox(session)) throw userError("La fiche Google est réservée aux comptes inscrits.");
  if (!(await googleOn())) throw userError("La fiche Google n'est pas activée sur Websolt pour le moment.");
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  if (p.fictitious) return null;
  const placeId = placeIdOf(p);
  // Tarif le plus élevé de Google (note, horaires, résumé) : une consultation par clic, réservée dans les plafonds.
  const sku = placeId ? "place_details_atmosphere" : "text_search_atmosphere";
  if (!(await googleReserve(session.ownerId, sku, "fiche", 1))) throw userError("Le plafond de consultations Google de ce mois-ci est atteint. Il repart le 1er du mois.");
  let place: Awaited<ReturnType<typeof placeProfile>>;
  try {
    place = await placeProfile({ placeId, name: p.name, address: p.address, postalCode: p.postalCode, city: p.city, lat: p.lat, lng: p.lng });
  } catch (e) {
    await meter(session.ownerId, "google_places", sku, "fiche", { errors: 1 });
    if (e instanceof GoogleError && e.kind !== "panne") pauseGoogle();
    throw userError(e instanceof GoogleError && e.kind === "quota" ? "Google limite les consultations pour le moment. Réessayez dans quelques minutes." : "La fiche Google n'a pas pu être consultée. Réessayez plus tard.");
  }
  await meter(session.ownerId, "google_places", sku, "fiche", { hits: place ? 1 : 0 });
  const at = new Date().toISOString();
  // La consultation renseigne aussi la mémoire partagée des numéros : ce commerce ne sera pas recherché une seconde fois.
  await rememberPlace(p, place ? { placeId: place.id ?? null, phone: place.nationalPhoneNumber ?? null, website: place.websiteUri ?? null } : null);
  const next: Presence = { ...p.presence, phoneCheck: { at, source: "google", status: !place ? "introuvable" : place.nationalPhoneNumber ? "trouve" : "sans_numero" } };
  const changes: ProspectPatch = {};
  if (place?.id) next.googlePlaceId = place.id;
  if (place && !p.phone && place.nationalPhoneNumber) {
    changes.phone = place.nationalPhoneNumber.slice(0, 30);
    next.origins = { ...next.origins, phone: "google" };
  }
  changes.presence = cleanPresence(next);
  await repo.updateProspect(p.id, changes).catch(() => undefined);
  if (!place) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    fetchedAt: at,
    placeId: place.id,
    mapsUri: place.googleMapsUri?.startsWith("https://") ? place.googleMapsUri : null,
    rating: typeof place.rating === "number" ? place.rating : null,
    ratingCount: typeof place.userRatingCount === "number" ? place.userRatingCount : null,
    status: place.businessStatus ?? null,
    summary: place.editorialSummary?.text ?? null,
    category: place.primaryTypeDisplayName?.text ?? null,
    phone: place.nationalPhoneNumber ?? null,
    website: place.websiteUri ?? null,
    regular: place.regularOpeningHours?.periods ?? [],
    current: place.currentOpeningHours?.periods ?? [],
    specialDays: (place.currentOpeningHours?.specialDays ?? []).flatMap((d) => (d.date ? [`${d.date.year}-${pad(d.date.month)}-${pad(d.date.day)}`] : [])),
    photos: (place.photos ?? []).filter((x) => isPhotoName(x.name)).slice(0, 6).map((x) => ({ url: photoUrl(x.name), author: x.authorAttributions?.[0]?.displayName ?? null, authorUri: x.authorAttributions?.[0]?.uri?.startsWith("https://") ? x.authorAttributions[0].uri : null })),
  };
}

/**
 * Numéro d'un prospect enregistré, d'après sa fiche Google. Rien n'est demandé à Google si la fiche a déjà un numéro.
 * Renvoie la fiche mise à jour (numéro, provenance, date et issue de la vérification) et l'issue de la recherche.
 */
export async function findProspectPhone(id: string): Promise<{ phone: string | null; status: PhoneStatus; prospect: Prospect }> {
  const { session, repo } = await getRepo();
  const p = await repo.getProspect(id);
  if (!p) throw userError("Prospect introuvable.");
  if (p.phone) return { phone: p.phone, status: "trouve", prospect: p };
  if (sandbox(session)) throw userError("La recherche des numéros sur Google est réservée aux comptes inscrits.");
  if (p.fictitious) throw userError("Ce commerce est un exemple fictif : il n'a pas de fiche Google.");
  if (!(await googleOn())) throw userError(GOOGLE_OFF);
  if (!(await allow("googleTel", session.ownerId))) throw userError("Trop de recherches de numéros à la suite. Réessayez dans quelques minutes.");
  const a = (await lookupPhones(session.ownerId, [phoneQueryOf(p)], "telephone"))[p.id];
  const patch = await googlePatch(p, a);
  const prospect = patch ? await repo.updateProspect(p.id, patch) : p;
  if (patch) revalidatePath(`/app/prospects/${id}`);
  return { phone: prospect.phone ?? null, status: a?.status ?? "erreur", prospect };
}
