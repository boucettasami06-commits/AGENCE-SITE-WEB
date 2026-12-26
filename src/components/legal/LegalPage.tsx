import Link from "next/link";
import type { ReactNode } from "react";
import { PublicHeader } from "@/components/landing/PublicHeader";
import { LEGAL_DRAFT, LEGAL_VERSION, type LegalSection } from "@/lib/legal/pages";

/** Gabarit des pages légales : même habillage que les conditions générales. */
export function LegalPage({ eyebrow, title, sections, intro }: { eyebrow: string; title: string; sections: LegalSection[]; intro?: ReactNode }) {
  return (
    <div className="dv-clean dv-public flex min-h-dvh flex-col">
      <PublicHeader links={[{ href: "/", label: "Accueil" }, { href: "/offres", label: "Offres" }]} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-20 sm:px-8">
        <section className="pt-10 pb-6 sm:pt-16">
          <p className="mb-3 text-sm font-medium text-cuivre-800">{eyebrow}</p>
          <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-encre">{title}</h1>
          <p className="mt-3 text-sm text-encre-500">Version du {new Date(LEGAL_VERSION).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
          {LEGAL_DRAFT && (
            <p className="mt-5 rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-800 ring-1 ring-amber-600/20" data-projet>
              Version de travail, en cours de relecture juridique : elle décrit le fonctionnement actuel de Websolt et sera complétée avant l&apos;ouverture des abonnements.
            </p>
          )}
          {intro}
        </section>
        <div className="space-y-8 text-[15px] leading-relaxed text-encre-600">
          {sections.map((a, i) => (
            <section key={a.id} id={a.id} className="scroll-mt-24" data-article={a.id}>
              <h2 className="text-xl font-semibold text-encre">{i + 1}. {a.title}</h2>
              {a.paragraphs.map((p) => <p key={p} className="mt-3">{p}</p>)}
            </section>
          ))}
        </div>
        <p className="mt-14 text-sm text-encre-500">
          <Link href="/conditions" className="underline-offset-4 hover:underline">Conditions générales</Link> · <Link href="/confidentialite" className="underline-offset-4 hover:underline">Confidentialité</Link> · <Link href="/cookies" className="underline-offset-4 hover:underline">Cookies</Link> · <Link href="/mentions-legales" className="underline-offset-4 hover:underline">Mentions légales</Link>
        </p>
      </main>
    </div>
  );
}
