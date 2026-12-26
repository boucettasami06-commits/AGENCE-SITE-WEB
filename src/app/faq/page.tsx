import type { Metadata } from "next";
import Link from "next/link";
import { FaqCenter } from "@/components/faq/FaqCenter";
import { PublicFooter, PublicHeader } from "@/components/landing/PublicHeader";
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
    <div className="dv-clean dv-public flex min-h-dvh flex-col">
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
      <PublicHeader links={[{ href: "/", label: "Accueil" }, { href: "/modeles", label: "Modèles" }]} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 sm:px-8">
        <section className="mx-auto max-w-3xl pt-10 pb-10 text-center sm:pt-16">
          <p className="mb-3 text-sm font-medium text-cuivre-800">Centre d&apos;aide</p>
          <h1 className="faq-rise text-[clamp(2.1rem,5.4vw,3.6rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-balance text-encre ">
            Toutes les réponses à vos questions.
          </h1>
          <p className="faq-rise mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-encre-600" style={{ animationDelay: "60ms" }}>
            Découvrez comment Websolt vous accompagne pour trouver des clients, structurer votre prospection et développer votre activité commerciale.
          </p>
        </section>

        <h2 className="sr-only">Questions fréquentes</h2>
        <FaqCenter />

        <section className="relative isolate mx-auto mt-20 max-w-4xl rounded-2xl border border-encre/10 bg-white px-6 py-14 text-center sm:px-12" data-faq-contact>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-encre sm:text-4xl">Vous avez encore des questions ?</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-encre-600">
            Notre objectif est de vous donner les moyens de développer votre activité sereinement. Si vous ne trouvez pas votre réponse, contactez notre équipe.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {contact && (
              <a href={`mailto:${contact}?subject=${encodeURIComponent("Question sur Websolt")}`} className="inline-flex items-center gap-2 rounded-lg bg-encre px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-encre-700" data-contact>
                Contacter notre équipe <span aria-hidden>→</span>
              </a>
            )}
            <a href="/demarrer" className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition ${contact ? "text-encre ring-1 ring-encre/12 hover:bg-encre/[0.05]" : "bg-encre text-white hover:bg-encre-700"}`}>
              Essayer Websolt gratuitement
            </a>
          </div>
        </section>
      </main>

      <PublicFooter>
        <Link href="/" className="underline-offset-4 hover:underline">Accueil</Link> · <Link href="/modeles" className="underline-offset-4 hover:underline">Modèles de sites</Link> · <a href="/demo" className="underline-offset-4 hover:underline">Démo</a>
      </PublicFooter>
    </div>
  );
}
