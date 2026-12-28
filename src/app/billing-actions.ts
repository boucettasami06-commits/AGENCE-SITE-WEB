"use server";

import { revalidatePath } from "next/cache";
import { billingAdmin } from "@/lib/billing/admin";
import type { PlanFeatures } from "@/lib/billing/plans";
import { userError } from "@/lib/errors";

const int = (v: unknown, min: number, max: number) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < min || n > max) throw userError(`Valeur hors limites (${min} à ${max}).`);
  return n;
};

async function admin() {
  const a = await billingAdmin();
  if (!a) throw userError("Accès réservé aux administrateurs Websolt.");
  return a;
}

const STYLES = ["studio", "immersif", "signature"];

/** Offre modifiée par un administrateur (prix en centimes TTC, quotas, report, droits). La base revérifie le rôle. */
export async function adminSavePlan(id: string, input: { priceCents: number; prospectQuota: number; generationQuota: number; rolloverMonths: number; rolloverCapFactor: number; features: PlanFeatures; whopPlanId: string | null }) {
  const { db } = await admin();
  const f = input.features;
  const features: PlanFeatures = {
    crm: (["basique", "complet", "avance"] as const).includes(f.crm) ? f.crm : "basique",
    businessPlan: Boolean(f.businessPlan),
    automations: (["aucune", "limitees", "avancees"] as const).includes(f.automations) ? f.automations : "aucune",
    quotes: Boolean(f.quotes),
    team: Boolean(f.team),
    users: int(f.users, 1, 25),
    scripts: Boolean(f.scripts),
    fromProspect: Boolean(f.fromProspect),
    styles: f.styles === null ? null : (f.styles ?? []).filter((x) => STYLES.includes(x)),
    styleChoice: int(f.styleChoice, 0, 3),
    sectors: f.sectors === null ? null : (f.sectors ?? []).map((x) => String(x).slice(0, 40)).slice(0, 30),
  };
  const { error } = await db
    .from("billing_plans")
    .update({
      price_cents: int(input.priceCents, 0, 1_000_000),
      prospect_quota: int(input.prospectQuota, 0, 1_000_000),
      generation_quota: int(input.generationQuota, 0, 100_000),
      rollover_months: int(input.rolloverMonths, 0, 24),
      rollover_cap_factor: Math.max(0, Math.min(10, Number(input.rolloverCapFactor) || 0)),
      features,
      whop_plan_id: input.whopPlanId?.trim().slice(0, 100) || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw userError("Enregistrement refusé par la base.");
  revalidatePath("/app/admin");
  revalidatePath("/offres");
}

export async function adminSavePack(id: string, input: { name: string; quantity: number; priceCents: number; validityMonths: number; active: boolean; whopPlanId: string | null }) {
  const { db } = await admin();
  const { error } = await db
    .from("billing_packs")
    .update({
      name: String(input.name ?? "").trim().slice(0, 80) || id,
      quantity: int(input.quantity, 1, 1_000_000),
      price_cents: int(input.priceCents, 1, 1_000_000),
      validity_months: int(input.validityMonths, 1, 36),
      active: Boolean(input.active),
      whop_plan_id: input.whopPlanId?.trim().slice(0, 100) || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw userError("Enregistrement refusé par la base.");
  revalidatePath("/app/admin");
}

/** Ajustement exceptionnel d'un solde : note obligatoire, auteur tracé dans l'historique. */
export async function adminAdjust(input: { ownerId: string; wallet: "prospect" | "generation"; delta: number; note: string }) {
  const { db } = await admin();
  if (!/^[0-9a-f-]{36}$/i.test(input.ownerId)) throw userError("Identifiant de compte invalide.");
  const { data, error } = await db.rpc("billing_admin_adjust", { p_owner: input.ownerId, p_wallet: input.wallet, p_delta: int(input.delta, -100000, 100000), p_note: String(input.note ?? "").slice(0, 300) });
  if (error) throw userError(/note_required/.test(error.message) ? "Indiquez le motif de l'ajustement." : /insufficient/.test(error.message) ? "Solde insuffisant pour ce retrait." : "Ajustement refusé.");
  revalidatePath("/app/admin");
  return data as { balance: number };
}

/** Panne réglée : la ligne quitte le journal (elle y reviendra si l'erreur se reproduit). */
export async function adminClearError(id: number) {
  const { db } = await admin();
  const { error } = await db.from("app_errors").delete().eq("id", int(id, 1, 2_000_000_000));
  if (error) throw userError("La panne n'a pas pu être retirée du journal.");
  revalidatePath("/app/admin");
  return { ok: true as const };
}
