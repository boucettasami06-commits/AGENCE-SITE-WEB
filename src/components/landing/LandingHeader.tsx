import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { btn } from "@/components/ui/styles";

/** Barre de navigation de l'accueil. */
export function LandingHeader() {
  const link = "rounded-lg px-3 py-2 transition hover:bg-encre/[0.05] hover:text-encre";
  return (
    <header className="sticky top-0 z-50 border-b border-encre/8 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Logo light={false} className="h-6 sm:h-7" />
        <nav className="hidden items-center gap-1 text-sm font-medium text-encre-600 md:flex" aria-label="Navigation principale">
          <a href="#parcours" className={link}>Produit</a>
          <Link href="/modeles" className={link}>Modèles</Link>
          <a href="#explorateur" className={link}>Explorateur</a>
          <a href="#questions" className={link}>Questions</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/connexion" className={btn.ghost}>Connexion</Link>
          <a href="/demarrer" className={`${btn.copper} hidden sm:inline-flex`}>Essayer</a>
        </div>
      </div>
    </header>
  );
}
