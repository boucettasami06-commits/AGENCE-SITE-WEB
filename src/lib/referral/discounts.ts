import "server-only";
import { randomBytes } from "node:crypto";
import { config, supabaseEnabled } from "../config";
import { applyPromo, archivePromo, createPromo } from "../billing/whop";
import { supabasePublic } from "../supabase/server";

/**
 * Réductions de parrainage chez le prestataire de paiement (Whop).
 *
 * Une réduction n'est jamais « affichée » : elle reste en attente tant qu'une facture réellement réduite n'a pas été
 * reçue par le webhook. Ici, on se contente de créer chez Whop un code promotionnel à usage unique :
 *   - option Starter : le code est appliqué à l'abonnement en cours, Whop le déduit de la prochaine facture ;
 *   - option Pro : le code est réservé à l'offre Pro, la personne le saisit au paiement de son passage à Pro.
 * Le webhook reconnaît ensuite le code sur le paiement et marque la récompense comme appliquée, avec le montant prélevé.
 *
 * Ne fait rien tant que le paiement en ligne n'est pas configuré (clé Whop, identifiant du compte) et que
 * REFERRAL_WHOP_DISCOUNTS n'est pas à « on » : ce parcours doit d'abord être validé dans le bac à sable de Whop.
 */
export const whopDiscountsEnabled = () =>
  supabaseEnabled() && Boolean(config.demoAccountSecret) && Boolean(process.env.WHOP_API_KEY) && Boolean(process.env.WHOP_ACCOUNT_ID) && process.env.REFERRAL_WHOP_DISCOUNTS === "on";

interface Todo { reward: string; owner: string; option: "starter" | "pro"; amount: number; plan: string; membership: string | null }

export async function postDiscounts(): Promise<{ posted: number; failed: number; skipped?: true }> {
  if (!whopDiscountsEnabled()) return { posted: 0, failed: 0, skipped: true };
  const db = supabasePublic();
  const secret = config.demoAccountSecret;
  const { data, error } = await db.rpc("referral_discounts_todo", { p_secret: secret });
  if (error) throw new Error(error.message);
  const { data: plans } = await db.from("billing_plans").select("id, whop_plan_id");
  const variant = (id: string) => (plans ?? []).find((p) => p.id === id)?.whop_plan_id as string | null | undefined;
  let posted = 0;
  let failed = 0;
  for (const t of (data ?? []) as Todo[]) {
    const target = variant(t.option === "pro" ? "pro" : "starter");
    if (!target || !t.membership || (t.option === "starter" && t.plan !== "starter")) continue;
    const code = `WS${randomBytes(6).toString("hex").toUpperCase()}`;
    let promo: string | null = null;
    try {
      promo = await createPromo({ code, amountCents: t.amount, variantId: target, existingOnly: t.option === "starter" });
      if (t.option === "starter") await applyPromo(t.membership, code);
      const done = await db.rpc("referral_discount_posted", { p_secret: secret, p_reward: t.reward, p_promo: promo, p_code: code });
      if (done.error) throw new Error(done.error.message);
      posted++;
    } catch (e) {
      failed++;
      console.error("[parrainage] code promotionnel", (e as Error).message);
      // Code créé mais pas rattaché : on le retire pour qu'il ne serve à personne.
      if (promo) await archivePromo(promo).catch(() => {});
    }
  }
  return { posted, failed };
}
