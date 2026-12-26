import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { btn } from "@/components/ui/styles";
import { billingEnabled, offersFor, publicPlans } from "@/lib/billing/server";
import { getSession } from "@/lib/session";
import { OfferCards, OfferTable } from "@/components/billing/OfferCards";
import { activePromo } from "@/lib/billing/promo";

export const metadata: Metadata = {
  title: "Offres Websolt",
  description: "Les offres Websolt : crédits prospects, générations de sites et fonctionnalités incluses dans chaque formule.",
  alternates: { canonical: "/offres" },
  // Tant que les offres ne sont pas ouvertes, la page n'est pas proposée aux moteurs de recherche.
  robots: billingEnabled() ? undefined : { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  // Compte de test connecté : les offres sont « achetables » par le paiement simulé.
  const { plans, ready } = offersFor(await publicPlans(), await getSession().catch(() => null));
  return (
    <div className="dv-clean flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Logo light={false} className="h-7" />
        <nav className="flex items-center gap-2">
          <Link href="/" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-encre-600 transition hover:bg-encre/[0.05] hover:text-encre sm:block">Accueil</Link>
          <Link href="/faq" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-encre-600 transition hover:bg-encre/[0.05] hover:text-encre sm:block">FAQ</Link>
          <Link href="/connexion" className={btn.ghost}>Connexion</Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 sm:px-8">
        <section className="mx-auto max-w-3xl pt-10 pb-10 text-center sm:pt-16">
          <h1 className="!text-[clamp(1.9rem,1.3rem+2.4vw,2.9rem)] text-balance text-encre">
            Une offre pour chaque rythme de prospection.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-encre-600">
            Chaque offre comprend des crédits prospects, des générations de sites et les outils pour suivre vos ventes.
          </p>
          {!ready && (
            <p className="mx-auto mt-5 inline-block rounded-lg bg-encre/[0.05] px-4 py-1.5 text-sm text-encre-600 ring-1 ring-encre/12" data-offres-fermees>
              Les abonnements ouvrent prochainement. En attendant, découvrez Websolt avec l&apos;espace de démonstration.
            </p>
          )}
        </section>

        <OfferCards plans={plans} ready={ready} promo={activePromo()} />

        <h2 className="mt-14 mb-4 text-center text-2xl font-semibold text-encre">Comparer les offres</h2>
        <OfferTable plans={plans} />

        <p className="mt-8 text-center text-sm text-encre-500">
          Prix toutes taxes comprises. Un crédit de génération correspond à l&apos;utilisation d&apos;un de nos modèles pour créer un site. Résiliable à tout moment, effet à la fin du mois en cours.{" "}
          <Link href="/conditions#credits" className="underline underline-offset-4 hover:text-encre">Conditions d&apos;utilisation des crédits</Link>
        </p>
        <p className="mt-4 text-center">
          <Link href="/demo" className={btn.ghost}>Explorer la démo gratuite</Link>
        </p>
      </main>

      <footer className="border-t border-encre/8 px-5 py-6 text-center text-[13px] text-encre-500">
        <Link href="/" className="underline-offset-4 hover:underline">Accueil</Link> · <Link href="/faq" className="underline-offset-4 hover:underline">Questions fréquentes</Link> · <Link href="/conditions" className="underline-offset-4 hover:underline">Conditions générales</Link> · <Link href="/confidentialite" className="underline-offset-4 hover:underline">Confidentialité</Link> · <Link href="/mentions-legales" className="underline-offset-4 hover:underline">Mentions légales</Link>
      </footer>
    </div>
  );
}
