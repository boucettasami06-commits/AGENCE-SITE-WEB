import Link from "next/link";
import type { ReactNode } from "react";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { Logo } from "@/components/ui/Logo";
import { LEGAL_DRAFT, LEGAL_VERSION, type LegalSection } from "@/lib/legal/pages";

/** Gabarit des pages légales : même habillage que les conditions générales. */
export function LegalPage({ eyebrow, title, sections, intro }: { eyebrow: string; title: string; sections: LegalSection[]; intro?: ReactNode }) {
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
          <p className="mg-eyebrow"><span aria-hidden /> {eyebrow}</p>
          <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-bold tracking-[-0.03em] text-white">{title}</h1>
          <p className="mt-3 text-sm text-white/60">Version du {new Date(LEGAL_VERSION).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
          {LEGAL_DRAFT && (
            <p className="mt-5 rounded-2xl bg-amber-400/10 px-4 py-3 text-sm leading-relaxed text-amber-100 ring-1 ring-amber-300/30" data-projet>
              Version de travail, en cours de relecture juridique : elle décrit le fonctionnement actuel de Websolt et sera complétée avant l&apos;ouverture des abonnements.
            </p>
          )}
          {intro}
        </section>
        <div className="space-y-8 text-[15px] leading-relaxed text-white/80">
          {sections.map((a, i) => (
            <section key={a.id} id={a.id} className="scroll-mt-24" data-article={a.id}>
              <h2 className="text-xl font-semibold text-white">{i + 1}. {a.title}</h2>
              {a.paragraphs.map((p) => <p key={p} className="mt-3">{p}</p>)}
            </section>
          ))}
        </div>
        <p className="mt-14 text-sm text-white/55">
          <Link href="/conditions" className="underline-offset-4 hover:underline">Conditions générales</Link> · <Link href="/confidentialite" className="underline-offset-4 hover:underline">Confidentialité</Link> · <Link href="/cookies" className="underline-offset-4 hover:underline">Cookies</Link> · <Link href="/mentions-legales" className="underline-offset-4 hover:underline">Mentions légales</Link>
        </p>
      </main>
    </div>
  );
}
