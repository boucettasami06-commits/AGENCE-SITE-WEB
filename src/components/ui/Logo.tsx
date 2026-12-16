import Link from "next/link";

/** Le logo : la tête de la mascotte, le mini astronaute au bonnet de Noël. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#0b1030" />
      {/* Casque et visière */}
      <circle cx="16" cy="18.2" r="10.2" fill="#f4f6fc" />
      <ellipse cx="16.6" cy="19" rx="7.2" ry="6.2" fill="#18224d" />
      <path d="M11.8 16.6c1.2-2.2 3.3-3.2 5.6-3" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="20.6" cy="21.6" r="0.9" fill="#fff" fillOpacity="0.55" />
      {/* Bonnet de Noël */}
      <path d="M7.2 12.4C8.8 5.6 16.6 2.6 23.6 7.6c3 2.2 4.6 5.4 5.2 8.8-2.4-3-5.2-4.6-8.2-5-4.4-.6-9.2-.2-13.4 1z" fill="#e0262f" />
      <path d="M6.2 13.6c.5-2.4 2.900-3 5.3-2.800 4 .3 8.2 0 12.2 1.5 1.6.6 1.3 2.800-.3 2.800-5.6-.9-11-.6-15.800.3-1.2.3-1.800-.9-1.4-1.800z" fill="#fff" />
      <circle cx="28.3" cy="17" r="2.5" fill="#fff" />
    </svg>
  );
}

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2.5 ${light ? "text-ivoire" : "text-encre"}`}>
      <LogoMark />
      <span className="font-ui text-[1.3rem] font-bold tracking-[-0.03em]">Devanto</span>
    </Link>
  );
}
