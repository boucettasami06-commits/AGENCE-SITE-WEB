"use server";

import { revalidatePath } from "next/cache";
import { billingAdmin } from "@/lib/billing/admin";
import { config } from "@/lib/config";
import { forgetCostSettings } from "@/lib/costs/meter";
import { syncCosts, type SyncReport } from "@/lib/costs/sync";
import { userError } from "@/lib/errors";
import { allow } from "@/lib/rate-limit";

/**
 * Actions du module « Coûts et rentabilité ». Réservées aux administrateurs : le rôle est vérifié ici, puis une
 * seconde fois par la base (politiques « cost_*_admin »). Aucune clé de fournisseur ne transite par ces actions.
 */

const PAGE = "/app/admin/couts";

async function admin() {
  const a = await billingAdmin();
  if (!a) throw userError("Accès réservé aux administrateurs Websolt.");
  return a;
}

const int = (v: unknown, min: number, max: number, what: string) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < min || n > max) throw userError(`${what} : valeur attendue entre ${min} et ${max}.`);
  return n;
};
/** Montant saisi (« 12,50 » ou « 12.50 ») ; vide : null. */
const amount = (v: unknown, what: string, max = 10_000_000): number | null => {
  const text = String(v ?? "").trim().replace(/\s/g, "").replace(",", ".");
  if (!text) return null;
  const n = Number(text);
  if (!Number.isFinite(n) || n < 0 || n > max) throw userError(`${what} : montant invalide.`);
  return Math.round(n * 10000) / 10000;
};
const day = (v: unknown, what: string, required = false): string | null => {
  const text = String(v ?? "").trim();
  if (!text) {
    if (required) throw userError(`${what} : date attendue.`);
    return null;
  }
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(text) || Number.isNaN(new Date(`${text}T00:00:00Z`).getTime())) throw userError(`${what} : date invalide.`);
  return text;
};
const text = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) || null;
const currency = (v: unknown) => (v === "USD" ? "USD" : "EUR");

async function saveSetting(key: string, value: Record<string, unknown>) {
  const { db, ownerId } = await admin();
  const { error } = await db.from("cost_settings").upsert({ key, value, updated_at: new Date().toISOString(), updated_by: ownerId });
  if (error) throw userError("Enregistrement refusé par la base.");
  forgetCostSettings();
  revalidatePath(PAGE);
}

/** Google Places : activation (validation administrative), plafonds du mois, durée de la mémoire, photos. */
export async function costSaveGoogle(input: { enabled: boolean; photos: boolean; globalMonthlyCap: number; userMonthlyCap: number; cacheDays: number }) {
  await saveSetting("google", {
    enabled: input.enabled === true,
    photos: input.enabled === true && input.photos === true,
    globalMonthlyCap: int(input.globalMonthlyCap, 0, 1_000_000, "Plafond global"),
    userMonthlyCap: int(input.userMonthlyCap, 0, 100_000, "Plafond par compte"),
    cacheDays: int(input.cacheDays, 0, 365, "Durée de la mémoire"),
  });
  return { ok: true as const, keyMissing: input.enabled === true && !config.googlePlacesKey };
}

export async function costSaveAlerts(input: { budgetPct: number; dueDays: number; monthlyBudget: string }) {
  await saveSetting("alerts", { budgetPct: int(input.budgetPct, 10, 100, "Seuil d'alerte"), dueDays: int(input.dueDays, 0, 60, "Délai avant échéance"), monthlyBudget: amount(input.monthlyBudget, "Budget mensuel") || null });
  return { ok: true as const };
}

/** Taux dollar → euro saisi à la main ; vide : retour au taux de la BCE, relevé au prochain passage. */
export async function costSaveFx(input: { usdEur: string }) {
  const rate = amount(input.usdEur, "Taux", 3);
  if (rate !== null && rate <= 0.3) throw userError("Taux invalide : attendu entre 0,3 et 3 euros pour un dollar.");
  await saveSetting("fx", rate === null ? { usdEur: null, at: null, source: null } : { usdEur: rate, at: new Date().toISOString().slice(0, 10), source: "manuel" });
  return { ok: true as const };
}

/** Part des frais d'équipe Vercel (abonnement partagé avec d'autres projets) attribuée à Websolt. */
export async function costSaveVercel(input: { teamShare: number }) {
  await saveSetting("vercel", { teamShare: int(input.teamShare, 0, 100, "Part des frais d'équipe") });
  return { ok: true as const };
}

/** Plafond mensuel, solde saisi et seuil d'alerte d'un fournisseur. Le solde est daté du moment de la saisie. */
export async function costSaveProvider(id: string, input: { monthlyCap: string; balance: string; lowBalance: string; note: string; active: boolean }) {
  const { db } = await admin();
  if (!/^[a-z0-9_]{2,40}$/.test(id)) throw userError("Fournisseur inconnu.");
  const { data: before } = await db.from("cost_providers").select("balance").eq("id", id).maybeSingle();
  if (!before) throw userError("Fournisseur inconnu.");
  const balance = amount(input.balance, "Solde");
  const patch: Record<string, unknown> = { monthly_cap: amount(input.monthlyCap, "Plafond mensuel"), balance, low_balance: amount(input.lowBalance, "Seuil d'alerte"), note: text(input.note, 400), active: input.active !== false };
  if (balance === null) patch.balance_at = null;
  else if (Number(before.balance) !== balance || before.balance === null) patch.balance_at = new Date().toISOString();
  const { error } = await db.from("cost_providers").update(patch).eq("id", id);
  if (error) throw userError("Enregistrement refusé par la base.");
  revalidatePath(PAGE);
  return { ok: true as const };
}

/** Autre service payant, suivi par saisie manuelle de ses factures. */
export async function costAddProvider(input: { name: string; currency: string }) {
  const { db } = await admin();
  const name = text(input.name, 60);
  if (!name || name.length < 2) throw userError("Indiquez le nom du service.");
  const id = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
  if (id.length < 2) throw userError("Nom de service invalide.");
  const { error } = await db.from("cost_providers").insert({ id, name, mode: "manuel", currency: currency(input.currency), sort: 80 });
  if (error) throw userError(/duplicate|unique/i.test(error.message) ? "Ce service existe déjà." : "Enregistrement refusé par la base.");
  revalidatePath(PAGE);
  return { ok: true as const };
}

/** Tarif de référence d'une unité (appel Google, million de tokens) : sert aux estimations, jamais aux montants réels. */
export async function costSaveRate(provider: string, sku: string, input: { price: string; freeMonthly: number; verified: boolean }) {
  const { db } = await admin();
  const price = amount(input.price, "Prix", 100_000);
  const { data, error } = await db
    .from("cost_rates")
    .update({ price_micros: price === null ? null : Math.round(price * 1e6), free_monthly: int(input.freeMonthly, 0, 10_000_000, "Quota gratuit"), verified: input.verified === true && price !== null, updated_at: new Date().toISOString() })
    .eq("provider", String(provider).slice(0, 40))
    .eq("sku", String(sku).slice(0, 80))
    .select("sku");
  if (error || !data?.length) throw userError("Tarif introuvable ou enregistrement refusé.");
  revalidatePath(PAGE);
  return { ok: true as const };
}

/** Facture saisie d'après le document du fournisseur. Rien n'est déduit : chaque champ vient de l'administrateur. */
export async function costAddInvoice(input: { providerId: string; label: string; periodStart: string; periodEnd: string; amount: string; currency: string; status: string; dueDate: string; paidAt: string; reference: string }) {
  const { db, ownerId } = await admin();
  const total = amount(input.amount, "Montant");
  if (total === null) throw userError("Indiquez le montant de la facture.");
  const start = day(input.periodStart, "Début de période", true)!;
  const end = day(input.periodEnd, "Fin de période") ?? start;
  if (end < start) throw userError("La fin de période précède son début.");
  const status = input.status === "a_payer" ? "a_payer" : "payee";
  const { error } = await db.from("cost_entries").insert({
    provider_id: String(input.providerId).slice(0, 40),
    kind: "facture",
    label: text(input.label, 120),
    period_start: start,
    period_end: end,
    amount: total,
    currency: currency(input.currency),
    source: "manuel",
    status,
    due_date: day(input.dueDate, "Échéance"),
    paid_at: status === "payee" ? (day(input.paidAt, "Date de paiement") ?? null) : null,
    reference: text(input.reference, 80),
    created_by: ownerId,
  });
  if (error) throw userError(/foreign key/i.test(error.message) ? "Fournisseur inconnu." : "Enregistrement refusé par la base.");
  revalidatePath(PAGE);
  return { ok: true as const };
}

export async function costSetInvoicePaid(id: string, paid: boolean) {
  const { db } = await admin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw userError("Facture inconnue.");
  const { error } = await db.from("cost_entries").update({ status: paid ? "payee" : "a_payer", paid_at: paid ? new Date().toISOString().slice(0, 10) : null }).eq("id", id).eq("kind", "facture");
  if (error) throw userError("Enregistrement refusé par la base.");
  revalidatePath(PAGE);
  return { ok: true as const };
}

/** Suppression d'une facture saisie à la main (les relevés d'API ne se suppriment pas d'ici). */
export async function costDeleteInvoice(id: string) {
  const { db } = await admin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw userError("Facture inconnue.");
  const { error } = await db.from("cost_entries").delete().eq("id", id).eq("kind", "facture").eq("source", "manuel");
  if (error) throw userError("Suppression refusée par la base.");
  revalidatePath(PAGE);
  return { ok: true as const };
}

/** Relevé immédiat chez les fournisseurs reliés par API, depuis le 1er du mois précédent. */
export async function costSync(): Promise<SyncReport> {
  const { ownerId } = await admin();
  if (!(await allow("coutsSync", ownerId))) throw userError("Synchronisation déjà lancée plusieurs fois cette heure-ci. Réessayez plus tard.");
  const report = await syncCosts({ full: true });
  revalidatePath(PAGE);
  return report;
}
