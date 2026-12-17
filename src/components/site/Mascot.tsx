"use client";

import { useEffect, useRef, useState } from "react";

const LINES = ["Coucou !", "Joyeux Noël !", "On cherche des clients ?", "Coucou, c'est moi !", "Bonne prospection !"];

/**
 * La mascotte du site : un mini astronaute coiffé d'un bonnet de Noël. Il se balade en flottant
 * dans le bas de la fenêtre, fait coucou de la main et dit un mot de temps en temps (ou quand on le touche).
 * Il ne gêne pas : seul son dessin réagit à la souris, le reste de la page reste cliquable.
 */
export function Mascot() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [left, setLeft] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const [travel, setTravel] = useState(7);
  const at = useRef({ x: 0, y: 0 });
  const said = useRef(0);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (f: () => void, ms: number) => timers.push(setTimeout(f, ms));
    const say = () => {
      setLine(LINES[said.current++ % LINES.length]);
      later(() => setLine(null), 3600);
    };
    const pick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Il reste dans le tiers bas de la fenêtre, loin des bords.
      return { x: 24 + Math.random() * Math.max(40, w - 140), y: h * 0.62 + Math.random() * Math.max(20, h * 0.38 - 150) };
    };
    const walk = () => {
      const to = pick();
      const dist = Math.hypot(to.x - at.current.x, to.y - at.current.y);
      setLeft(to.x < at.current.x);
      setTravel(Math.min(14, Math.max(4, dist / 55)));
      at.current = to;
      setPos(to);
      later(walk, Math.min(14, Math.max(4, dist / 55)) * 1000 + 1500 + Math.random() * 3500);
    };
    // Arrivée : il se pose en bas à droite, dit coucou, puis part se promener.
    at.current = { x: window.innerWidth - 150, y: window.innerHeight - 170 };
    later(() => setPos(at.current), 0);
    later(say, 900);
    if (!still) later(walk, 4200);
    const talk = setInterval(say, 26000);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(talk);
    };
  }, []);

  if (!pos) return null;
  return (
    <div
      className="dv-mascot pointer-events-none fixed top-0 left-0 z-[60] print:hidden"
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`, transitionDuration: `${travel}s` }}
      data-mascotte
    >
      {line && (
        <p role="status" className={`dv-mascot-say absolute bottom-full mb-1 rounded-2xl bg-[#fff] px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-[#14213d] shadow-lg ${left ? "right-2 rounded-br-sm" : "left-2 rounded-bl-sm"}`}>
          {line}
        </p>
      )}
      <button
        type="button"
        aria-label="La mascotte de Websolt vous fait coucou"
        onClick={() => {
          setLine(LINES[said.current++ % LINES.length]);
          setTimeout(() => setLine(null), 3600);
        }}
        className="dv-mascot-body pointer-events-auto block cursor-pointer"
      >
        <svg viewBox="0 0 120 150" className="h-[84px] w-[68px] sm:h-[104px] sm:w-[84px]" style={{ transform: left ? "scaleX(-1)" : undefined }} aria-hidden>
          <defs>
            <linearGradient id="ma-suit" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#c9d3ea" />
            </linearGradient>
            <radialGradient id="ma-visor" cx="0.35" cy="0.3" r="0.9">
              <stop offset="0" stopColor="#5b7ad6" />
              <stop offset="0.55" stopColor="#1a2452" />
              <stop offset="1" stopColor="#070b1c" />
            </radialGradient>
            <linearGradient id="ma-hat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f04a4a" />
              <stop offset="1" stopColor="#b8141f" />
            </linearGradient>
          </defs>
          {/* Sac à dos */}
          <rect x="30" y="66" width="60" height="50" rx="14" fill="#9aa8c9" />
          {/* Jambes */}
          <g className="dv-mascot-leg-a"><rect x="42" y="106" width="16" height="30" rx="8" fill="url(#ma-suit)" /><rect x="39" y="128" width="22" height="13" rx="6.5" fill="#7f8db3" /></g>
          <g className="dv-mascot-leg-b"><rect x="62" y="106" width="16" height="30" rx="8" fill="url(#ma-suit)" /><rect x="59" y="128" width="22" height="13" rx="6.5" fill="#7f8db3" /></g>
          {/* Bras gauche, le long du corps */}
          <rect x="24" y="74" width="15" height="34" rx="7.5" fill="url(#ma-suit)" transform="rotate(14 31 76)" />
          <circle cx="24" cy="108" r="8" fill="#7f8db3" />
          {/* Corps */}
          <rect x="36" y="66" width="48" height="50" rx="18" fill="url(#ma-suit)" />
          <rect x="48" y="82" width="24" height="15" rx="4" fill="#dfe6f7" stroke="#aab6d6" strokeWidth="1.5" />
          <circle cx="54" cy="89.5" r="2.6" fill="#f04a4a" />
          <circle cx="61" cy="89.5" r="2.6" fill="#3d7bf0" />
          <rect x="65" y="87" width="5" height="5" rx="1" fill="#34c77b" />
          {/* Bras droit : il fait coucou */}
          <g className="dv-mascot-arm">
            <rect x="80" y="44" width="15" height="36" rx="7.5" fill="url(#ma-suit)" />
            <circle cx="87.5" cy="42" r="9" fill="#7f8db3" />
          </g>
          {/* Casque */}
          <circle cx="60" cy="44" r="31" fill="url(#ma-suit)" />
          <ellipse cx="62" cy="46" rx="22" ry="19" fill="url(#ma-visor)" />
          <path d="M47 38c4-7 11-10 18-9" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="74" cy="54" r="2.4" fill="#fff" fillOpacity="0.5" />
          {/* Bonnet de Noël */}
          <path d="M33 26C38 6 62-2 84 14c10 7 16 18 18 30-8-10-17-15-26-16-14-2-30 0-43-2z" fill="url(#ma-hat)" />
          <path d="M30 30c2-8 10-10 18-9 13 1 27 0 40 5 5 2 4 9-1 9-18-3-36-2-52 1-4 1-6-3-5-6z" fill="#fff" />
          <circle cx="103" cy="46" r="8" fill="#fff" />
        </svg>
      </button>
    </div>
  );
}
