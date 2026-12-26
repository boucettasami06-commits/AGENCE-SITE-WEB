import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { TERMS, TERMS_DRAFT, TERMS_VERSION } from "@/lib/legal/terms";

export const metadata: Metadata = {
  title: "Conditions générales – Websolt",
  description: "Conditions générales d'utilisation et de vente de Websolt : offres, crédits, disponibilité des prospects, sources de données.",
  alternates: { canonical: "/conditions" },
  robots: TERMS_DRAFT ? { index: false, follow: true } : undefined,
};

export default function TermsPage() {
  return (
    <div className="ws-d mg-page">
      <header className="mg-top">
        <Logo className="h-7" />
        <nav className="flex items-center gap-2">
          <Link href="/" className="mg-btn mg-btn-ghost mg-hide-s">Accueil</Link>
          <Link href="/offres" className="mg-btn mg-btn-ghost mg-hide-s">Offres</Link>
          <Link href="/connexion" className="mg-btn mg-btn-ghost">Connexion</Link>
        </nav>
      </header>

      <main className="ws-inverse w-full flex-1 px-[var(--marge)] pb-24">
        <section className="max-w-5xl pt-10 pb-10 sm:pt-16">
          <p className="mg-eyebrow"><span aria-hidden /> Conditions générales</p>
          <h1 className="text-white">Conditions générales d&apos;utilisation et de vente</h1>
          <p className="mt-3 text-sm text-white/60">Version {TERMS_VERSION}</p>
          {TERMS_DRAFT && (
            <p className="mt-5 max-w-2xl border-l-4 border-ciel pl-4 text-[15px] leading-relaxed text-white/80" data-projet>
              Version de travail, pas encore en vigueur : ces conditions s&apos;appliqueront à l&apos;ouverture des abonnements, après validation juridique. Aucune souscription n&apos;est possible d&apos;ici là.
            </p>
          )}
          <nav aria-label="Sommaire" className="mt-6">
            <ol className="list-decimal gap-x-10 space-y-1.5 pl-5 text-[17px] text-white/85 sm:columns-2">
              {TERMS.map((a) => (
                <li key={a.id}><a href={`#${a.id}`} className="underline-offset-4 hover:underline">{a.title}</a></li>
              ))}
            </ol>
          </nav>
        </section>

        <div className="text-[17px] leading-relaxed text-white/85">
          {TERMS.map((a, i) => (
            <section key={a.id} id={a.id} className="scroll-mt-8 border-t border-white pt-4 pb-12 lg:grid lg:grid-cols-12 lg:gap-x-6" data-article={a.id}>
              <h2 className="mb-4 text-2xl leading-tight font-semibold tracking-[-0.03em] text-white lg:col-span-4 lg:mb-0">{i + 1}. {a.title}</h2>
              <div className="max-w-2xl [&>:first-child]:mt-0 lg:col-span-8">
              {a.paragraphs.map((p) => <p key={p} className="mt-3">{p}</p>)}
              {a.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  {a.list.map((x) => <li key={x}>{x}</li>)}
                </ul>
              )}
              {TERMS_DRAFT && a.review && (
                <p className="mt-3 text-xs text-white/70" data-a-valider>À valider par un juriste : {a.review}</p>
              )}
              </div>
            </section>
          ))}
        </div>
      </main>

      <footer className="mg-foot">
        <Link href="/" className="underline-offset-4 hover:underline">Accueil</Link> · <Link href="/offres" className="underline-offset-4 hover:underline">Offres</Link> · <Link href="/faq" className="underline-offset-4 hover:underline">Questions fréquentes</Link>
      </footer>
    </div>
  );
}
