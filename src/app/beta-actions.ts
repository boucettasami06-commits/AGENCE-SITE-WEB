"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { saveSearchResults } from "./actions";
import { ADMIN_STASH, betaAccess, isAuthCookie } from "@/lib/beta/server";
import { ARRIVAL_KINDS, ARRIVAL_MAX, ARRIVAL_TRADES, buildArrival, type ArrivalKind, type ArrivalPlan } from "@/lib/beta/arrival";
import { CHECK_IDS } from "@/lib/beta/checks";
import { billingView } from "@/lib/billing/server";
import { userError } from "@/lib/errors";
import { getRepo } from "@/lib/session";
import type { Business, Trade } from "@/lib/types";

/**
 * Commandes de l'environnement bêta. Chaque commande est revérifiée par la base : appelant administrateur ou compte
 * de test, cible parmi les comptes de test, mode bêta activé. Rien ici ne touche un vrai compte ni un vrai paiement.
 */

const MESSAGES: [RegExp, string][] = [
  [/beta_disabled/, "Le mode bêta est désactivé : activez-le pour lancer une simulation."],
  [/not_beta_account/, "Cette commande ne vise que les comptes de test."],
  [/forbidden|permission denied/, "Réservé à l'administrateur."],
  [/no_subscription/, "Ce compte de test n'a pas d'abonnement : souscrivez d'abord une offre."],
  [/unknown_plan|unknown_pack|unknown_profile|unknown_purchase/, "Produit ou compte inconnu."],
  [/invalid_amount|invalid_days|invalid/, "Valeur refusée : vérifiez le nombre saisi."],
];

async function gate() {
  const access = await betaAccess();
  if (!access) throw userError("Réservé à l'administrateur.");
  return access;
}

async function rpc<T = unknown>(name: string, args: Record<string, unknown>): Promise<T> {
  const { db } = await gate();
  const { data, error } = await db.rpc(name, args);
  if (error) {
    const hit = MESSAGES.find(([re]) => re.test(error.message));
    if (!hit) console.error(`[beta] ${name}`, error.message);
    throw userError(hit?.[1] ?? "La commande a échoué. Réessayez dans un instant.");
  }
  revalidatePath("/app", "layout");
  return data as T;
}

const uuid = (v: unknown) => {
  const s = String(v ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) throw userError("Compte inconnu.");
  return s;
};
const oneOf = <T extends string>(v: unknown, list: readonly T[], what: string): T => {
  if (!list.includes(v as T)) throw userError(`${what} inconnu.`);
  return v as T;
};
const PLANS = ["starter", "pro", "business"] as const;

/** Active ou désactive le mode bêta (administrateur seulement). */
export async function betaToggle(on: boolean) {
  await rpc("beta_set_enabled", { p_on: Boolean(on) });
}

const SUB_ACTIONS = ["souscrire", "renouveler", "echec_renouvellement", "resilier", "annuler_resiliation", "expirer"] as const;

/** Abonnement d'un compte de test : souscription ou changement d'offre, renouvellement, échec, résiliation, expiration. */
export async function betaSubscription(owner: string, action: string, plan?: string) {
  const a = oneOf(action, SUB_ACTIONS, "Action");
  await rpc("beta_subscription", { p_owner: uuid(owner), p_action: a, p_plan: a === "souscrire" ? oneOf(plan, PLANS, "Offre") : null });
}

/** Paiement simulé d'une offre ou d'un pack, avec l'issue choisie. Seul « accepté » change le compte. */
export async function betaPayment(owner: string, kind: string, id: string, outcome: string) {
  return rpc<{ issue: string; reference: string }>("beta_payment", {
    p_owner: uuid(owner),
    p_kind: oneOf(kind, ["offre", "pack"] as const, "Produit"),
    p_id: String(id ?? "").slice(0, 40),
    p_outcome: oneOf(outcome, ["accepte", "refuse", "attente"] as const, "Issue"),
  });
}

export async function betaRefund(owner: string, ref: string) {
  await rpc("beta_refund", { p_owner: uuid(owner), p_ref: String(ref ?? "").slice(0, 80) });
}

/** Crédits fictifs : ajout ou retrait (jamais en dessous de zéro). */
export async function betaAdjust(owner: string, wallet: string, delta: number) {
  const n = Math.trunc(Number(delta));
  if (!Number.isFinite(n) || n === 0 || Math.abs(n) > 10000) throw userError("Indiquez un nombre de crédits entre 1 et 10 000.");
  await rpc("beta_adjust", { p_owner: uuid(owner), p_wallet: oneOf(wallet, ["prospect", "generation"] as const, "Portefeuille"), p_delta: n });
}

/** Avance le temps du compte de test : ses crédits et sa période vieillissent d'autant. */
export async function betaAdvance(owner: string, days: number) {
  const n = Math.trunc(Number(days));
  if (!Number.isFinite(n) || n < 1 || n > 400) throw userError("Indiquez un nombre de jours entre 1 et 400.");
  await rpc("beta_advance", { p_owner: uuid(owner), p_days: n });
}

/** Remise à zéro d'un compte de test ; « plan » rétablit aussitôt une offre, sinon le compte reste sans abonnement. */
export async function betaReset(owner: string, plan: string | null) {
  await rpc("beta_reset", { p_owner: uuid(owner), p_plan: plan ? oneOf(plan, PLANS, "Offre") : null });
}

/** Checklist : statut et commentaire d'un test. */
export async function betaCheck(id: string, status: string, comment: string) {
  await rpc("beta_check", {
    p_id: oneOf(id, CHECK_IDS, "Test"),
    p_status: oneOf(status, ["a_verifier", "reussi", "echoue"] as const, "Statut"),
    p_comment: String(comment ?? "").slice(0, 1000),
  });
}

/* ---------- Ouvrir un compte de test, puis revenir à son compte ---------- */

const secure = process.env.NODE_ENV === "production";

/**
 * Ouvre un compte de test : la base lui fixe un mot de passe tiré au hasard ici (jamais conservé ni affiché), la session
 * de l'administrateur est mise de côté dans des cookies illisibles par les scripts, puis la session passe au compte de test.
 */
export async function betaOpenAccount(profile: string) {
  const { db, actor } = await gate();
  const p = oneOf(profile, PLANS, "Compte");
  const password = randomBytes(36).toString("base64url");
  const { data, error } = await db.rpc("beta_open", { p_profile: p, p_password: password });
  if (error || !data) throw userError(/beta_disabled/.test(error?.message ?? "") ? "Le mode bêta est désactivé : activez-le pour ouvrir un compte de test." : "Ouverture du compte de test impossible.");
  const store = await cookies();
  if (actor === "admin") {
    for (const c of store.getAll()) if (c.name.startsWith(ADMIN_STASH)) store.delete(c.name);
    for (const c of store.getAll()) {
      if (isAuthCookie(c.name)) store.set(`${ADMIN_STASH}${c.name}`, c.value, { path: "/", httpOnly: true, sameSite: "lax", secure, maxAge: 60 * 60 * 12 });
    }
  }
  const { error: failed } = await db.auth.signInWithPassword({ email: (data as { email: string }).email, password });
  if (failed) {
    if (actor === "admin") for (const c of store.getAll()) if (c.name.startsWith(ADMIN_STASH)) store.delete(c.name);
    throw userError("Connexion au compte de test impossible. Réessayez dans un instant.");
  }
  revalidatePath("/", "layout");
  redirect("/app");
}

/** Quitte le compte de test et rétablit la session de l'administrateur mise de côté. */
export async function betaReturn() {
  const access = await betaAccess();
  const store = await cookies();
  const stash = store.getAll().filter((c) => c.name.startsWith(ADMIN_STASH));
  if (!access?.session.beta || !stash.length) redirect("/app/beta");
  // Fin de la session du compte de test (celle-ci seulement).
  await access.db.auth.signOut({ scope: "local" }).catch(() => undefined);
  for (const c of store.getAll()) if (isAuthCookie(c.name)) store.delete(c.name);
  for (const c of stash) {
    store.set(c.name.slice(ADMIN_STASH.length), c.value, { path: "/", sameSite: "lax", secure, maxAge: 60 * 60 * 24 * 400 });
    store.delete(c.name);
  }
  revalidatePath("/", "layout");
  redirect("/app/beta");
}

/* ---------- Arrivée de prospects simulée ---------- */

export interface ArrivalReport {
  run: string;
  /** Commerces présentés à l'enregistrement. */
  found: number;
  /** Composition de l'arrivée, par construction. */
  made: Record<ArrivalKind, number>;
  byCity: Record<string, number>;
  byTrade: Record<string, number>;
  /** Fiches sans téléphone : écartées avant l'enregistrement. */
  rejected: number;
  saved: number;
  /** Déjà connus (doublons de l'arrivée ou commerces déjà dans le CRM) : non enregistrés, non débités. */
  duplicates: number;
  /** Nouveaux commerces laissés de côté faute de crédits. */
  overLimit: number;
  balanceBefore: number;
  balanceAfter: number;
  consumed: number;
  limitMessage: string | null;
  /** Un crédit débité par prospect enregistré, ni plus ni moins. */
  coherent: boolean;
  ms: number;
}

/**
 * Fait arriver des commerces fictifs dans le compte de test ouvert, par le même chemin qu'une vraie recherche
 * (mêmes filtres, mêmes doublons écartés, mêmes crédits débités), et rend compte de ce qui s'est passé.
 */
export async function betaArrival(input: { count: number; cities: string[]; trades: string[]; kinds: string[] }): Promise<ArrivalReport> {
  const { session, repo } = await getRepo();
  if (!session.beta) throw userError("Ouvrez d'abord un compte de test : l'arrivée se fait dans le compte lui-même, par le même chemin que pour un client.");
  const access = await gate();
  const { data: overview } = await access.db.rpc("beta_overview");
  if (!(overview as { enabled?: boolean } | null)?.enabled) throw userError("Le mode bêta est désactivé : activez-le pour lancer une simulation.");
  const count = Math.trunc(Number(input.count));
  if (!Number.isFinite(count) || count < 1 || count > ARRIVAL_MAX) throw userError(`Indiquez un nombre de prospects entre 1 et ${ARRIVAL_MAX.toLocaleString("fr-FR")}.`);
  const plan: ArrivalPlan = {
    count,
    cities: (Array.isArray(input.cities) ? input.cities : []).map(String).slice(0, 20),
    trades: (Array.isArray(input.trades) ? input.trades : []).filter((t): t is Trade => t in ARRIVAL_TRADES),
    kinds: (Array.isArray(input.kinds) ? input.kinds : []).filter((k): k is ArrivalKind => k in ARRIVAL_KINDS),
  };
  const started = Date.now();
  const before = await billingView(repo, session);
  // Commerces déjà dans le CRM, renvoyés tels quels pour le cas « déjà présents ».
  const existing: Business[] = plan.kinds.includes("deja")
    ? (await repo.listProspects())
        .filter((p) => p.externalId && p.phone)
        .slice(0, Math.max(2, Math.ceil(count / 10)))
        .map((p) => ({
          externalId: p.externalId!, source: "demo", fictitious: true, name: p.name, activity: p.activity, trade: p.trade, address: p.address, postalCode: p.postalCode,
          city: p.city, phone: p.phone, website: p.website, siteStatus: p.presence.siteStatus ?? "aucun", siteIssues: [], lat: p.lat ?? 0, lng: p.lng ?? 0, distanceKm: 0, sourceLabel: "Bêta — commerce fictif",
        }))
    : [];
  const run = Date.now().toString(36).slice(-6);
  const batch = buildArrival(plan, run, existing);
  // Par ville (la zone de recherche), puis par paquets de 300 comme une vraie recherche.
  const byZone = new Map<string, Business[]>();
  for (const b of batch.list) byZone.set(b.city, [...(byZone.get(b.city) ?? []), b]);
  let saved = 0;
  let overLimit = 0;
  let usable = 0;
  let limitMessage: string | null = null;
  for (const [zone, list] of byZone) {
    for (let i = 0; i < list.length; i += 300) {
      const chunk = list.slice(i, i + 300);
      usable += chunk.filter((b) => b.phone).length;
      const out = await saveSearchResults(chunk, zone);
      saved += out.added;
      overLimit += out.skipped;
      if (out.limit) limitMessage = out.limit;
    }
  }
  const after = await billingView(repo, session);
  const consumed = before.balance.prospect.total - after.balance.prospect.total;
  const report: ArrivalReport = {
    run,
    found: batch.list.length,
    made: batch.made,
    byCity: batch.byCity,
    byTrade: batch.byTrade,
    rejected: batch.list.length - usable,
    saved,
    duplicates: usable - saved - overLimit,
    overLimit,
    balanceBefore: before.balance.prospect.total,
    balanceAfter: after.balance.prospect.total,
    consumed,
    limitMessage,
    coherent: consumed === saved,
    ms: Date.now() - started,
  };
  const { error } = await access.db.rpc("beta_log", { p_owner: session.ownerId, p_kind: "prospects", p_detail: report });
  if (error) console.error("[beta] journal", error.message);
  revalidatePath("/app", "layout");
  return report;
}
