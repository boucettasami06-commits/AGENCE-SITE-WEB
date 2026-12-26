import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/app/CrmUi";
import { OfferCards, OfferTable } from "@/components/billing/OfferCards";
import { activePromo } from "@/lib/billing/promo";
import { billingView, offersFor, publicPlans } from "@/lib/billing/server";
import { getRepo } from "@/lib/session";
import { btn } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Abonnement" };

/** Les offres, dans l'espace de travail : mêmes offres, mêmes prix et mêmes règles d'ouverture que la page publique /offres. */
export default async function SubscriptionPage() {
  const { session, repo } = await getRepo();
  const [all, view] = await Promise.all([publicPlans(), billingView(repo, session).catch(() => null)]);
  const { plans, ready } = offersFor(all, session);
  const current = view?.enforced && view.subscribed ? view.plan : null;
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Abonnement" sub={current ? `Votre offre actuelle : ${current.name}.` : "Des crédits prospects, des générations de sites et les outils pour suivre vos ventes."}>
        <Link href="/app/credits" className={btn.ghost}>Voir mes crédits</Link>
      </PageHead>
      {!ready && (
        <p className="mt-5 rounded-xl border border-encre/10 bg-white px-4 py-3 text-sm text-encre/75" data-offres-fermees>
          {session.demo ? "Espace de démonstration : aucune offre n'est nécessaire et aucun crédit n'est décompté." : "Les abonnements ouvrent prochainement : rien n'est facturé ni décompté pour le moment."}
        </p>
      )}
      <div className="mt-9"><OfferCards plans={plans} ready={ready} promo={activePromo()} demoHref={null} /></div>
      <h2 className="mt-12 mb-4 font-display text-xl text-encre">Comparer les offres</h2>
      <OfferTable plans={plans} />
      <p className="mt-6 text-sm text-encre/60">
        Prix toutes taxes comprises. Résiliable à tout moment, effet à la fin du mois en cours. <Link href="/conditions#credits" className="underline underline-offset-4 hover:text-encre">Conditions d&apos;utilisation des crédits</Link>
      </p>
    </div>
  );
}
