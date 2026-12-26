"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";

const btn = "inline-flex min-h-10 items-center justify-center rounded-[10px] px-4 text-sm font-semibold transition";

/** Barre de navigation : transparente sur le ciel, puis bandeau de nuit dès qu'on défile. */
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
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
        scrolled ? "border-b border-[#a3a9dc]/15 bg-[#080a16]/88 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Logo light />
        <nav className="hidden items-center gap-5 text-[15px] font-medium text-[#cdd1ec] md:flex lg:gap-8">
          <a href="#parcours" className="transition hover:text-white">Produit</a>
          <Link href="/modeles" className="transition hover:text-white">Modèles</Link>
          <a href="#explorateur" className="transition hover:text-white">Explorateur</a>
          <a href="#questions" className="transition hover:text-white">Questions</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/connexion" className={`${btn} bg-[#0c1022]/80 text-[#e4e7fb] ring-1 ring-[#a3a9dc]/30 hover:bg-[#1c2446]`}>
            Connexion
          </Link>
          <a href="/demarrer" className={`${btn} bg-[#7657ff] text-white hover:bg-[#8569ff] max-sm:hidden md:max-lg:hidden`}>
            Essayer
          </a>
        </div>
      </div>
    </header>
  );
}
