import { redirect } from "next/navigation";
import { hasFeature } from "@/lib/billing/plans";
import { billingView, discoveryLocked } from "@/lib/billing/server";
import { getRepo } from "@/lib/session";

/**
 * Accueil de l'outil : l'explorateur pour un compte en découverte (juste inscrit, sans abonnement) ; sinon les objectifs,
 * ou « Aujourd'hui » quand l'offre ne comprend pas le plan d'action (on n'accueille jamais sur une page fermée).
 */
export default async function AppHome() {
  const { session, repo } = await getRepo();
  if (await discoveryLocked(session)) redirect("/app/explorer");
  const view = await billingView(repo, session).catch(() => null);
  redirect(view?.enforced && !hasFeature(view.plan, "business_plan") ? "/app/aujourdhui" : "/app/objectifs");
}
