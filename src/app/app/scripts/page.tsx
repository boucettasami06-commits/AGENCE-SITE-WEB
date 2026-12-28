import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/app/CrmUi";
import { SalesScripts } from "@/components/app/SalesScripts";
import { ScriptLibrary } from "@/components/studio/ScriptLibrary";
import { ScriptsTeaser } from "@/components/studio/ScriptsTeaser";
import { btn } from "@/components/ui/styles";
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
  if (access !== "ouvert") {
    const soon = access === "bientot";
    const v = soon ? null : await billingView(repo, session).catch(() => null);
    return (
      <div className="px-4 py-6 sm:px-8 sm:py-8">
        <PageHead title={FEATURES.scripts.label} />
        <ScriptsTeaser mode={soon ? "bientot" : "offre"}>
          {soon ? (
            <h2 className="font-display text-3xl text-encre sm:text-4xl">Bientôt disponible</h2>
          ) : (
            <h2 className="font-display text-2xl text-encre sm:text-3xl"><span aria-hidden>🔒 </span>Réservé aux offres Pro et Business</h2>
          )}
          <p className="mt-3 leading-relaxed text-encre/85">{FEATURES.scripts.what}</p>
          {!soon && <>{v?.subscribed && <p className="mt-3 text-sm text-encre/70">Votre offre actuelle : {v.plan.name}.</p>}<Link href="/offres" className={`${btn.copper} mt-5`}>{v?.subscribed ? "Changer d'offre" : "Voir les offres"}</Link></>}
        </ScriptsTeaser>
      </div>
    );
  }
  const [items, team] = await Promise.all([scriptLibrary(), repo.getTeam().catch(() => null)]);
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Scripts commerciaux" sub="Entraînez-vous sur des mises en situation, puis adaptez-les avec vos mots. Aucun script ne garantit un résultat." />
      <ScriptLibrary items={items}><SalesScripts caller={team?.members.find((m) => m.userId === session.ownerId)?.name ?? ""} texts={{ DEFAULT_SCRIPTS, METHODS, OBJECTIONS, SITUATIONS, TIMING }} /></ScriptLibrary>
    </div>
  );
}
