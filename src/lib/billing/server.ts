import "server-only";
import type { Repo } from "../store/types";
import { supabaseEnabled } from "../config";
import { cache } from "react";
import { supabasePublic, supabaseServer } from "../supabase/server";
import { toPack, toPlan } from "../store/supabase";
import { userError } from "../errors";
import { SECTORS } from "../catalog/sectors";
import type { SiteContent } from "../types";
import { DEFAULT_PACKS, expiringSoon, lowCredits, walletBalance, type BillingData, type Pack, type WalletBalance } from "./engine";
import { automationAllowed, DEFAULT_PLANS, FEATURES, hasFeature, planById, requiredPlan, sectorAllowed, styleAllowed, type Feature, type Plan, type Wallet } from "./plans";

/**
 * Les abonnements et crédits ne s'appliquent qu'une fois lancés (variable BILLING_ENABLED=1),
 * et jamais dans les espaces de démonstration ouverts à tous.
 */
export const billingEnabled = () => process.env.BILLING_ENABLED === "1";

/** Le compte dont on vérifie les droits. */
export type Who = { demo: boolean; beta?: string | null; ownerId?: string };

/**
 * Les limites s'appliquent à ce compte : offres lancées, ou compte de test de l'environnement bêta (les offres s'y
 * appliquent toujours, pour les essayer avant le lancement). Jamais dans un espace de démonstration.
 */
export const enforcedFor = (session: Who) => (billingEnabled() || Boolean(session.beta)) && !session.demo;

export interface BillingView {
  /** Les limites s'appliquent à ce compte. */
  enforced: boolean;
  plan: Plan;
  plans: Plan[];
  data: BillingData;
  /** Abonnement payé en cours (actif ou en essai). */
  subscribed: boolean;
  balance: Record<Wallet, WalletBalance>;
  used: Record<Wallet, number>;
  low: Record<Wallet, boolean>;
  renewal: string | null;
  expiring: ReturnType<typeof expiringSoon>;
  /** Membre d'une équipe : l'abonnement et les soldes sont ceux du responsable, lui seul les gère. */
  member: boolean;
}

const EMPTY: BillingData = { plans: DEFAULT_PLANS, packs: [], subscription: null, lots: [], ledger: [], operations: [], usage: { prospect: 0, generation: 0 }, payer: null };

export async function billingView(repo: Repo, session: Who): Promise<BillingView> {
  const enforced = enforcedFor(session);
  let data = EMPTY;
  if (enforced) {
    data = await repo.getBilling();
    if (!data.subscription && !data.lots.some((l) => l.origin === "discovery")) {
      await repo.ensureDiscovery().catch(() => undefined);
      data = await repo.getBilling();
    }
  }
  const plans = data.plans.length ? data.plans : DEFAULT_PLANS;
  const sub = data.subscription;
  const subscribed = Boolean(sub && (sub.status === "active" || sub.status === "trialing") && (!sub.periodEnd || new Date(sub.periodEnd) > new Date()));
  const plan = planById(plans, subscribed ? sub!.planId : "decouverte");
  const balance = { prospect: walletBalance(data.lots, "prospect"), generation: walletBalance(data.lots, "generation") };
  return {
    enforced,
    plan,
    plans,
    data,
    subscribed,
    balance,
    used: data.usage,
    low: { prospect: lowCredits(balance.prospect.total, plan.prospectQuota), generation: lowCredits(balance.generation.total, plan.generationQuota) },
    renewal: subscribed ? (sub!.periodEnd ?? null) : null,
    expiring: expiringSoon(data.lots),
    member: Boolean(data.payer && session.ownerId && data.payer !== session.ownerId),
  };
}

export const NO_CREDITS: Record<Wallet, string> = {
  prospect: "Vous n'avez plus de crédits CRM. Vos prospects et vos sites restent accessibles ; ajoutez un pack ou passez à l'offre supérieure.",
  generation: "Vous n'avez plus de jetons. Vos sites restent accessibles et modifiables ; ajoutez un pack ou passez à l'offre supérieure.",
};

/** Compte sans abonnement payé : aucun crédit inclus. */
export const NO_PLAN: Record<Wallet, string> = {
  prospect: "Choisissez une offre pour ajouter de nouveaux prospects. Vos prospects et vos sites restent accessibles.",
  generation: "Choisissez une offre pour créer des sites à partir des modèles. Vos prospects et vos sites restent accessibles.",
};

/** Message quand un solde est épuisé, selon que le compte a un abonnement ou non. */
export const outOfCredits = (view: BillingView, wallet: Wallet) => (view.subscribed || view.balance[wallet].total > 0 ? NO_CREDITS[wallet] : NO_PLAN[wallet]);

/** Débite après l'action réussie ; une erreur de solde devient un message clair. */
export async function charge(repo: Repo, wallet: Wallet, refs: string[], label: string) {
  if (!refs.length) return { charged: 0, balance: 0 };
  try {
    return await repo.consumeCredits(wallet, refs, label);
  } catch (e) {
    if ((e as Error).message === "insufficient_credits") throw userError(NO_CREDITS[wallet]);
    throw e;
  }
}

const STYLE_NAME: Record<string, string> = { studio: "Studio", immersif: "Immersif", signature: "Signature" };
const lockedText = (label: string, plan: Plan, req: Plan | null) =>
  `${label} n'est pas inclus dans l'offre ${plan.name}.${req ? ` Disponible à partir de l'offre ${req.name}.` : ""}`;

/**
 * Vérifie avant une génération que le compte peut la lancer : abonnement, solde de génération, rendu (dont le modèle
 * unique au choix de Starter), famille de métiers et création depuis un prospect. Renvoie la vue quand les limites
 * s'appliquent, null sinon. « choose » : l'utilisateur a confirmé que ce rendu devient son modèle (offre au choix).
 */
export async function guardGeneration(
  repo: Repo,
  session: Who,
  need: { style?: string; sector?: string; fromProspect?: boolean; choose?: boolean } = {},
): Promise<BillingView | null> {
  if (!enforcedFor(session)) return null;
  const view = await billingView(repo, session);
  const { plan, plans } = view;
  // Sans abonnement (et sans crédits achetés ou offerts) : on invite à choisir une offre plutôt que de détailler les limites.
  if (!view.subscribed && view.balance.generation.total < 1) throw userError(NO_PLAN.generation);
  if (need.fromProspect && !hasFeature(plan, "from_prospect"))
    throw userError(`${lockedText("La création d'un site à partir d'un prospect", plan, requiredPlan(plans, { feature: "from_prospect" }))} Avec votre offre, créez le site en saisissant le commerce (« Nouveau commerce »).`);
  if (need.style) {
    const chosen = view.data.subscription?.modelChoice ?? null;
    if (!styleAllowed(plan, need.style, chosen)) {
      const req = requiredPlan(plans, { style: need.style });
      throw userError(
        chosen && plan.features.styleChoice > 0
          ? `Votre offre ${plan.name} comprend un seul modèle : vous avez choisi « ${STYLE_NAME[chosen] ?? chosen} ». ${req ? `Les autres modèles sont disponibles à partir de l'offre ${req.name}.` : ""}`.trim()
          : lockedText(`Le modèle « ${STYLE_NAME[need.style] ?? need.style} »`, plan, req),
      );
    }
    if (plan.features.styleChoice > 0 && !chosen && !need.choose)
      throw userError(`Choisissez d'abord votre modèle : l'offre ${plan.name} comprend un seul modèle parmi les trois, et ce choix vaut pour toute la durée de l'offre.`);
  }
  if (need.sector && !sectorAllowed(plan, need.sector)) throw userError(lockedText("Ce métier", plan, requiredPlan(plans, { sector: need.sector })));
  if (view.balance.generation.total < 1) throw userError(outOfCredits(view, "generation"));
  // Premier site d'une offre au choix : le rendu devient le modèle de l'offre (enregistré par la base, une seule fois).
  if (need.style && plan.features.styleChoice > 0 && !view.data.subscription?.modelChoice) await repo.chooseModel(need.style);
  return view;
}

/** Fonctionnalité verrouillée pour ce compte : de quoi afficher l'aperçu, l'explication et l'offre requise ; null si accessible. */
export async function lockedFeature(repo: Repo, session: Who, feature: Feature) {
  if (!enforcedFor(session)) return null;
  const view = await billingView(repo, session);
  if (hasFeature(view.plan, feature)) return null;
  const req = requiredPlan(view.plans, { feature });
  return { feature, label: FEATURES[feature].label, what: FEATURES[feature].what, plan: view.plan.name, required: req?.name ?? null, subscribed: view.subscribed };
}

/** Contrôle d'une action serveur : refuse (message clair) une fonctionnalité non incluse dans l'offre. */
export async function requireFeature(repo: Repo, session: Who, feature: Feature) {
  const lock = await lockedFeature(repo, session, feature);
  if (lock) throw userError(lockedText(lock.label, { name: lock.plan } as Plan, lock.required ? ({ name: lock.required } as Plan) : null));
}

/** Offres publiques : celles de la base quand elle est lue (modifiables par l'admin), sinon les valeurs de référence. */
export async function publicPlans(): Promise<Plan[]> {
  if (!supabaseEnabled()) return DEFAULT_PLANS;
  try {
    const { data, error } = await supabasePublic().from("billing_plans").select("*").eq("active", true).order("sort");
    if (error || !data?.length) return DEFAULT_PLANS;
    return data.map(toPlan);
  } catch {
    return DEFAULT_PLANS;
  }
}

/** Packs proposés : ceux de la base (lecture publique), sinon les valeurs de référence. */
export async function publicPacks(): Promise<Pack[]> {
  if (!supabaseEnabled()) return DEFAULT_PACKS;
  try {
    const { data, error } = await supabasePublic().from("billing_packs").select("*").eq("active", true).order("sort");
    return error || !data?.length ? DEFAULT_PACKS : data.map(toPack);
  } catch {
    return DEFAULT_PACKS;
  }
}

/** Le paiement en ligne est configuré (clés du prestataire et offres reliées) : sinon, aucun bouton d'achat n'est montré. */
export const checkoutReady = (plans: Plan[], session?: Who) =>
  // Compte de test : le paiement est simulé, il est donc toujours « ouvert ».
  Boolean(session?.beta) || (billingEnabled() && Boolean(process.env.WHOP_API_KEY) && plans.some((p) => p.whopPlanId));

/**
 * Offres telles que ce compte peut les acheter. Compte de test : toutes les offres payantes sont « achetables »
 * (le paiement est simulé), même sans produit Whop relié.
 */
export function offersFor(plans: Plan[], session?: Who | null) {
  if (!session?.beta) return { plans, ready: checkoutReady(plans) };
  return { plans: plans.map((p) => (p.priceCents > 0 ? { ...p, whopPlanId: p.whopPlanId ?? "simule" } : p)), ready: true };
}

/** Règles d'automatisation de l'offre : celles qui n'y sont pas incluses sont éteintes (offres lancées uniquement). */
export async function planAutomations<T extends { automations: Record<string, { on: boolean; days: number }> }>(repo: Repo, session: Who, settings: T): Promise<T> {
  if (!enforcedFor(session)) return settings;
  const { plan } = await billingView(repo, session);
  const automations = Object.fromEntries(Object.entries(settings.automations).map(([k, r]) => [k, automationAllowed(plan, k) ? r : { ...r, on: false }]));
  return { ...settings, automations };
}

/* ---------- Paywall à la génération de site ---------- */

/** Espaces de démonstration : le site généré s'affiche flouté, sous les offres (PAYWALL_DEMO=0 pour revenir à l'accès libre). */
export const paywallDemo = () => process.env.PAYWALL_DEMO !== "0";

/** Nombre maximal de sites en attente d'abonnement par compte (évite les générations sans fin). */
export const PREVIEW_LIMIT = 5;

/* ---------- Accès découverte : compte inscrit sans abonnement ---------- */

/**
 * Compte inscrit sans abonnement actif : seul l'explorateur est ouvert, le reste de l'outil est flouté, et le site créé
 * s'affiche derrière les offres. Les administrateurs et les abonnés ne sont pas concernés. ONBOARDING_LOCK=0 le désactive.
 * (Serveur local sans base : uniquement avec ONBOARDING_LOCK=test, pour les essais.)
 * La base applique la même règle aux sites (migration 0033) : avec ONBOARDING_LOCK=0, couper aussi son garde-fou
 * (private.settings, clé « paywall_guard », valeur « off »).
 */
export const discoveryLocked = cache(async (session: { demo: boolean; ownerId: string; backend: "supabase" | "local" }): Promise<boolean> => {
  if (session.backend === "local") return process.env.ONBOARDING_LOCK === "test";
  if (session.demo || process.env.ONBOARDING_LOCK === "0" || !supabaseEnabled()) return false;
  try {
    const db = await supabaseServer();
    // Membre d'une équipe : l'abonnement de son responsable compte.
    const payer = await db.rpc("billing_owner");
    const [admin, sub] = await Promise.all([
      db.from("billing_admins").select("user_id").eq("user_id", session.ownerId).maybeSingle(),
      db.from("subscriptions").select("status, period_end").eq("owner_id", (payer.data as string | null) ?? session.ownerId).maybeSingle(),
    ]);
    if (admin.data) return false;
    const s = sub.data as { status: string; period_end: string | null } | null;
    const active = Boolean(s && (s.status === "active" || s.status === "trialing") && (!s.period_end || new Date(s.period_end) > new Date()));
    return !active;
  } catch {
    return false;
  }
});

/**
 * Le compte voit ses nouveaux sites derrière le paywall : espace de démonstration, ou compte sans abonnement payé
 * une fois les offres lancées. Avec les offres non lancées, un compte enregistré garde l'accès actuel.
 */
export async function paywalled(repo: Repo, session: Who & { ownerId?: string; backend?: "supabase" | "local" }): Promise<boolean> {
  if (session.ownerId && session.backend && (await discoveryLocked({ demo: session.demo, ownerId: session.ownerId, backend: session.backend }))) return true;
  if (session.demo) return paywallDemo();
  if (!enforcedFor(session)) return false;
  return !(await billingView(repo, session)).subscribed;
}

/** Refuse toute action sur un site encore verrouillé (édition, publication, photos, conception). */
export async function assertSiteOpen(repo: Repo, session: Who, site: { content: { preview?: boolean } } | null) {
  if (site?.content.preview && (await paywalled(repo, session))) {
    throw userError("Ce site s'affichera dès que vous aurez choisi un abonnement.");
  }
}

/**
 * Abonnement confirmé : le site en attente s'ouvre, sans nouvelle génération. Les droits de l'offre s'appliquent
 * (modèle, métier, crédit) ; la génération est décomptée une seule fois (référence « id:1 », sans double débit).
 */
export async function unlockSite(repo: Repo, session: Who, site: { id: string; content: SiteContent }): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!site.content.preview) return { ok: true };
  if (await paywalled(repo, session)) return { ok: false, message: "Choisissez votre abonnement pour afficher votre site." };
  const model = site.content.model;
  let guarded: BillingView | null = null;
  try {
    guarded = await guardGeneration(repo, session, model ? { style: model.variant, sector: SECTORS.find((x) => x.trades.includes(model.trade))?.id ?? "autres", choose: true } : {});
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
  const content = { ...site.content };
  delete content.preview;
  await repo.updateSite(site.id, { content });
  if (guarded) await charge(repo, "generation", [`${site.id}:1`], `Site : ${site.content.businessName}`).catch((e) => console.error("Débit de génération (déblocage)", e));
  return { ok: true };
}
