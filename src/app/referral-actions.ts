"use server";

import { revalidatePath } from "next/cache";
import { billingAdmin } from "@/lib/billing/admin";
import { betaAccess } from "@/lib/beta/server";
import { userError } from "@/lib/errors";
import { postDiscounts } from "@/lib/referral/discounts";
import { notifications } from "@/lib/referral/server";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const uuid = (v: unknown) => {
  const s = String(v ?? "");
  if (!UUID.test(s)) throw userError("Élément inconnu.");
  return s;
};

async function account() {
  const session = await getSession();
  if (!session || session.demo || session.backend !== "supabase") throw userError("Crée ton compte pour utiliser le parrainage.");
  return supabaseServer();
}

/** Parrain en Starter : choix entre la réduction sur le premier mois Pro et celle sur la prochaine facture Starter. */
export async function chooseReward(reward: string, option: "starter" | "pro") {
  const db = await account();
  const { error } = await db.rpc("referral_choose", { p_reward: uuid(reward), p_option: option === "pro" ? "pro" : "starter" });
  if (error) {
    throw userError(
      /not_starter/.test(error.message) ? "Ce choix est réservé à l'offre Starter : avec ton offre actuelle, la récompense est créditée en jetons et crédits CRM."
        : /expired/.test(error.message) ? "Cette récompense a expiré."
        : "Ce choix n'est plus modifiable : la réduction est déjà en cours d'application.",
    );
  }
  // Paiement en ligne ouvert : la réduction est tout de suite enregistrée chez le prestataire de paiement.
  await postDiscounts().catch((e) => console.error("[parrainage] réduction", (e as Error).message));
  revalidatePath("/app/parrainage");
}

/** Cloche : tout marquer comme lu. */
export async function readNotifications() {
  const db = await account();
  await db.rpc("notifications_read", { p_ids: null });
  revalidatePath("/app", "layout");
}

async function admin() {
  const a = await billingAdmin();
  if (!a) throw userError("Accès réservé aux administrateurs Websolt.");
  return a;
}

/** Annulation d'un parrainage entier, ou d'une seule récompense, avec un motif obligatoire (tracé dans le journal). */
export async function adminCancelReferral(input: { referral?: string; reward?: string; reason: string }) {
  const { db } = await admin();
  const reason = String(input.reason ?? "").trim().slice(0, 300);
  if (reason.length < 3) throw userError("Indiquez le motif de l'annulation.");
  const { error } = await db.rpc("referral_admin_cancel", { p_referral: input.reward ? null : uuid(input.referral), p_reward: input.reward ? uuid(input.reward) : null, p_reason: reason });
  if (error) throw userError("Annulation impossible.");
  revalidatePath("/app/admin");
}

const int = (v: unknown, min: number, max: number, what: string) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < min || n > max) throw userError(`${what} : valeur hors limites (${min} à ${max}).`);
  return n;
};

/** Réglages du programme : ouverture, montants, délais, plafond. La base revérifie le rôle et note l'avant / après. */
export async function adminReferralSettings(form: FormData) {
  const { db } = await admin();
  const grid = (prefix: string, plans: string[]) =>
    Object.fromEntries(plans.map((p) => [p, { generation: int(form.get(`${prefix}_${p}_jetons`), 0, 10000, "Jetons"), prospect: int(form.get(`${prefix}_${p}_credits`), 0, 100000, "Crédits CRM") }]));
  const p = {
    enabled: form.get("enabled") === "on",
    starter_discount_cents: int(Number(form.get("starter_discount")) * 100, 0, 10000, "Réduction Starter"),
    pro_discount_cents: int(Number(form.get("pro_discount")) * 100, 0, 10000, "Réduction Pro"),
    gifts: grid("cadeau", ["starter", "pro", "business"]),
    rewards: grid("recompense", ["pro", "business"]),
    validation_days: int(form.get("validation_days"), 0, 90, "Délai de validation"),
    bonus_validity_months: int(form.get("bonus_validity_months"), 1, 24, "Validité des bonus"),
    discount_validity_months: int(form.get("discount_validity_months"), 1, 36, "Validité des réductions"),
    monthly_cap: int(form.get("monthly_cap"), 0, 1000, "Plafond mensuel"),
  };
  const { error } = await db.rpc("referral_admin_settings", { p });
  if (error) throw userError("Réglages refusés : vérifiez les valeurs.");
  revalidatePath("/app/admin");
  revalidatePath("/app/parrainage");
}

/** Environnement bêta : parrainage de test entre deux comptes de test (aucun vrai compte, aucun vrai paiement). */
export async function betaReferral(referrer: string, referred: string) {
  const access = await betaAccess();
  if (!access) throw userError("Réservé à l'administrateur.");
  const { error } = await access.db.rpc("beta_referral", { p_referrer: uuid(referrer), p_referred: uuid(referred) });
  if (error) throw userError(/beta_disabled/.test(error.message) ? "Le mode bêta est désactivé." : "Parrainage de test refusé : choisissez deux comptes de test différents.");
  revalidatePath("/app", "layout");
}

/** Environnement bêta : passage des validations pour un compte de test (ce que fait la tâche quotidienne). */
export async function betaReferralSweep(owner: string) {
  const access = await betaAccess();
  if (!access) throw userError("Réservé à l'administrateur.");
  const { error } = await access.db.rpc("beta_referral_sweep", { p_owner: uuid(owner) });
  if (error) throw userError("Passage impossible.");
  revalidatePath("/app", "layout");
}

/** Cloche : relit les notifications arrivées depuis l'affichage de la page (rappels du calendrier, parrainage). */
export async function pollNotifications() {
  return notifications();
}
