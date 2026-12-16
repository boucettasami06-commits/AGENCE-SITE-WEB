import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline" | "light" | "pearl";
  external?: boolean;
  cursor?: string;
  className?: string;
  ariaLabel?: string;
};

const styles = {
  solid: "bg-ink text-porcelain hover:bg-rose-ink",
  outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-porcelain",
  light: "bg-porcelain text-ink hover:bg-nude",
  pearl: "chrome-card text-ink",
};

/** Bouton-lien en pilule, flèche qui glisse au survol. */
export default function Button({ href, children, variant = "solid", external, cursor, className, ariaLabel }: Props) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      data-cursor={cursor}
      aria-label={ariaLabel}
      className={`group relative inline-flex h-14 items-center gap-4 overflow-hidden rounded-full pl-7 pr-2 text-[0.78rem] font-medium uppercase tracking-[0.16em] transition-colors duration-500 ${styles[variant]} ${className ?? ""}`}
    >
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-full">{children}</span>
        <span aria-hidden="true" className="absolute inset-0 block translate-y-full transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-y-0">
          {children}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`relative grid size-10 place-items-center overflow-hidden rounded-full ${variant === "solid" ? "bg-porcelain/10" : "bg-ink/[0.06]"}`}
      >
        <Arrow className="size-3.5 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-8" />
        <Arrow className="absolute size-3.5 -translate-x-8 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-0" />
      </span>
      {external && <span className="sr-only"> (nouvel onglet)</span>}
    </a>
  );
}

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden="true">
      <path d="M2 8h11M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
