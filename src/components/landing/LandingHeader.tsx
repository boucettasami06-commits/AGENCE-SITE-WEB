import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const item = "transition-colors hover:text-cuivre";

/** Barre de navigation : fixe, blanche, tenue par un filet noir. */
export function LandingHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-encre bg-ivoire">
      <div className="flex h-14 items-center justify-between gap-6 px-[var(--marge)]">
        <Logo className="h-6 sm:h-7" />
        <nav className="hidden items-center gap-8 text-[15px] font-medium text-encre md:flex">
          <a href="#parcours" className={item}>Produit</a>
          <Link href="/modeles" className={item}>Modèles</Link>
          <a href="#explorateur" className={item}>Explorateur</a>
          <a href="#questions" className={item}>Questions</a>
        </nav>
        <div className="flex h-full items-center">
          <Link href="/connexion" className="px-4 text-[15px] font-semibold text-encre transition-colors hover:text-cuivre">
            Connexion
          </Link>
          <a href="/demarrer" className="-mr-[var(--marge)] hidden h-full items-center bg-cuivre px-7 text-[15px] font-semibold text-[#fff] transition-colors hover:bg-encre sm:flex">
            Essayer
          </a>
        </div>
      </div>
    </header>
  );
}
