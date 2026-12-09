"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseEnabled } from "@/lib/config";
import { slugify } from "@/lib/geo";
import { DEMO_COOKIE, getRepo } from "@/lib/session";
import { starterContent } from "@/lib/sites/content";
import { supabaseServer } from "@/lib/supabase/server";
import type { Business, ProspectPatch, ProspectStatus, SiteContent, TemplateId } from "@/lib/types";

const TEMPLATES: TemplateId[] = ["restaurant", "coiffure", "artisan"];
const STATUSES: ProspectStatus[] = ["a_contacter", "demo_prete", "demo_envoyee", "client"];

/* ---------- Prospects ---------- */

export async function saveProspect(b: Business) {
  const { session, repo } = await getRepo();
  if (session.demo && b.source !== "demo") throw new Error("Le mode démo n'utilise que des commerces fictifs.");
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
  const prospect = await repo.getProspect(site.prospectId);
  if (prospect?.status === "a_contacter") await repo.updateProspect(prospect.id, { status: "demo_prete" });
  revalidatePath("/app", "layout");
  revalidatePath(`/s/${site.slug}`);
  return { slug: site.slug, publishedAt: now };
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
