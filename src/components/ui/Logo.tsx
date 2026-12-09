import Link from "next/link";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#14213d" />
      <path d="M8 13.5 16 8l8 5.5V24H8z" fill="none" stroke="#faf6ee" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M8 13.5h16" stroke="#b8692e" strokeWidth="2.6" />
      <rect x="13.2" y="17" width="5.6" height="7" rx="1" fill="#b8692e" />
    </svg>
  );
}

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2.5 ${light ? "text-ivoire" : "text-encre"}`}>
      <LogoMark />
      <span className="font-display text-[1.35rem] font-semibold tracking-tight">Devanto</span>
    </Link>
  );
}
