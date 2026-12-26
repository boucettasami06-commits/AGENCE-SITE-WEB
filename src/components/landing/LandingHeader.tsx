"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";

const pill = "inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-semibold transition";

/** Barre de navigation : transparente en haut de page, en verre dès qu'on défile. */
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
      className={`fixed inset-x-2 top-2 z-50 mx-auto max-w-6xl rounded-full transition-[background-color,box-shadow] duration-300 sm:top-3 ${
        scrolled ? "vr-verre" : ""
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Logo clair className="h-7 sm:h-8" />
        <nav className="hidden items-center gap-9 text-[15px] font-medium text-encre-700 md:flex">
          <a href="#parcours" className="transition hover:opacity-70">Produit</a>
          <Link href="/modeles" className="transition hover:opacity-70">Modèles</Link>
          <a href="#explorateur" className="transition hover:opacity-70">Explorateur</a>
          <a href="#questions" className="transition hover:opacity-70">Questions</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/connexion" className={`${pill} bg-white/80 text-encre ring-1 ring-encre/8 hover:bg-white`}>
            Connexion
          </Link>
          <a href="/demarrer" className={`${pill} max-sm:hidden bg-ciel text-white hover:bg-ciel-600`}>
            Essayer
          </a>
        </div>
      </div>
    </header>
  );
}
