import { redirect } from "next/navigation";
import { discoveryLocked } from "@/lib/billing/server";
import { getSession } from "@/lib/session";

/** Accueil de l'outil : l'explorateur pour un compte en découverte (juste inscrit, sans abonnement), sinon le tableau de bord. */
export default async function AppHome() {
  const session = await getSession();
  redirect(session && (await discoveryLocked(session)) ? "/app/explorer" : "/app/tableau");
}
