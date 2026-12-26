import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false } };

/** Adresse qui n'existe pas (ou plus). */
export default function NotFound() {
  return (
    <main className="dv-clean dv-public grid min-h-screen place-items-center px-5 py-16 font-ui text-encre" data-page-introuvable>
      <div className="max-w-md text-center">
        <Link href="/" aria-label="Websolt" className="inline-block"><Logo light={false} className="h-7" /></Link>
        <p className="mt-10 text-sm font-medium text-encre-500">ERREUR 404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page introuvable</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-encre-600">Cette adresse n&apos;existe pas, ou la page a été déplacée.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-lg bg-cuivre px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95">Accueil de Websolt</Link>
          <Link href="/app" className="rounded-lg border border-encre/12 bg-white px-4 py-2.5 text-sm font-semibold text-encre transition hover:bg-encre/4">Mon espace</Link>
        </div>
      </div>
    </main>
  );
}
