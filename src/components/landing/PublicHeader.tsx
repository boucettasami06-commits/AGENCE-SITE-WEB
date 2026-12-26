import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { btn } from "@/components/ui/styles";

/** En-tête des pages publiques (offres, FAQ, modèles, pages légales) : logo, liens discrets, connexion. */
export function PublicHeader({ links, children }: { links: { href: string; label: string }[]; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-encre/8 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Logo light={false} className="h-6 sm:h-7" />
        <nav className="flex items-center gap-1" aria-label="Navigation">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hidden rounded-lg px-3 py-2 text-sm font-medium text-encre-600 transition hover:bg-encre/[0.05] hover:text-encre sm:block">{l.label}</Link>
          ))}
          {children}
          <Link href="/connexion" className={`${btn.ghost} ml-2`}>Connexion</Link>
        </nav>
      </div>
    </header>
  );
}

/** Pied des pages publiques secondaires. */
export function PublicFooter({ children }: { children: ReactNode }) {
  return <footer className="border-t border-encre/8 px-5 py-7 text-center text-[13px] text-encre-500 sm:px-8">{children}</footer>;
}
