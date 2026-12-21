import type { Metadata } from "next";
import Link from "next/link";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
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
    <div className="dv-cosmos mg-page">
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <header className="mg-top">
        <Logo light />
        <nav className="flex items-center gap-2">
          <Link href="/" className="mg-btn mg-btn-ghost mg-hide-s">Accueil</Link>
          <Link href="/offres" className="mg-btn mg-btn-ghost mg-hide-s">Offres</Link>
          <Link href="/connexion" className="mg-btn mg-btn-ghost">Connexion</Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-20 sm:px-8">
        <section className="pt-10 pb-6 sm:pt-16">
          <p className="mg-eyebrow"><span aria-hidden /> Conditions générales</p>
          <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-bold tracking-[-0.03em] text-white">Conditions générales d&apos;utilisation et de vente</h1>
          <p className="mt-3 text-sm text-white/60">Version {TERMS_VERSION}</p>
          {TERMS_DRAFT && (
            <p className="mt-5 rounded-2xl bg-amber-400/10 px-4 py-3 text-sm leading-relaxed text-amber-100 ring-1 ring-amber-300/30" data-projet>
              Version de travail, pas encore en vigueur : ces conditions s&apos;appliqueront à l&apos;ouverture des abonnements, après validation juridique. Aucune souscription n&apos;est possible d&apos;ici là.
            </p>
          )}
          <nav aria-label="Sommaire" className="mt-6">
            <ol className="list-decimal space-y-1 pl-5 text-sm text-white/75">
              {TERMS.map((a) => (
                <li key={a.id}><a href={`#${a.id}`} className="underline-offset-4 hover:underline">{a.title}</a></li>
              ))}
            </ol>
          </nav>
        </section>

        <div className="space-y-8 text-[15px] leading-relaxed text-white/80">
          {TERMS.map((a, i) => (
            <section key={a.id} id={a.id} className="scroll-mt-24" data-article={a.id}>
              <h2 className="text-xl font-semibold text-white">{i + 1}. {a.title}</h2>
              {a.paragraphs.map((p) => <p key={p} className="mt-3">{p}</p>)}
              {a.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  {a.list.map((x) => <li key={x}>{x}</li>)}
                </ul>
              )}
              {TERMS_DRAFT && a.review && (
                <p className="mt-3 text-xs text-amber-200/80" data-a-valider>À valider par un juriste : {a.review}</p>
              )}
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
