import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseEnabled } from "../config";
import { getSession, type BetaProfile, type Session } from "../session";
import { supabaseServer } from "../supabase/server";

/**
 * Environnement bêta : accès réservé à l'administrateur (billing_admins) et aux comptes de test qu'il a ouverts.
 * La base vérifie elle-même chaque commande (appelant autorisé, cible parmi les comptes de test) : ce module interroge.
 */
export interface BetaAccount {
  owner: string;
  profile: BetaProfile;
  subscription: { plan: string; status: string; provider: string; period_start: string | null; period_end: string | null; cancel: boolean; model_choice: string | null } | null;
  balance: { prospect: number; generation: number };
  used: { prospect: number; generation: number };
  lots: { wallet: "prospect" | "generation"; origin: string; quantity: number; remaining: number; granted_at: string; expires_at: string | null; live: boolean }[];
  purchases: { ref: string; pack: string; amount: number; status: string; at: string }[];
  prospects: number;
  sites: number;
}

export interface BetaEvent {
  id: number;
  at: string;
  kind: string;
  detail: Record<string, unknown>;
  profile: BetaProfile | null;
  by: string;
}

export interface BetaOverview {
  actor: "admin" | "beta";
  enabled: boolean;
  accounts: BetaAccount[];
  events: BetaEvent[];
  checks: Record<string, { status: "a_verifier" | "reussi" | "echoue"; comment: string | null; at: string }>;
}

export async function betaAccess(): Promise<{ db: SupabaseClient; session: Session; actor: "admin" | "beta" } | null> {
  if (!supabaseEnabled()) return null;
  const session = await getSession();
  if (!session || session.demo) return null;
  const db = await supabaseServer();
  if (session.beta) return { db, session, actor: "beta" };
  const { data } = await db.from("billing_admins").select("user_id").eq("user_id", session.ownerId).maybeSingle();
  return data ? { db, session, actor: "admin" } : null;
}

export async function betaOverview(db: SupabaseClient): Promise<BetaOverview | null> {
  const { data, error } = await db.rpc("beta_overview");
  if (error || !data) return null;
  return data as BetaOverview;
}

/* ---------- Ouverture d'un compte de test : la session de l'administrateur est mise de côté, puis rétablie ---------- */

/** Préfixe des cookies où la session de l'administrateur attend pendant qu'il utilise un compte de test. */
export const ADMIN_STASH = "ws-admin-";
/** Cookies de session Supabase (le jeton peut être réparti sur plusieurs cookies numérotés). */
export const isAuthCookie = (name: string) => /^sb-[a-z0-9]+-auth-token(\.\d+)?$/.test(name);

/** L'administrateur a une session en attente : le retour à son compte est possible. */
export async function adminWaiting() {
  return (await cookies()).getAll().some((c) => c.name.startsWith(ADMIN_STASH));
}
