import type { Metadata } from "next";
import Link from "next/link";
import { HelpCenter } from "@/components/help/HelpCenter";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { Logo } from "@/components/ui/Logo";
import { config } from "@/lib/config";
import { helpItem, plain, POPULAR } from "@/lib/help";
import { appUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "FAQ Websolt – Prospection, CRM et vente de sites internet",
  description:
    "Toutes les réponses sur Websolt, le logiciel de prospection pour vendre des sites internet : recherche de commerces, création de sites, nom de domaine, devis, abonnement et dépannage.",
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    siteName: "Websolt",
    locale: "fr_FR",
    url: "/faq",
    title: "FAQ Websolt – Toutes les réponses à vos questions",
    description: "Comment Websolt vous aide à trouver des clients, structurer votre prospection et développer votre activité de vente de sites internet.",
  },
};

/** Centre d'aide public : les questions fréquentes, avec recherche et catégories. */
export default function FaqPage() {
  return (
    <div className="dv-cosmos mg-page">
      {/* Données structurées : les questions affichées à l'ouverture de la page. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${appUrl()}/faq#faq`,
            inLanguage: "fr-FR",
            mainEntity: POPULAR.flatMap((id) => helpItem(id) ?? []).map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: plain(it.a) } })),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <header className="mg-top">
        <Logo light />
        <nav className="flex items-center gap-2">
          <Link href="/" className="mg-btn mg-btn-ghost mg-hide-s">Accueil</Link>
          <Link href="/modeles" className="mg-btn mg-btn-ghost mg-hide-s">Modèles</Link>
          <Link href="/connexion" className="mg-btn mg-btn-ghost">Connexion</Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 sm:px-8">
        <section className="mx-auto max-w-3xl pt-10 pb-10 text-center sm:pt-16">
          <p className="faq-rise mg-eyebrow"><span aria-hidden /> Centre d&apos;aide</p>
          <h1 className="faq-rise text-[clamp(2.1rem,5.4vw,3.6rem)] leading-[1.04] font-bold tracking-[-0.035em] text-balance text-white [text-shadow:0_0_44px_rgb(120_160_255/0.4)]">
            Toutes les réponses à vos questions.
          </h1>
          <p className="faq-rise mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/72" style={{ animationDelay: "60ms" }}>
            Guides pas à pas, solutions aux problèmes courants et conseils : tapez votre question comme elle vous vient.
          </p>
        </section>

        <HelpCenter email={config.contactEmail} />
      </main>

      <footer className="mg-foot">
        <Link href="/" className="underline-offset-4 hover:underline">Accueil</Link> · <Link href="/modeles" className="underline-offset-4 hover:underline">Modèles de sites</Link> · <a href="/demo" className="underline-offset-4 hover:underline">Démo</a>
      </footer>
    </div>
  );
}
