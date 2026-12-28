import type { Metadata } from "next";
import { PageHead } from "@/components/app/CrmUi";
import { SalesScripts } from "@/components/app/SalesScripts";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Scripts et méthodes" };

export default async function ScriptsPage() {
  const { session, repo } = await getRepo();
  const team = await repo.getTeam().catch(() => null);
  const me = team?.members.find((m) => m.userId === session.ownerId)?.name ?? "";
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Scripts et méthodes" sub="Quoi dire selon le domaine du commerce, comment répondre, comment conclure." />
      <div className="mt-6"><SalesScripts caller={me} /></div>
    </div>
  );
}
