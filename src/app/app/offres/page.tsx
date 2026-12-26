import type { Metadata } from "next";
import Link from "next/link";
import { OfferCards, OfferTable } from "@/components/billing/OfferCards";
import { PageHead, Panel } from "@/components/app/CrmUi";
import { btn } from "@/components/ui/styles";
import { billingView, offersFor, publicPlans } from "@/lib/billing/server";
import { activePromo } from "@/lib/billing/promo";
import { priceLabel } from "@/lib/billing/plans";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Abonnement" };

const STATE = { active: "Actif", trialing: "En essai", past_due: "Paiement en retard", canceled: "Résilié", expired: "Expiré" } as const;
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/** L'abonnement dans l'espace de travail : offre en cours, puis les mêmes offres et le même parcours de paiement que la page publique. */
export default async function SubscriptionPage() {
  const { session, repo } = await getRepo();
  const [view, list] = await Promise.all([billingView(repo, session), publicPlans()]);
  const { plans, ready } = offersFor(list, session);
  const sub = view.data.subscription;
  return (
    <div className="space-y-5 px-4 py-5 sm:px-6 lg:px-7 lg:py-6" data-abonnement>
      <PageHead title="Abonnement" sub="Votre offre et ce qu'elle comprend.">
        <Link href="/app/credits" className={btn.ghost}>Crédits et consommation</Link>
      </PageHead>
      <Panel title="Votre offre">
        {view.enforced ? (
          <dl className="grid gap-4 text-sm sm:grid-cols-4" data-offre-actuelle>
            <div><dt className="text-encre/60">Offre</dt><dd className="mt-0.5 text-lg font-semibold">{view.subscribed ? view.plan.name : "Aucune"}</dd></div>
            <div><dt className="text-encre/60">Statut</dt><dd className="mt-0.5 font-medium">{sub ? `${STATE[sub.status]}${sub.cancelAtPeriodEnd ? ", s'arrête à l'échéance" : ""}` : "Sans abonnement"}</dd></div>
            <div><dt className="text-encre/60">Prix mensuel TTC</dt><dd className="mt-0.5 font-medium">{view.subscribed ? priceLabel(view.plan.priceCents, view.plan.currency) : "—"}</dd></div>
            <div><dt className="text-encre/60">{sub?.cancelAtPeriodEnd ? "Fin" : "Renouvellement"}</dt><dd className="mt-0.5 font-medium">{view.renewal ? day(view.renewal) : "—"}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-encre/70" data-offre-actuelle>{session.demo ? "Vous êtes dans l'espace de démonstration : toutes les pages y sont ouvertes, sans abonnement." : "Les abonnements ne sont pas encore lancés : votre accès n'est pas limité pour le moment."}</p>
        )}
      </Panel>
      <div className="mx-auto max-w-5xl pt-3"><OfferCards plans={plans} ready={ready} promo={activePromo()} /></div>
      <h2 className="pt-4 font-semibold">Comparer les offres</h2>
      <OfferTable plans={plans} />
      <p className="text-sm text-encre/60">Prix toutes taxes comprises. Résiliable à tout moment, effet à la fin du mois en cours. <Link href="/conditions#credits" className="underline underline-offset-4 hover:text-encre">Conditions d&apos;utilisation des crédits</Link></p>
    </div>
  );
}
