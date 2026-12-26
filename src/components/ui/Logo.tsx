import Link from "next/link";

/** Le logo Websolt à plat : le W bleu suivi du nom en noir. Il mène à l'accueil (ou à la page indiquée). */
export function Logo({ href = "/", className = "h-9" }: { href?: string; className?: string }) {
  return (
    <Link href={href} aria-label="Websolt — accueil" className="flex shrink-0 items-center">
      <img src="/brand/websolt-suisse.webp" alt="Websolt" width={946} height={176} className={`${className} w-auto`} fetchPriority="high" />
    </Link>
  );
}
