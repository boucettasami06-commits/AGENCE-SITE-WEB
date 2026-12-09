/** Petits décors de Noël, dessinés en SVG. */

export function SantaHat({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" className={className} aria-hidden>
      <path d="M10 42C12 22 26 6 44 8c8 1 13 6 15 14l-9 3c-3-5-7-6-11-3 5 6 8 13 9 21z" fill="#e5484d" />
      <path d="M10 42C12 22 26 6 44 8c-12 2-22 14-24 33z" fill="#c9353b" opacity=".6" />
      <rect x="4" y="38" width="48" height="13" rx="6.5" fill="#fff" />
      <rect x="4" y="45" width="48" height="6" rx="3" fill="#dbe6ff" opacity=".7" />
      <circle cx="56" cy="25" r="7" fill="#fff" />
    </svg>
  );
}

export function Gift({ className = "", box = "#e5484d", ribbon = "#ffd166" }: { className?: string; box?: string; ribbon?: string }) {
  return (
    <svg viewBox="0 0 64 68" className={className} aria-hidden>
      <ellipse cx="32" cy="63" rx="26" ry="4" fill="#26337a" opacity=".18" />
      <path d="M32 18c-8-12-22-10-18-2 3 5 12 4 18 2zm0 0c8-12 22-10 18-2-3 5-12 4-18 2z" fill={ribbon} />
      <rect x="8" y="28" width="48" height="34" rx="4" fill={box} />
      <rect x="8" y="28" width="48" height="9" fill="#000" opacity=".12" />
      <rect x="4" y="18" width="56" height="13" rx="4" fill={box} />
      <rect x="4" y="18" width="56" height="4" rx="2" fill="#fff" opacity=".22" />
      <rect x="27" y="18" width="10" height="44" fill={ribbon} />
    </svg>
  );
}
