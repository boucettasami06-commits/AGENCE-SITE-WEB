import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { supabaseEnabled } from "./config";
import { localDocs, localPublished, localRepo, localSiteForDomain } from "./store/local";
import { supabaseDocs, supabasePublished, supabaseRepo, supabaseSiteForDomain } from "./store/supabase";
import type { PublicDocs, Repo } from "./store/types";
import { supabasePublic, supabaseServer } from "./supabase/server";
import type { PublishedSite } from "./types";

export const DEMO_COOKIE = "dv_demo";

export interface Session {
  ownerId: string;
  /** Espace de démonstration (données fictives uniquement). */
  demo: boolean;
  /**
   * Compte de test de l'environnement bêta (profil Starter, Pro ou Business), null pour tout autre compte.
   * Les offres et les crédits s'y appliquent comme pour un client ; aucun paiement ni e-mail réel n'en part.
   */
  beta: BetaProfile | null;
  email: string | null;
  backend: "supabase" | "local";
}

export type BetaProfile = "starter" | "pro" | "business";
const PROFILES: BetaProfile[] = ["starter", "pro", "business"];

/** Compte où les commerces fictifs sont admis et d'où rien ne part vers l'extérieur : démonstration ou compte de test. */
export const sandbox = (s: { demo: boolean; beta?: string | null }) => s.demo || Boolean(s.beta);

export const getSession = cache(async (): Promise<Session | null> => {
  if (supabaseEnabled()) {
    const db = await supabaseServer();
    const { data } = await db.auth.getUser();
    if (!data.user) return null;
    const demo = Boolean(data.user.is_anonymous) || data.user.app_metadata?.demo === true;
    // Marque posée par la base à la création du compte de test (app_metadata : non modifiable par l'utilisateur).
    const meta = data.user.app_metadata ?? {};
    const beta = !demo && meta.beta === true && PROFILES.includes(meta.beta_profile) ? (meta.beta_profile as BetaProfile) : null;
    return { ownerId: data.user.id, demo, beta, email: demo ? null : (data.user.email ?? null), backend: "supabase" };
  }
  const id = (await cookies()).get(DEMO_COOKIE)?.value;
  if (!id || !/^[a-z0-9-]{16,64}$/i.test(id)) return null;
  return { ownerId: id, demo: true, beta: null, email: null, backend: "local" };
});

/** Session obligatoire : redirige vers la connexion sinon. */
export async function requireSession() {
  const s = await getSession();
  if (!s) redirect("/connexion");
  return s;
}

export async function getRepo(): Promise<{ session: Session; repo: Repo }> {
  const session = await requireSession();
  if (session.backend === "supabase") {
    // Compte réel : les commerces fictifs de démonstration ne figurent jamais dans les résultats.
    return { session, repo: supabaseRepo(await supabaseServer(), session.ownerId, { hideFictitious: !sandbox(session) }) };
  }
  return { session, repo: localRepo(session.ownerId) };
}

export async function getPublishedSite(slug: string): Promise<PublishedSite | null> {
  if (!/^[a-z0-9-]{3,80}$/.test(slug)) return null;
  if (supabaseEnabled()) return supabasePublished(supabasePublic(), slug);
  return localPublished(slug);
}

/** Site servi sur un nom de domaine (sans « www »). */
export async function getSiteForDomain(domain: string) {
  if (!/^[a-z0-9.-]{3,100}$/.test(domain)) return null;
  return supabaseEnabled() ? supabaseSiteForDomain(supabasePublic(), domain) : localSiteForDomain(domain);
}

/** Accès public aux devis et factures partagés par lien. */
export function publicDocs(): PublicDocs {
  return supabaseEnabled() ? supabaseDocs(supabasePublic()) : localDocs;
}
