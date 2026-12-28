import type { Metadata } from "next";
import { PageHead } from "@/components/app/CrmUi";
import { SalesScripts } from "@/components/app/SalesScripts";
import { LockedFeature } from "@/components/billing/LockedFeature";
import { ScriptLibrary } from "@/components/studio/ScriptLibrary";
import { FEATURES } from "@/lib/billing/plans";
import { billingView } from "@/lib/billing/server";
import { DEFAULT_SCRIPTS } from "@/lib/crm-scripts";
import { METHODS, OBJECTIONS, SITUATIONS, TIMING } from "@/lib/sales-methods";
import { getRepo } from "@/lib/session";
import { scriptLibrary, scriptsAccess } from "@/lib/studio/db";

export const metadata: Metadata = { title: "Scripts commerciaux" };

/** Le droit est lu dans la base avant d'envoyer le moindre texte au navigateur. */
export default async function ScriptsPage() {
  const { session, repo } = await getRepo();
  const access = await scriptsAccess();
  if (access === "bientot")
    return (
      <div className="px-4 py-6 sm:px-8 sm:py-8" data-scripts-bientot>
        <PageHead title="Scripts commerciaux" />
        <section className="mt-6 max-w-2xl rounded-3xl border border-encre/10 bg-white p-6 sm:p-9">
          <h2 className="font-display text-3xl text-encre">Bientôt disponible</h2>
          <p className="mt-3 text-lg leading-relaxed text-encre/80">{FEATURES.scripts.what}</p>
          <p className="mt-3 text-encre/70">Réservé aux offres Pro et Business.</p>
        </section>
      </div>
    );
  if (access === "offre") {
    const v = await billingView(repo, session).catch(() => null);
    return <LockedFeature feature="scripts" label={FEATURES.scripts.label} what={FEATURES.scripts.what} plan={v?.plan.name ?? "Sans abonnement"} required="Pro" subscribed={Boolean(v?.subscribed)} />;
  }
  const [items, team] = await Promise.all([scriptLibrary(), repo.getTeam().catch(() => null)]);
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Scripts commerciaux" sub="Entraînez-vous sur des mises en situation, puis adaptez-les avec vos mots. Aucun script ne garantit un résultat." />
      <ScriptLibrary items={items}><SalesScripts caller={team?.members.find((m) => m.userId === session.ownerId)?.name ?? ""} texts={{ DEFAULT_SCRIPTS, METHODS, OBJECTIONS, SITUATIONS, TIMING }} /></ScriptLibrary>
    </div>
  );
}
