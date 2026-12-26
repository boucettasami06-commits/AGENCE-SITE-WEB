import type { Metadata } from "next";
import Link from "next/link";
import { FaqCenter } from "@/components/faq/FaqCenter";
import { Logo } from "@/components/ui/Logo";
import { config } from "@/lib/config";
import { FAQ_ITEMS } from "@/lib/faq";
import { appUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "FAQ Websolt – Prospection, CRM et vente de sites internet",
  description:
    "Toutes les réponses sur Websolt, le logiciel de prospection commerciale pour vendre des sites internet : trouver des commerces sans site, CRM pour freelance, objectifs de revenus, abonnement et confidentialité.",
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
  const contact = config.contactEmail;
  return (
    <div className="ws-d mg-page">
      {/* Données structurées : exactement les questions et réponses affichées sur la page. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${appUrl()}/faq#faq`,
            inLanguage: "fr-FR",
            mainEntity: FAQ_ITEMS.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <header className="mg-top">
        <Logo className="h-7" />
        <nav className="flex items-center gap-2">
          <Link href="/" className="mg-btn mg-btn-ghost mg-hide-s">Accueil</Link>
          <Link href="/modeles" className="mg-btn mg-btn-ghost mg-hide-s">Modèles</Link>
          <Link href="/connexion" className="mg-btn mg-btn-ghost">Connexion</Link>
        </nav>
      </header>

      <main className="ws-inverse w-full flex-1 px-[var(--marge)] pb-24">
        <section className="max-w-5xl pt-10 pb-12 sm:pt-16">
          <p className="faq-rise mg-eyebrow"><span aria-hidden /> Centre d&apos;aide</p>
          <h1 className="faq-rise text-white">
            Toutes les réponses à vos questions.
          </h1>
          <p className="faq-rise mt-6 max-w-2xl text-xl leading-snug text-white/80" style={{ animationDelay: "60ms" }}>
            Découvrez comment Websolt vous accompagne pour trouver des clients, structurer votre prospection et développer votre activité commerciale.
          </p>
        </section>

        <h2 className="sr-only">Questions fréquentes</h2>
        <FaqCenter />

        <section className="mt-24 bg-ciel px-6 py-10 sm:px-10 sm:py-14" data-faq-contact>
          <h2 className="text-4xl leading-none font-semibold text-[#fff] sm:text-6xl">Vous avez encore des questions ?</h2>
          <p className="mt-5 max-w-xl text-lg leading-snug text-[#fff]">
            Notre objectif est de vous donner les moyens de développer votre activité sereinement. Si vous ne trouvez pas votre réponse, contactez notre équipe.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {contact && (
              <a href={`mailto:${contact}?subject=${encodeURIComponent("Question sur Websolt")}`} className="inline-flex items-center gap-2 bg-ivoire px-7 py-3.5 font-semibold text-encre transition-colors hover:bg-encre hover:text-ivoire" data-contact>
                Contacter notre équipe <span aria-hidden>→</span>
              </a>
            )}
            <a href="/demarrer" className={`inline-flex items-center gap-2 px-7 py-3.5 font-semibold transition-colors hover:bg-encre hover:text-ivoire ${contact ? "text-[#fff] ring-1 ring-[#fff]" : "bg-ivoire text-encre"}`}>
              Essayer Websolt gratuitement
            </a>
          </div>
        </section>
      </main>

      <footer className="mg-foot">
        <Link href="/" className="underline-offset-4 hover:underline">Accueil</Link> · <Link href="/modeles" className="underline-offset-4 hover:underline">Modèles de sites</Link> · <a href="/demo" className="underline-offset-4 hover:underline">Démo</a>
      </footer>
    </div>
  );
}
