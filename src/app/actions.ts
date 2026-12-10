"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseEnabled } from "@/lib/config";
import { cleanName, openDemoSession } from "@/lib/demo-session";
import { slugify } from "@/lib/geo";
import { DEMO_COOKIE, getRepo } from "@/lib/session";
import { starterContent } from "@/lib/sites/content";
import { supabaseServer } from "@/lib/supabase/server";
import type { Business, ProspectPatch, ProspectStatus, SiteContent, TemplateId } from "@/lib/types";

import { attachDomain, buyDomain, cleanDomain, domainReady, domainsEnabled, mayBuy, quoteDomain } from "@/lib/domains";
const TEMPLATES: TemplateId[] = ["restaurant", "coiffure", "artisan"];
const STATUSES: ProspectStatus[] = ["a_contacter", "r1", "r2", "r3", "client"];

/* ---------- Prospects ---------- */

export async function saveProspect(b: Business) {
  const { session, repo } = await getRepo();
  if (session.demo && b.source === "google") throw new Error("Cette source n'est pas disponible dans un espace de démonstration.");
  const p = await repo.createProspect({
    externalId: b.externalId,
    source: b.source,
    fictitious: b.fictitious,
    name: b.name.slice(0, 120),
    activity: b.activity.slice(0, 80),
    trade: b.trade,
    address: b.address.slice(0, 160),
    postalCode: b.postalCode.slice(0, 10),
    city: b.city.slice(0, 80),
    phone: b.phone?.slice(0, 30) ?? null,
    website: b.website?.slice(0, 200) ?? null,
    lat: b.lat,
    lng: b.lng,
  });
  revalidatePath("/app", "layout");
  return { id: p.id };
}

export async function updateProspect(id: string, patch: ProspectPatch) {
  const { repo } = await getRepo();
  const clean: ProspectPatch = {};
  if (patch.status && STATUSES.includes(patch.status)) clean.status = patch.status;
  if (typeof patch.notes === "string") clean.notes = patch.notes.slice(0, 5000);
  if (patch.followUpDate !== undefined)
    clean.followUpDate = patch.followUpDate && /^\d{4}-\d{2}-\d{2}$/.test(patch.followUpDate) ? patch.followUpDate : null;
  if (patch.message !== undefined) clean.message = patch.message?.slice(0, 5000) ?? null;
  if (patch.assignedTo !== undefined) {
    const team = await repo.getTeam();
    if (!team) throw new Error("Aucune équipe.");
    if (patch.assignedTo !== null && !team.members.some((m) => m.userId === patch.assignedTo)) throw new Error("Membre inconnu.");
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

export async function createSite(prospectId: string, template: TemplateId) {
  if (!TEMPLATES.includes(template)) throw new Error("Modèle inconnu");
  const { repo } = await getRepo();
  const prospect = await repo.getProspect(prospectId);
  if (!prospect) throw new Error("Prospect introuvable");
  let site = await repo.getSiteForProspect(prospectId);
  if (!site) {
    const slug = `${slugify(`${prospect.name} ${prospect.city}`)}-${randomBytes(3).toString("hex")}`;
    site = await repo.createSite({ prospectId, template, slug, content: starterContent(template, prospect) });
  }
  revalidatePath("/app", "layout");
  redirect(`/app/sites/${site.id}`);
}

export async function changeTemplate(siteId: string, template: TemplateId) {
  if (!TEMPLATES.includes(template)) throw new Error("Modèle inconnu");
  const { repo } = await getRepo();
  await repo.updateSite(siteId, { template });
  revalidatePath(`/app/sites/${siteId}`);
}

function sanitizeContent(c: SiteContent): SiteContent {
  const s = (v: unknown, max = 400) => (typeof v === "string" ? v.slice(0, max) : "");
  const url = (v: unknown) => {
    const x = s(v, 600);
    return x.startsWith("/photos/") || /^https:\/\/[^\s"'<>]+$/.test(x) ? x : "";
  };
  return {
    businessName: s(c.businessName, 120),
    activity: s(c.activity, 80),
    title: s(c.title, 160),
    intro: s(c.intro, 2000),
    services: (c.services ?? []).slice(0, 20).map((x) => ({ id: s(x.id, 40), name: s(x.name, 120), description: s(x.description, 300), price: s(x.price, 40) })),
    hours: (c.hours ?? []).slice(0, 7).map((h) => ({
      day: s(h.day, 12),
      closed: Boolean(h.closed),
      slots: (h.slots ?? []).slice(0, 3).map((x) => ({ from: s(x.from, 5), to: s(x.to, 5) })),
    })),
    hoursConfirmed: Boolean(c.hoursConfirmed),
    photos: { hero: url(c.photos?.hero), gallery: (c.photos?.gallery ?? []).slice(0, 6).map(url) },
    contact: {
      phone: s(c.contact?.phone, 30),
      email: s(c.contact?.email, 120),
      address: s(c.contact?.address, 160),
      postalCode: s(c.contact?.postalCode, 10),
      city: s(c.contact?.city, 80),
    },
    accent: ["cuivre", "encre", "sauge", "bordeaux"].includes(c.accent) ? c.accent : "cuivre",
    ctaLabel: s(c.ctaLabel, 60),
    fictitious: Boolean(c.fictitious),
    touched: (c.touched ?? []).filter((x) => typeof x === "string").slice(0, 20),
  };
}

export async function saveSiteContent(siteId: string, content: SiteContent) {
  const { repo } = await getRepo();
  const site = await repo.updateSite(siteId, { content: sanitizeContent(content) });
  return { updatedAt: site.updatedAt };
}

export async function publishSite(siteId: string, content: SiteContent) {
  const { repo } = await getRepo();
  const clean = sanitizeContent(content);
  const now = new Date().toISOString();
  const site = await repo.updateSite(siteId, { content: clean, published: clean, publishedAt: now });
  revalidatePath("/app", "layout");
  revalidatePath(`/s/${site.slug}`);
  return { slug: site.slug, publishedAt: now };
}

/* ---------- Équipe ---------- */

function teamError(msg: string) {
  if (/already_member/.test(msg)) return "Vous faites déjà partie d'une équipe.";
  if (/invalid_invite/.test(msg)) return "Ce lien d'invitation n'est plus valable.";
  if (/team_full/.test(msg)) return "Cette équipe est complète (25 membres).";
  return "L'opération n'a pas abouti. Réessayez dans un instant.";
}

export async function createTeam(_: AuthState, form: FormData): Promise<AuthState> {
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
  await getRepo();
  if (!/^[0-9a-f-]{36}$/i.test(userId)) throw new Error("Membre inconnu.");
  const db = await supabaseServer();
  const { error } = await db.rpc("remove_team_member", { p_user: userId });
  if (error) throw new Error(teamError(error.message));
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
    const { data, error } = await db.auth.signUp({ email, password });
    if (error) return { error: traduire(error.message) };
    if (!data.session) return { info: "Compte créé. Confirmez votre adresse via l'e-mail reçu, puis connectez-vous." };
  } else {
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) return { error: traduire(error.message) };
  }
  redirect("/app/explorer");
}

function traduire(msg: string) {
  if (/invalid login/i.test(msg)) return "E-mail ou mot de passe incorrect.";
  if (/already registered/i.test(msg)) return "Un compte existe déjà avec cet e-mail.";
  if (/email not confirmed/i.test(msg)) return "Adresse e-mail non confirmée : vérifiez votre boîte de réception.";
  return msg;
}

export async function signOut() {
  if (supabaseEnabled()) {
    const db = await supabaseServer();
    await db.auth.signOut();
  }
  (await cookies()).delete(DEMO_COOKIE);
  redirect("/");
}

/* ---------- Clients : mise en ligne ---------- */

export interface ActivationResult {
  ok: boolean;
  /** Message à afficher (erreur ou étape suivante). */
  message?: string;
  /** Devis à confirmer avant un achat de nom de domaine. */
  quote?: { domain: string; price: number; renewal: number | null };
}

async function clientAndSite(id: string) {
  const { session, repo } = await getRepo();
  const prospect = await repo.getProspect(id);
  if (!prospect || prospect.status !== "client") throw new Error("Client introuvable.");
  const site = await repo.getSiteForProspect(id);
  return { session, repo, prospect, site };
}

/**
 * Met le site d'un client en ligne : hébergement et référencement ouverts tout de suite,
 * puis nom de domaine (acheté s'il est libre, sinon rattaché en attendant le réglage DNS).
 * `confirmPrice` : prix affiché à l'utilisateur, obligatoire pour déclencher un achat.
 */
export async function activateClient(id: string, domainInput: string, confirmPrice?: number): Promise<ActivationResult> {
  const { session, repo, prospect, site } = await clientAndSite(id);
  if (!site?.published) return { ok: false, message: "Publiez d'abord le site de ce client depuis l'éditeur." };
  const domain = cleanDomain(domainInput);
  if (!domain) return { ok: false, message: "Indiquez un nom de domaine valide, par exemple salon-alma.fr." };
  const done = async (domainStatus: "en_attente" | "connecte", message?: string): Promise<ActivationResult> => {
    try {
      await repo.updateProspect(id, { domain, domainStatus, activatedAt: prospect.activatedAt ?? new Date().toISOString() });
    } catch (e) {
      if (/prospects_domain_idx|duplicate/i.test((e as Error).message)) return { ok: false, message: "Ce nom de domaine est déjà attribué à un autre client." };
      throw e;
    }
    revalidatePath("/app", "layout");
    revalidatePath(`/s/${site.slug}`);
    return { ok: true, message };
  };

  if (!domainsEnabled()) {
    return done("en_attente", "Le site est en ligne et ouvert aux moteurs de recherche. La connexion automatique des noms de domaine n'est pas encore configurée sur cette installation.");
  }
  try {
    const quote = await quoteDomain(domain);
    if (quote.available && quote.price != null) {
      if (!mayBuy(session.email)) {
        return { ok: false, message: "Ce nom de domaine est libre, mais son achat est réservé aux comptes autorisés par l'administrateur." };
      }
      if (confirmPrice == null || Math.abs(confirmPrice - quote.price) > 0.001) {
        return { ok: false, quote: { domain, price: quote.price, renewal: quote.renewal } };
      }
      await buyDomain(domain, quote.price);
      await attachDomain(domain);
      return done("connecte");
    }
    // Domaine déjà enregistré (souvent par le commerçant) : rattachement, puis réglage DNS chez son registraire.
    await attachDomain(domain);
    return (await domainReady(domain))
      ? done("connecte")
      : done("en_attente", "Ce nom de domaine existe déjà. Il est rattaché au site : il reste à régler ses DNS (voir ci-dessous), puis à vérifier la connexion.");
  } catch (e) {
    return { ok: false, message: (e as Error).message || "Le nom de domaine n'a pas pu être configuré." };
  }
}

/** Revérifie les DNS d'un nom de domaine en attente. */
export async function checkClientDomain(id: string): Promise<ActivationResult> {
  const { repo, prospect, site } = await clientAndSite(id);
  if (!prospect.domain || !domainsEnabled()) return { ok: false, message: "Aucun nom de domaine à vérifier." };
  if (!(await domainReady(prospect.domain))) return { ok: false, message: "Les DNS ne pointent pas encore vers le site. Leur prise en compte peut demander quelques heures." };
  await repo.updateProspect(id, { domainStatus: "connecte" });
  revalidatePath("/app", "layout");
  if (site) revalidatePath(`/s/${site.slug}`);
  return { ok: true };
}

/** Repasse le site en démonstration (bandeau, non indexé). Le nom de domaine reste enregistré. */
export async function deactivateClient(id: string) {
  const { repo, site } = await clientAndSite(id);
  await repo.updateProspect(id, { activatedAt: null });
  revalidatePath("/app", "layout");
  if (site) revalidatePath(`/s/${site.slug}`);
}
