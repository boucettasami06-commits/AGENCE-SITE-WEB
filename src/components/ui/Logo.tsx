import Link from "next/link";

/** Le W galactique seul (icône, bandeau des démos). */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return <img src="/brand/websolt-w.png" alt="" width={96} height={96} className={className} aria-hidden />;
}

/**
 * Le logo Websolt : le W galactique suivi du nom. Il mène à l'accueil (ou à la page indiquée).
 * Le dessin d'origine est clair (fonds sombres) ; « clair » : version à texte encre, pour les fonds clairs.
 */
export function Logo({ href = "/", className = "h-9", clair = false }: { href?: string; light?: boolean; className?: string; clair?: boolean }) {
  return (
    <Link href={href} aria-label="Websolt — accueil" className="flex shrink-0 items-center">
      <img src={clair ? "/brand/websolt-clair.webp" : "/brand/websolt.webp"} alt="Websolt" width={946} height={176} className={`${className} w-auto`} fetchPriority="high" />
    </Link>
  );
}
