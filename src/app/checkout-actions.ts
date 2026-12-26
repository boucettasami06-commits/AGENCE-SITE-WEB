"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { billingView, checkoutReady, publicPlans } from "@/lib/billing/server";
import { createCheckout } from "@/lib/billing/whop";
import { TERMS_DRAFT, TERMS_VERSION } from "@/lib/legal/terms";
import { getRepo } from "@/lib/session";
import { appUrl } from "@/lib/site-url";
import { supabasePublic, supabaseServer } from "@/lib/supabase/server";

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
  // Compte de test : jamais de lien de paiement réel, quel que soit le formulaire envoyé.
  if (session.beta) back(here, "beta-reel");
  // Membre d'une équipe : seul le responsable achète, sinon il paierait un second abonnement.
  if ((await billingView(repo, session)).member) back(here, "membre");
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

  // Parrainage : la personne invitée passe en « abonnement en attente de paiement ». Rien n'est accordé ici.
  if (kind === "offre") {
    try {
      await (await supabaseServer()).rpc("referral_checkout");
    } catch {
      // le suivi du parrainage ne doit jamais empêcher un paiement
    }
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

/**
 * Paiement simulé d'un compte de test (environnement bêta) : aucune carte, aucun appel à Whop. L'issue choisie est
 * appliquée par la base, avec les mêmes règles qu'un vrai paiement confirmé ; un refus ou une attente ne change rien.
 */
export async function betaCheckout(form: FormData) {
  const { session } = await getRepo();
  const kind = form.get("kind") === "pack" ? "pack" : "offre";
  const id = String(form.get("id") ?? "").slice(0, 40);
  const site = String(form.get("site") ?? "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 60);
  const here = kind === "pack" ? `/app/credits/acheter?pack=${encodeURIComponent(id)}` : `/app/abonnement?offre=${encodeURIComponent(id)}${site ? `&site=${site}` : ""}`;
  if (!session.beta) back(here, "ferme");
  if (form.get("cgv") !== "on") back(here, "cgv");
  const issue = ["accepte", "refuse", "attente"].find((x) => x === form.get("issue")) ?? "refuse";
  const db = await supabaseServer();
  const { error } = await db.rpc("beta_payment", { p_owner: session.ownerId, p_kind: kind, p_id: id, p_outcome: issue });
  if (error) back(here, /beta_disabled/.test(error.message) ? "beta-ferme" : "produit");
  if (issue !== "accepte") back(here, issue === "attente" ? "beta-attente" : "beta-refuse");
  revalidatePath("/app", "layout");
  redirect(kind === "pack" ? "/app/credits?paiement=beta" : site ? `/app/sites/${site}?paiement=beta` : "/app/credits?paiement=beta");
}
