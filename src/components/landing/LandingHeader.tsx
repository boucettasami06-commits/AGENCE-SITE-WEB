"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";

const pill = "inline-flex items-center justify-center rounded-lg px-3.5 py-2 text-sm font-medium transition";

/** Barre de navigation : transparente en haut de page, graphite dès qu'on défile. */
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
        scrolled ? "border-b border-[#ffffff]/8 bg-[#0a0b0d]/85 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Logo />
        <nav className={`hidden items-center gap-7 text-sm font-medium transition-colors md:flex text-[#cfd3db]`}>
          <a href="#parcours" className="transition hover:text-[#fff]">Produit</a>
          <Link href="/modeles" className="transition hover:text-[#fff]">Modèles</Link>
          <a href="#explorateur" className="transition hover:text-[#fff]">Explorateur</a>
          <a href="#questions" className="transition hover:text-[#fff]">Questions</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/connexion" className={`${pill} text-[#eceef2] hover:bg-[#1b1d21]`}>
            Connexion
          </Link>
          <a href="/demarrer" className={`${pill} max-sm:hidden bg-[#eceef2] text-[#0a0b0d] hover:bg-[#cfd3db]`}>
            Essayer
          </a>
        </div>
      </div>
    </header>
  );
}
