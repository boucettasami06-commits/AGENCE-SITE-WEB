import type { Metadata } from "next";
import Link from "next/link";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { Logo } from "@/components/ui/Logo";
import { billingEnabled, offersFor, publicPlans } from "@/lib/billing/server";
import { getSession } from "@/lib/session";
import { OfferCards, OfferTable } from "@/components/billing/OfferCards";
import { activePromo } from "@/lib/billing/promo";

export const metadata: Metadata = {
  title: "Offres Websolt",
  description: "Les offres Websolt : jetons pour générer des sites, crédits CRM pour importer des prospects et fonctionnalités de chaque formule.",
  alternates: { canonical: "/offres" },
  // Tant que les offres ne sont pas ouvertes, la page n'est pas proposée aux moteurs de recherche.
  robots: billingEnabled() ? undefined : { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  // Compte de test connecté : les offres sont « achetables » par le paiement simulé.
  const { plans, ready } = offersFor(await publicPlans(), await getSession().catch(() => null));
  return (
    <div className="dv-cosmos mg-page">
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <header className="mg-top">
        <Logo light />
        <nav className="flex items-center gap-2">
          <Link href="/" className="mg-btn mg-btn-ghost mg-hide-s">Accueil</Link>
          <Link href="/faq" className="mg-btn mg-btn-ghost mg-hide-s">FAQ</Link>
          <Link href="/connexion" className="mg-btn mg-btn-ghost">Connexion</Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 sm:px-8">
        <section className="mx-auto max-w-3xl pt-10 pb-10 text-center sm:pt-16">
          <p className="mg-eyebrow"><span aria-hidden /> Offres</p>
          <h1 className="text-[clamp(2.1rem,5.4vw,3.4rem)] leading-[1.05] font-bold tracking-[-0.035em] text-balance text-white">
            Une offre pour chaque rythme de prospection.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/72">
            Vous cherchez vos prospects librement, vous importez ceux que vous voulez et vous leur créez un site.
          </p>
          {!ready && (
            <p className="mx-auto mt-5 inline-block rounded-full bg-white/10 px-4 py-1.5 text-sm text-white/85 ring-1 ring-white/20" data-offres-fermees>
              Les abonnements ouvrent prochainement. En attendant, découvrez Websolt avec l&apos;espace de démonstration.
            </p>
          )}
        </section>

        <OfferCards plans={plans} ready={ready} promo={activePromo()} />

        <h2 className="mt-14 mb-4 text-center text-2xl font-semibold text-white">Comparer les offres</h2>
        <OfferTable plans={plans} promo={activePromo()} />

        <p className="mt-8 text-center text-sm text-white/60">
          Prix toutes taxes comprises. Un jeton sert à générer un site, un crédit CRM à importer un nouveau prospect ; les soldes inclus reviennent à leur niveau de départ chaque mois et les packs achetés s&apos;y ajoutent. Résiliable à tout moment, effet à la fin du mois en cours.{" "}
          <Link href="/conditions#credits" className="underline underline-offset-4 hover:text-white">Conditions d&apos;utilisation des crédits</Link>
        </p>
        <p className="mt-4 text-center">
          <Link href="/demo" className="mg-btn mg-btn-ghost">Explorer la démo gratuite</Link>
        </p>
      </main>

      <footer className="mg-foot">
        <Link href="/" className="underline-offset-4 hover:underline">Accueil</Link> · <Link href="/faq" className="underline-offset-4 hover:underline">Questions fréquentes</Link> · <Link href="/conditions" className="underline-offset-4 hover:underline">Conditions générales</Link> · <Link href="/confidentialite" className="underline-offset-4 hover:underline">Confidentialité</Link> · <Link href="/mentions-legales" className="underline-offset-4 hover:underline">Mentions légales</Link>
      </footer>
    </div>
  );
}
