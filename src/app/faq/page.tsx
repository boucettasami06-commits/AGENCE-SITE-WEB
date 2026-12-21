import type { Metadata } from "next";
import Link from "next/link";
import { FaqCenter } from "@/components/faq/FaqCenter";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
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
    <div className="dv-cosmos mg-page">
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
            Découvrez comment Websolt vous accompagne pour trouver des clients, structurer votre prospection et développer votre activité commerciale.
          </p>
        </section>

        <h2 className="sr-only">Questions fréquentes</h2>
        <FaqCenter />

        <section className="relative isolate mx-auto mt-20 max-w-4xl overflow-hidden rounded-[2rem] px-6 py-14 text-center ring-1 ring-[#7fb0ff]/25 sm:px-12" data-faq-contact>
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_50%_0%,rgb(61_123_240/0.45),transparent_60%),linear-gradient(180deg,#141d4d,#0a0f2c)]" />
          <div aria-hidden className="absolute -top-24 left-1/2 -z-10 h-48 w-[70%] -translate-x-1/2 rounded-full bg-[#7fb0ff]/25 blur-3xl" />
          <h2 className="text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">Vous avez encore des questions ?</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-white/72">
            Notre objectif est de vous donner les moyens de développer votre activité sereinement. Si vous ne trouvez pas votre réponse, contactez notre équipe.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {contact && (
              <a href={`mailto:${contact}?subject=${encodeURIComponent("Question sur Websolt")}`} className="inline-flex items-center gap-2 rounded-full bg-[#fff] px-7 py-3.5 font-semibold text-[#141d4d] shadow-[0_12px_40px_-10px_rgb(127_176_255/0.9)] transition hover:-translate-y-0.5 hover:bg-[#dfe8ff]" data-contact>
                Contacter notre équipe <span aria-hidden>→</span>
              </a>
            )}
            <a href="/demarrer" className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold transition hover:-translate-y-0.5 ${contact ? "text-white ring-1 ring-white/30 hover:bg-[rgb(255_255_255/0.1)]" : "bg-[#fff] text-[#141d4d] hover:bg-[#dfe8ff]"}`}>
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
