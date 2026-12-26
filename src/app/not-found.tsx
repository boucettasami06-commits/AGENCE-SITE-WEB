import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false } };

/** Adresse qui n'existe pas (ou plus). */
export default function NotFound() {
  return (
    <main className="ws-d flex min-h-dvh flex-col bg-ivoire px-[var(--marge)] py-5 font-ui text-encre" data-page-introuvable>
      <Logo className="h-7" />
      <p className="mt-auto pt-16 text-lg font-semibold tracking-[-0.02em]">ERREUR 404</p>
      <h1 className="ws-libre mt-3 text-[clamp(3.25rem,13vw,13rem)] leading-[0.86] font-semibold tracking-[-0.06em]">Page introuvable</h1>
      <div className="mt-8 mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-6 border-t border-encre pt-5">
        <p className="max-w-md text-xl leading-snug">Cette adresse n&apos;existe pas, ou la page a été déplacée.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="bg-cuivre px-6 py-3 text-base font-semibold text-[#fff] transition-colors hover:bg-encre">Accueil de Websolt</Link>
          <Link href="/app" className="border border-encre px-6 py-3 text-base font-semibold text-encre transition-colors hover:bg-encre hover:text-ivoire">Mon espace</Link>
        </div>
      </div>
    </main>
  );
}
