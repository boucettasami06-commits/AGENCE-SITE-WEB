import "server-only";
import { cookies, headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { config, supabaseEnabled } from "../config";
import { clientIp, ipMark } from "../rate-limit";
import { getSession } from "../session";
import { supabasePublic, supabaseServer } from "../supabase/server";
import { REFERRAL_COOKIE, validCode, type Grid, type ReferralOverview, type ReferralSettings } from "./view";

/**
 * Parrainage côté serveur. Toutes les règles vivent dans la base (migration 0036) : ce module ne fait que
 * l'interroger avec la session de la personne. Rien n'est accordé depuis le navigateur.
 */

/** Ce que voit un visiteur qui ouvre un lien de parrainage : le lien existe-t-il, et le cadeau par offre. */
export async function referralPublic(code: string): Promise<{ valid: boolean; enabled: boolean; gifts: Grid; bonus_validity_months: number } | null> {
  if (!supabaseEnabled()) return null;
  const { data, error } = await supabasePublic().rpc("referral_public", { p_code: code });
  return error || !data ? null : (data as never);
}

/** Compte l'ouverture d'un lien (prévient le parrain une fois par jour). */
export async function referralClick(code: string) {
  if (!supabaseEnabled() || !config.demoAccountSecret) return;
  await supabasePublic().rpc("referral_click", { p_secret: config.demoAccountSecret, p_code: code });
}

/**
 * Rattache le compte qui vient d'être créé au parrain dont le lien a été suivi (témoin posé par /p/<code>).
 * La base refuse d'elle-même un compte ancien, déjà abonné, déjà parrainé, ou le propre lien de la personne.
 * Sans effet et sans erreur si aucun lien n'a été suivi.
 */
export async function claimReferral(db: SupabaseClient) {
  try {
    const store = await cookies();
    const code = store.get(REFERRAL_COOKIE)?.value;
    if (!validCode(code)) return;
    const { error } = await db.rpc("referral_claim", { p_code: code, p_ip: ipMark(clientIp(await headers())) });
    if (error) console.warn("[parrainage] rattachement", error.message);
    else store.delete(REFERRAL_COOKIE);
  } catch (e) {
    console.warn("[parrainage] rattachement", (e as Error).message);
  }
}

/** La page « Parrainage » d'un compte réel ; null pour une démo ou sans base. */
export async function referralOverview(): Promise<ReferralOverview | null> {
  if (!supabaseEnabled()) return null;
  const session = await getSession();
  if (!session || session.demo) return null;
  const db = await supabaseServer();
  const { data, error } = await db.rpc("referral_overview", { p_ip: ipMark(clientIp(await headers())) });
  if (error) {
    console.error("[parrainage] vue", error.message);
    return null;
  }
  const o = data as ReferralOverview;
  return o?.eligible ? o : null;
}

export interface Notice { id: number; kind: string; title: string; body: string | null; href: string | null; at: string; read: boolean }

/** Centre de notifications du compte (cloche en haut de l'application). */
export async function notifications(limit = 20): Promise<{ unread: number; items: Notice[] }> {
  const none = { unread: 0, items: [] };
  if (!supabaseEnabled()) return none;
  const session = await getSession();
  if (!session || session.demo) return none;
  const db = await supabaseServer();
  const { data, error } = await db.rpc("notifications_list", { p_limit: limit });
  return error || !data ? none : (data as never);
}

export interface AdminReferral {
  id: string;
  test: boolean;
  referrer: string | null;
  label: string;
  code: string;
  signed_up_at: string;
  plan: string | null;
  path: string | null;
  status: string;
  flags: string[];
  note: string | null;
  cancel_reason: string | null;
  validate_after: string | null;
  rewards: { id: string; role: "parrain" | "invite"; kind: "jetons" | "credits_crm" | "reduction"; option: "starter" | "pro" | null; amount: number; status: string; posted: boolean; cancel_reason: string | null }[];
}

export interface ReferralAdmin {
  settings: ReferralSettings & { enabled: boolean; updated_at: string };
  totals: { referrals: number; validated: number; canceled: number; flagged: number; discount_applied_cents: number; discount_pending_cents: number; tokens: number; credits: number };
  referrals: AdminReferral[];
  audit: { at: string; action: string; target: string | null; detail: Record<string, unknown>; by: string | null }[];
}

/** Vue d'administration : la base vérifie elle-même que l'appelant est administrateur. */
export async function referralAdmin(db: SupabaseClient): Promise<ReferralAdmin | null> {
  const { data, error } = await db.rpc("referral_admin_overview");
  if (error) {
    console.error("[parrainage] administration", error.message);
    return null;
  }
  return data as ReferralAdmin;
}
