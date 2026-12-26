import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/config";
import { postDiscounts } from "@/lib/referral/discounts";
import { supabasePublic } from "@/lib/supabase/server";

export const maxDuration = 60;

/**
 * Passage quotidien du parrainage, appelé par la tâche planifiée : valide les parrainages dont le délai est écoulé
 * (crédite les bonus, ouvre le choix de la réduction), fait expirer les réductions trop anciennes, puis enregistre
 * les réductions choisies chez le prestataire de paiement quand celui-ci est configuré.
 * La base n'accepte l'appel qu'avec la clé des tâches de fond ; chaque opération est idempotente.
 */
export async function GET() {
  const key = process.env.DOMAIN_SWEEP_KEY;
  if (!supabaseEnabled() || !key) return NextResponse.json({ skipped: true });
  const { data, error } = await supabasePublic().rpc("referral_sweep_all", { p_key: key });
  if (error) {
    console.error("Validation des parrainages", error.message);
    return NextResponse.json({ error: "indisponible" }, { status: 503 });
  }
  const discounts = await postDiscounts().catch((e) => ({ error: (e as Error).message.slice(0, 200) }));
  return NextResponse.json({ validated: Number(data) || 0, discounts });
}
