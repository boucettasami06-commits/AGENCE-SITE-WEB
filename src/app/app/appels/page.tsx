import type { Metadata } from "next";
import { CallDesk } from "@/components/app/CallDesk";
import { crmData } from "@/lib/crm-data";
import { DEFAULT_SCRIPTS } from "@/lib/crm-scripts";
import { scriptsAccess } from "@/lib/studio/db";

export const metadata: Metadata = { title: "Appels" };

export default async function CallsPage({ searchParams }: PageProps<"/app/appels">) {
  const [{ mine, caller }, sp] = await Promise.all([crmData(), searchParams]);
  // Bibliothèque ouverte : les textes suivent l'offre (Pro et Business). Avant son ouverture, la page garde son fonctionnement actuel.
  const scripts = (await scriptsAccess()) === "offre" ? null : DEFAULT_SCRIPTS;
  const id = typeof sp.p === "string" && mine.some((p) => p.id === sp.p) ? sp.p : null;
  return <CallDesk prospects={mine} caller={caller} initialId={id} scripts={scripts} />;
}
