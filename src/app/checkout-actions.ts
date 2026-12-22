"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkoutReady, publicPlans } from "@/lib/billing/server";
import { createCheckout } from "@/lib/billing/whop";
import { TERMS_DRAFT, TERMS_VERSION } from "@/lib/legal/terms";
import { getRepo } from "@/lib/session";
import { appUrl } from "@/lib/site-url";
import { supabasePublic } from "@/lib/supabase/server";

const back = (path: string, error: string) => redirect(`${path}${path.includes("?") ? "&" : "?"}erreur=${error}`);

/**
 * Départ vers le paiement Whop (abonnement ou pack de crédits) : compte réel connecté, conditions acceptées
 * (case non précochée, version et empreinte enregistrées), puis lien de paiement créé côté serveur avec le compte
 * Websolt en métadonnées. Les crédits ne sont accordés qu'à réception du webhook signé de Whop, jamais ici.
 */
export async function startCheckout(form: FormData) {
  const { session, repo } = await getRepo();
  const kind = form.get("kind") === "pack" ? "pack" : "offre";
  const id = String(form.get("id") ?? "").slice(0, 40);
  const site = String(form.get("site") ?? "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 60);
  const here = kind === "pack" ? `/app/credits/acheter?pack=${encodeURIComponent(id)}` : `/app/abonnement?offre=${encodeURIComponent(id)}${site ? `&site=${site}` : ""}`;

  if (session.demo) back(here, "demo");
  const plans = await publicPlans();
  if (!checkoutReady(plans) || TERMS_DRAFT) back(here, "ferme");

  let whopId: string | null = null;
  if (kind === "offre") {
    whopId = plans.find((p) => p.id === id && p.priceCents > 0)?.whopPlanId ?? null;
  } else {
    const { data } = await supabasePublic().from("billing_packs").select("whop_plan_id").eq("id", id).eq("active", true).maybeSingle();
    whopId = (data?.whop_plan_id as string | null | undefined) ?? null;
  }
  if (!whopId) back(here, "produit");
  if (form.get("cgv") !== "on") back(here, "cgv");

  try {
    await repo.acceptTerms(TERMS_VERSION, (await headers()).get("user-agent") ?? "");
  } catch {
    back(here, "cgv-version");
  }

  let url: string;
  try {
    const done = kind === "pack" ? "/app/credits?paiement=pack" : site ? `/app/sites/${site}?paiement=offre` : "/app/credits?paiement=offre";
    url = await createCheckout({
      planId: whopId!,
      metadata: { websolt_owner: session.ownerId, websolt_item: `${kind}:${id}` },
      redirectUrl: `${appUrl()}${done}`,
    });
  } catch (e) {
    console.error("[whop] lien de paiement", (e as Error).message);
    back(here, "whop");
  }
  redirect(url!);
}
