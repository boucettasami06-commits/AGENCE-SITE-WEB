import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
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
    <div className="ws-d mg-page">
      <header className="mg-top">
        <Logo encre className="h-7" />
        <nav className="flex items-center gap-2">
          <Link href="/" className="mg-btn mg-btn-ghost mg-hide-s">Accueil</Link>
          <Link href="/faq" className="mg-btn mg-btn-ghost mg-hide-s">FAQ</Link>
          <Link href="/connexion" className="mg-btn mg-btn-ghost">Connexion</Link>
        </nav>
      </header>

      <main className="ws-inverse w-full flex-1 px-[var(--marge)] pb-20">
        <section className="max-w-5xl pt-10 pb-14 sm:pt-16">
          <p className="mg-eyebrow"><span aria-hidden /> Offres</p>
          <h1 className="text-white">
            Une offre pour chaque rythme de prospection.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/72">
            Chaque offre comprend des crédits prospects, des générations de sites et les outils pour suivre vos ventes.
          </p>
          {!ready && (
            <p className="mt-5 inline-block border-l-4 border-ciel pl-3 text-sm text-white/85" data-offres-fermees>
              Les abonnements ouvrent prochainement. En attendant, découvrez Websolt avec l&apos;espace de démonstration.
            </p>
          )}
        </section>

        <OfferCards plans={plans} ready={ready} promo={activePromo()} />

        <h2 className="mt-20 mb-6 text-4xl font-semibold text-white sm:text-5xl">Comparer les offres</h2>
        <OfferTable plans={plans} />

        <p className="mt-8 max-w-3xl text-sm text-white/60">
          Prix toutes taxes comprises. Un crédit de génération correspond à l&apos;utilisation d&apos;un de nos modèles pour créer un site. Résiliable à tout moment, effet à la fin du mois en cours.{" "}
          <Link href="/conditions#credits" className="underline underline-offset-4 hover:text-white">Conditions d&apos;utilisation des crédits</Link>
        </p>
        <p className="mt-6">
          <Link href="/demo" className="mg-btn mg-btn-ghost">Explorer la démo gratuite</Link>
        </p>
      </main>

      <footer className="mg-foot">
        <Link href="/" className="underline-offset-4 hover:underline">Accueil</Link> · <Link href="/faq" className="underline-offset-4 hover:underline">Questions fréquentes</Link> · <Link href="/conditions" className="underline-offset-4 hover:underline">Conditions générales</Link> · <Link href="/confidentialite" className="underline-offset-4 hover:underline">Confidentialité</Link> · <Link href="/mentions-legales" className="underline-offset-4 hover:underline">Mentions légales</Link>
      </footer>
    </div>
  );
}
