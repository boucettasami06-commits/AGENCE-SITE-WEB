import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false } };

/** Adresse qui n'existe pas (ou plus). */
export default function NotFound() {
  return (
    <main className="dv-night grid min-h-screen place-items-center px-5 py-16 text-white" data-page-introuvable>
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold tracking-widest text-white/50">ERREUR 404</p>
        <h1 className="mt-2 font-display text-4xl">Page introuvable</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-white/70">Cette adresse n&apos;existe pas, ou la page a été déplacée.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-full bg-[#3b82f6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2563eb]">Accueil de Websolt</Link>
          <Link href="/app" className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">Mon espace</Link>
        </div>
      </div>
    </main>
  );
}
