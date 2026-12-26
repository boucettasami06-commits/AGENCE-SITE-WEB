import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Whop, prestataire de paiement : création des liens de paiement et lecture des abonnements et paiements.
 * Référence : docs.whop.com (API v1, version datée épinglée ci-dessous, webhooks au format Standard Webhooks).
 * La clé (WHOP_API_KEY) reste côté serveur ; WHOP_API_URL permet de viser le bac à sable (https://sandbox-api.whop.com/api/v1).
 */
const API = (process.env.WHOP_API_URL || "https://api.whop.com/api/v1").replace(/\/$/, "");
/** Version de l'API épinglée : les formats de requête et de réponse ne changent pas tant qu'on ne la modifie pas. */
export const WHOP_API_VERSION = "2026-12-19";

export class WhopError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function whop<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const key = process.env.WHOP_API_KEY;
  if (!key) throw new WhopError("WHOP_API_KEY manquante", 0);
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      "Api-Version-Date": WHOP_API_VERSION,
      Accept: "application/json",
      ...(init.body !== undefined && { "Content-Type": "application/json" }),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) throw new WhopError(`Whop ${res.status} : ${text.slice(0, 300)}`, res.status);
  return JSON.parse(text) as T;
}

/**
 * Lien de paiement Whop pour un produit (identifiant « plan_… ») : les métadonnées (le compte Websolt)
 * sont recopiées par Whop sur l'abonnement et sur chaque paiement, ce qui permet de créditer le bon compte.
 */
export async function createCheckout(input: { planId: string; metadata: Record<string, string>; redirectUrl: string }): Promise<string> {
  const account = process.env.WHOP_ACCOUNT_ID?.trim();
  const base = { metadata: input.metadata, redirect_url: input.redirectUrl, ...(account && { account_id: account }) };
  let out: { purchase_url?: string };
  try {
    out = await whop("/checkout_configurations", { method: "POST", body: { ...base, variant_id: input.planId } });
  } catch (e) {
    // Selon la version de la clé, le produit se désigne par « variant_id » ou par « plan_id ».
    if (!(e instanceof WhopError) || e.status !== 400 && e.status !== 422) throw e;
    out = await whop("/checkout_configurations", { method: "POST", body: { ...base, plan_id: input.planId } });
  }
  if (!out.purchase_url || !/^https:\/\//.test(out.purchase_url)) throw new WhopError("Lien de paiement absent de la réponse", 502);
  return out.purchase_url;
}

export interface WhopMembership {
  id: string;
  status: "trialing" | "active" | "past_due" | "completed" | "canceled" | "expired" | "unresolved" | "scheduled";
  variant_id?: string | null;
  plan_id?: string | null;
  metadata?: Record<string, unknown> | null;
  current_period_start?: string | null;
  current_period_end?: string | null;
  renewal_period_start?: string | null;
  renewal_period_end?: string | null;
  cancel_at_period_end?: boolean | null;
}

export interface WhopMoney {
  amount: string;
  currency: string;
}

export interface WhopPayment {
  id: string;
  status?: string | null;
  substatus?: string | null;
  variant_id?: string | null;
  plan_id?: string | null;
  membership_id?: string | null;
  metadata?: Record<string, unknown> | null;
  /** Montant réellement prélevé, réductions déduites. */
  total?: WhopMoney | number | null;
  /** Montant avant réduction. */
  subtotal?: WhopMoney | number | null;
  promo_code_id?: string | null;
  promo_code?: { id?: string | null } | null;
  billing_reason?: string | null;
  currency?: string | null;
  refunded_at?: string | null;
  refunded_amount?: WhopMoney | number | null;
}

export const getMembership = (id: string) => whop<WhopMembership>(`/memberships/${encodeURIComponent(id)}`);
export const getPayment = (id: string) => whop<WhopPayment>(`/payments/${encodeURIComponent(id)}`);

/**
 * Code promotionnel à usage unique, d'un montant fixe en euros, valable pour un seul produit et un seul paiement.
 * « existingOnly » : utilisable seulement sur un abonnement déjà en cours (réduction sur la prochaine facture).
 * Renvoie l'identifiant « promo_… ».
 */
export async function createPromo(input: { code: string; amountCents: number; variantId: string; existingOnly: boolean }): Promise<string> {
  const out = await whop<{ id?: string }>("/promo_codes", {
    method: "POST",
    body: {
      account_id: process.env.WHOP_ACCOUNT_ID?.trim(),
      code: input.code,
      promo_type: "flat_amount",
      amount_off: input.amountCents / 100,
      base_currency: "eur",
      variant_ids: [input.variantId],
      stock: 1,
      promo_duration_months: 1,
      one_per_customer: true,
      existing_memberships_only: input.existingOnly,
    },
  });
  if (!out.id) throw new WhopError("Code promotionnel absent de la réponse", 502);
  return out.id;
}

/** Applique un code à un abonnement en cours : Whop le déduit de la prochaine facture. */
export const applyPromo = (membershipId: string, code: string) =>
  whop<unknown>(`/memberships/${encodeURIComponent(membershipId)}/apply_promo_code`, { method: "POST", body: { promo_code: code } });

/** Retire un code promotionnel (il ne peut plus servir). */
export const archivePromo = (id: string) => whop<unknown>(`/promo_codes/${encodeURIComponent(id)}`, { method: "DELETE" });

/** Identifiant du produit acheté, quel que soit le nom du champ selon la version. */
export const variantOf = (x: { variant_id?: string | null; plan_id?: string | null }) => x.variant_id ?? x.plan_id ?? null;

/** Montant en centimes : « 49.00 » (format actuel) ou un nombre (anciens formats). */
export function cents(m: WhopMoney | number | null | undefined): number {
  if (m == null) return 0;
  const v = typeof m === "number" ? m : Number(m.amount);
  return Number.isFinite(v) ? Math.round(v * 100) : 0;
}

/**
 * Vérifie la signature d'un webhook Whop : HMAC-SHA256 de « id.timestamp.corps brut », clé = la chaîne « ws_… »
 * entière (non décodée), résultat en base64 dans l'en-tête « webhook-signature » (« v1,<signature> », plusieurs possibles).
 * Refuse un horodatage à plus de 5 minutes, contre le rejeu.
 */
export function verifyWebhook(raw: string, headers: Headers, secret: string, now = Date.now()): boolean {
  const id = headers.get("webhook-id");
  const ts = headers.get("webhook-timestamp");
  const sig = headers.get("webhook-signature");
  if (!id || !ts || !sig || !secret || !/^\d+$/.test(ts)) return false;
  if (Math.abs(now / 1000 - Number(ts)) > 300) return false;
  const expected = createHmac("sha256", Buffer.from(secret, "utf8")).update(`${id}.${ts}.${raw}`).digest();
  return sig.split(" ").some((part) => {
    const [version, value] = part.split(",", 2);
    if (version !== "v1" || !value) return false;
    const given = Buffer.from(value, "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
