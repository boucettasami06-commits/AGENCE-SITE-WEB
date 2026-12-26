import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { LEGAL_DRAFT, LEGAL_VERSION, type LegalSection } from "@/lib/legal/pages";

/** Gabarit des pages légales : même habillage que les conditions générales. */
export function LegalPage({ eyebrow, title, sections, intro }: { eyebrow: string; title: string; sections: LegalSection[]; intro?: ReactNode }) {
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
          <p className="mg-eyebrow"><span aria-hidden /> {eyebrow}</p>
          <h1 className="text-white">{title}</h1>
          <p className="mt-3 text-sm text-white/60">Version du {new Date(LEGAL_VERSION).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
          {LEGAL_DRAFT && (
            <p className="mt-5 max-w-2xl border-l-4 border-ciel pl-4 text-[15px] leading-relaxed text-white/80" data-projet>
              Version de travail, en cours de relecture juridique : elle décrit le fonctionnement actuel de Websolt et sera complétée avant l&apos;ouverture des abonnements.
            </p>
          )}
          {intro}
        </section>
        <div className="text-[17px] leading-relaxed text-white/85">
          {sections.map((a, i) => (
            <section key={a.id} id={a.id} className="scroll-mt-8 border-t border-white pt-4 pb-12 lg:grid lg:grid-cols-12 lg:gap-x-6" data-article={a.id}>
              <h2 className="mb-4 text-2xl leading-tight font-semibold tracking-[-0.03em] text-white lg:col-span-4 lg:mb-0">{i + 1}. {a.title}</h2>
              <div className="max-w-2xl [&>:first-child]:mt-0 lg:col-span-8">
              {a.paragraphs.map((p) => <p key={p} className="mt-3">{p}</p>)}
              </div>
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
