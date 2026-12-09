"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";

const pill = "inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-semibold transition";

/** Barre de navigation : transparente sur le ciel, blanche dès qu'on défile. */
export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        scrolled ? "bg-white/90 shadow-[0_1px_0_rgb(38_51_122/0.08)] backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Logo light={!scrolled} />
        <nav className={`hidden items-center gap-9 text-[15px] font-medium transition-colors md:flex ${scrolled ? "text-nuit/80" : "text-white/80"}`}>
          <a href="#parcours" className="transition hover:opacity-70">Produit</a>
          <a href="#exemples" className="transition hover:opacity-70">Modèles</a>
          <a href="#explorateur" className="transition hover:opacity-70">Explorateur</a>
          <a href="#questions" className="transition hover:opacity-70">Questions</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/connexion" className={`${pill} bg-white/85 text-ciel-700 ring-1 ring-ciel-100 hover:bg-white`}>
            Connexion
          </Link>
          <a href="/demarrer" className={`${pill} hidden bg-ciel text-white ring-1 ring-white/50 hover:bg-ciel-600 sm:inline-flex`}>
            Essayer
          </a>
        </div>
      </div>
    </header>
  );
}
