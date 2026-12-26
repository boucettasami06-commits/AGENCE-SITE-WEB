import type { Metadata } from "next";
import Link from "next/link";
import { PublicFooter, PublicHeader } from "@/components/landing/PublicHeader";
import { TERMS, TERMS_DRAFT, TERMS_VERSION } from "@/lib/legal/terms";

export const metadata: Metadata = {
  title: "Conditions générales – Websolt",
  description: "Conditions générales d'utilisation et de vente de Websolt : offres, crédits, disponibilité des prospects, sources de données.",
  alternates: { canonical: "/conditions" },
  robots: TERMS_DRAFT ? { index: false, follow: true } : undefined,
};

export default function TermsPage() {
  return (
    <div className="dv-clean dv-public flex min-h-dvh flex-col">
      <PublicHeader links={[{ href: "/", label: "Accueil" }, { href: "/offres", label: "Offres" }]} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-20 sm:px-8">
        <section className="pt-10 pb-6 sm:pt-16">
          <p className="mb-3 text-sm font-medium text-cuivre-800">Conditions générales</p>
          <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-encre">Conditions générales d&apos;utilisation et de vente</h1>
          <p className="mt-3 text-sm text-encre-500">Version {TERMS_VERSION}</p>
          {TERMS_DRAFT && (
            <p className="mt-5 rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-800 ring-1 ring-amber-600/20" data-projet>
              Version de travail, pas encore en vigueur : ces conditions s&apos;appliqueront à l&apos;ouverture des abonnements, après validation juridique. Aucune souscription n&apos;est possible d&apos;ici là.
            </p>
          )}
          <nav aria-label="Sommaire" className="mt-6">
            <ol className="list-decimal space-y-1 pl-5 text-sm text-encre-600">
              {TERMS.map((a) => (
                <li key={a.id}><a href={`#${a.id}`} className="underline-offset-4 hover:underline">{a.title}</a></li>
              ))}
            </ol>
          </nav>
        </section>

        <div className="space-y-8 text-[15px] leading-relaxed text-encre-600">
          {TERMS.map((a, i) => (
            <section key={a.id} id={a.id} className="scroll-mt-24" data-article={a.id}>
              <h2 className="text-xl font-semibold text-encre">{i + 1}. {a.title}</h2>
              {a.paragraphs.map((p) => <p key={p} className="mt-3">{p}</p>)}
              {a.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  {a.list.map((x) => <li key={x}>{x}</li>)}
                </ul>
              )}
              {TERMS_DRAFT && a.review && (
                <p className="mt-3 text-xs text-amber-800" data-a-valider>À valider par un juriste : {a.review}</p>
              )}
            </section>
          ))}
        </div>
      </main>

      <PublicFooter>
        <Link href="/" className="underline-offset-4 hover:underline">Accueil</Link> · <Link href="/offres" className="underline-offset-4 hover:underline">Offres</Link> · <Link href="/faq" className="underline-offset-4 hover:underline">Questions fréquentes</Link>
      </PublicFooter>
    </div>
  );
}
