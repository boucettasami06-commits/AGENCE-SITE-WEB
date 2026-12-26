import { NextResponse } from "next/server";
import { config, supabaseEnabled } from "@/lib/config";
import { cents, getMembership, getPayment, variantOf, verifyWebhook, type WhopMembership } from "@/lib/billing/whop";
import { supabasePublic } from "@/lib/supabase/server";

export const maxDuration = 30;

/** Clé des métadonnées qui porte le compte Websolt, posée à la création du lien de paiement. */
const OWNER_KEY = "websolt_owner";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUSES = new Set(["trialing", "active", "past_due", "canceled", "expired"]);

type Rpc = ReturnType<typeof supabasePublic>;

function ownerOf(metadata: Record<string, unknown> | null | undefined): string | null {
  const v = metadata?.[OWNER_KEY];
  return typeof v === "string" && UUID.test(v) ? v : null;
}

async function call(db: Rpc, fn: string, args: Record<string, unknown>) {
  const { data, error } = await db.rpc(fn, { p_secret: config.demoAccountSecret, ...args });
  if (error) throw new Error(`${fn} : ${error.message}`);
  return data;
}

/** Produits reliés dans l'administration : offre ou pack correspondant à un identifiant Whop « plan_… ». */
async function catalog(db: Rpc, variant: string | null) {
  if (!variant) return { plan: null, pack: null };
  const [plans, packs] = await Promise.all([
    db.from("billing_plans").select("id").eq("whop_plan_id", variant).maybeSingle(),
    db.from("billing_packs").select("id").eq("whop_plan_id", variant).maybeSingle(),
  ]);
  return { plan: (plans.data?.id as string | undefined) ?? null, pack: (packs.data?.id as string | undefined) ?? null };
}

/** Abonnement : on relit son état actuel chez Whop (les webhooks peuvent arriver dans le désordre). */
async function syncMembership(db: Rpc, id: string) {
  const m: WhopMembership = await getMembership(id);
  const { plan } = await catalog(db, variantOf(m));
  if (!plan) return "ignoré : produit non relié à une offre";
  const owner = ownerOf(m.metadata);
  if (!owner) return "ignoré : abonnement sans compte Websolt (lien de paiement non créé par Websolt)";
  if (!STATUSES.has(m.status)) return `ignoré : statut ${m.status}`;
  await call(db, "billing_apply_subscription", {
    p_owner: owner,
    p_plan: plan,
    p_status: m.status,
    p_provider_ref: m.id,
    p_period_start: m.current_period_start ?? m.renewal_period_start ?? null,
    p_period_end: m.current_period_end ?? m.renewal_period_end ?? null,
    p_cancel: Boolean(m.cancel_at_period_end),
  });
  return `abonnement ${plan} : ${m.status}`;
}

/** Paiement réussi : un pack de crédits est crédité une seule fois ; un paiement d'abonnement met l'abonnement à jour. */
async function paymentSucceeded(db: Rpc, id: string) {
  const p = await getPayment(id);
  const { plan, pack } = await catalog(db, variantOf(p));
  if (pack) {
    const owner = ownerOf(p.metadata);
    if (!owner) return "ignoré : achat sans compte Websolt";
    const currency = (typeof p.total === "object" && p.total?.currency) || p.currency || "eur";
    await call(db, "billing_record_purchase", { p_owner: owner, p_pack: pack, p_provider_ref: p.id, p_amount_cents: cents(p.total), p_currency: currency.toUpperCase() });
    return `pack ${pack} crédité`;
  }
  if (plan && p.membership_id) {
    const state = await syncMembership(db, p.membership_id);
    // Facture d'abonnement : montant avant réduction, montant réellement prélevé et code promotionnel utilisé.
    // C'est elle qui confirme un parrainage (cadeau de bienvenue) et qui prouve qu'une réduction a été appliquée.
    const owner = ownerOf(p.metadata) ?? ownerOf((await getMembership(p.membership_id)).metadata);
    if (!owner) return state;
    const paid = cents(p.total);
    const gross = p.subtotal != null ? cents(p.subtotal) : paid;
    const r = (await call(db, "billing_record_invoice", {
      p_owner: owner, p_plan: plan, p_provider_ref: p.id, p_gross_cents: gross, p_paid_cents: paid, p_promo: p.promo_code_id ?? p.promo_code?.id ?? null,
    })) as { duplicate?: boolean; discount?: boolean };
    return `${state} · facture ${r?.duplicate ? "déjà enregistrée" : "enregistrée"}${r?.discount ? " avec réduction de parrainage" : ""}`;
  }
  return "ignoré : produit non relié";
}

/**
 * Webhook Whop : signature vérifiée, puis traitement. Chaque opération en base est idempotente
 * (un même paiement ou une même période d'abonnement n'est crédité qu'une fois), un événement
 * reçu deux fois ne change donc rien. En cas d'erreur, la réponse 500 fait réessayer Whop.
 */
export async function POST(req: Request) {
  const secret = process.env.WHOP_WEBHOOK_SECRET?.trim();
  if (!secret || !supabaseEnabled() || !config.demoAccountSecret) return NextResponse.json({ error: "non configuré" }, { status: 503 });
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers, secret)) return NextResponse.json({ error: "signature invalide" }, { status: 401 });

  let event: { type?: string; data?: { id?: string; status?: string; payment?: { id?: string } | null } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "corps invalide" }, { status: 400 });
  }
  const id = req.headers.get("webhook-id")!;
  const type = String(event.type ?? "");
  const dataId = String(event.data?.id ?? "");
  const db = supabasePublic();

  let result = "ignoré";
  let error: string | null = null;
  try {
    if (type === "membership.activated" || type === "membership.updated") {
      if (dataId.startsWith("mem_")) result = await syncMembership(db, dataId);
    } else if (type === "payment.succeeded") {
      if (dataId.startsWith("pay_")) result = await paymentSucceeded(db, dataId);
    } else if (type === "dispute.created") {
      // Litige ouvert sur un paiement d'abonnement : traité comme un remboursement pour le parrainage.
      const payment = event.data?.payment?.id;
      if (payment) {
        const i = (await call(db, "billing_refund_invoice", { p_provider_ref: payment })) as { done?: boolean };
        result = i?.done ? "litige : parrainage revu" : "litige sans facture d'abonnement connue";
      }
    } else if (type === "refund.created" || type === "refund.updated") {
      const payment = event.data?.payment?.id;
      if (event.data?.status === "succeeded" && payment) {
        const r = (await call(db, "billing_refund_purchase", { p_provider_ref: payment })) as { done?: boolean };
        // Paiement d'abonnement remboursé : le parrainage qu'il avait confirmé est annulé.
        const i = (await call(db, "billing_refund_invoice", { p_provider_ref: payment })) as { done?: boolean };
        result = r?.done ? "achat remboursé : crédits restants retirés" : i?.done ? "facture d'abonnement remboursée : parrainage revu" : "aucun achat à rembourser";
      }
    }
  } catch (e) {
    error = (e as Error).message.slice(0, 500);
    console.error("[whop]", type, error);
  }

  // Journal : le type, l'objet concerné et le résultat (aucune donnée personnelle du payeur).
  try {
    await call(db, "billing_record_event", { p_id: id, p_provider: "whop", p_type: type.slice(0, 80), p_payload: { object: dataId.slice(0, 80), result } });
    await call(db, "billing_event_done", { p_id: id, p_error: error });
  } catch (e) {
    console.error("[whop] journal", (e as Error).message);
  }

  return error ? NextResponse.json({ error: "traitement impossible, Whop réessaiera" }, { status: 500 }) : NextResponse.json({ ok: true, result });
}
