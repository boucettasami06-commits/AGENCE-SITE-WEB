"use client";

import type { ReactNode } from "react";

/**
 * Outils communs aux scènes de la démo interactive.
 * Chaque scène est dessinée sur une toile « virtuelle » de taille fixe (ordinateur ou téléphone),
 * puis mise à l'échelle : les positions du curseur restent donc exactes quelle que soit la largeur.
 * Les classes `bg-white…` sont évitées : l'accueil les transforme en verre sombre.
 */

/** Zone de contenu d'une scène, sous la barre de fenêtre (et à droite du menu sur ordinateur). */
export const AREA = { desk: { w: 864, h: 560 }, comp: { w: 380, h: 600 } };

export interface SceneProps {
  /** Temps écoulé dans la scène, en millisecondes. */
  t: number;
  /** Mise en page téléphone. */
  compact: boolean;
}

/** Avancement de 0 à 1 entre deux instants. */
export const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/** Texte tapé progressivement à partir de `start`, à `cps` caractères par seconde. */
export const typed = (s: string, t: number, start: number, cps = 14) =>
  s.slice(0, Math.max(0, Math.floor(((t - start) / 1000) * cps)));

/** Nombre qui défile d'une valeur à l'autre entre deux instants. */
export const count = (from: number, to: number, t: number, a: number, b: number) => Math.round(from + (to - from) * seg(t, a, b));

export const money = (n: number) => `${n.toLocaleString("fr-FR")} €`;
export const money2 = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

/** Étape du curseur : il part vers (x, y) à l'instant `at` ; `click` : il clique en arrivant (≈ 0,55 s plus tard). */
export interface Key {
  at: number;
  x: number;
  y: number;
  click?: boolean;
  hide?: boolean;
}

/** Délai entre le départ du curseur et son clic. */
export const CLICK = 560;

export function Cursor({ keys, t }: { keys: Key[]; t: number }) {
  let k: Key | null = null;
  for (const x of keys) if (x.at <= t) k = x;
  const first = keys[0];
  const x = k?.x ?? first.x + 60;
  const y = k?.y ?? first.y + 60;
  const press = !!k?.click && t >= k.at + CLICK && t < k.at + CLICK + 240;
  const shown = !!k && !k.hide;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-50 transition-[transform,opacity] duration-[640ms] ease-[cubic-bezier(.45,.05,.2,1)]"
      style={{ transform: `translate(${x}px, ${y}px)`, opacity: shown ? 1 : 0 }}
    >
      {press && <span className="tour-tap absolute -top-4 -left-4 h-8 w-8 rounded-full border-2 border-[#b9adff]" />}
      <svg viewBox="0 0 24 24" className={`relative -mt-0.5 -ml-0.5 h-[22px] w-[22px] drop-shadow-[0_3px_6px_rgb(0_0_0/0.55)] transition-transform duration-100 ${press ? "scale-[0.8]" : ""}`}>
        <path d="M5 3l14 7.5-6.2 1.7L10.6 19z" fill="#fff" stroke="#10162b" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export const Caret = () => <span className="hw-caret ml-px inline-block h-[1.05em] w-px translate-y-[0.15em] bg-current" aria-hidden />;

/** Panneau de l'application (verre sombre). */
export function Panel({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-[13px] bg-[#10162b]/92 shadow-[inset_0_1px_0_rgb(200_205_255/0.05)] ring-1 ring-[#a3a9dc]/16 ${className}`}>{children}</div>;
}

type Tone = "green" | "red" | "gray" | "blue" | "amber" | "violet";
const TONES: Record<Tone, string> = {
  green: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/25",
  red: "bg-rose-400/15 text-rose-300 ring-rose-400/25",
  gray: "bg-slate-400/15 text-slate-300 ring-slate-400/20",
  blue: "bg-[#7657ff]/20 text-[#b9adff] ring-[#7657ff]/35",
  amber: "bg-amber-400/15 text-amber-200 ring-amber-400/25",
  violet: "bg-violet-400/15 text-violet-200 ring-violet-400/25",
};
export function Badge({ tone, children, className = "" }: { tone: Tone; children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ring-1 ${TONES[tone]} ${className}`}>{children}</span>;
}

/** Bouton d'interface (non cliquable : c'est le curseur de la démo qui « clique »). */
export function Btn({ children, className = "", primary = false, done = false }: { children: ReactNode; className?: string; primary?: boolean; done?: boolean }) {
  const look = done
    ? "bg-emerald-500/20 text-emerald-200 ring-emerald-400/40"
    : primary
      ? "bg-[#7657ff] text-[#fff] ring-[#b9adff]/40 shadow-[0_10px_24px_-10px_rgb(118_87_255/0.9)]"
      : "bg-[#1a2142] text-[#dfe2f8] ring-[#a3a9dc]/20";
  return <span className={`flex items-center justify-center gap-1.5 rounded-[9px] text-[13px] font-semibold ring-1 transition-colors duration-300 ${look} ${className}`}>{children}</span>;
}

/** Trois points qui tournent (même dessin que la recherche de l'explorateur). */
export function Orbit({ size = 40 }: { size?: number }) {
  const s = size / 56;
  return (
    <span className="relative block" style={{ width: size, height: size }} aria-hidden>
      <span className="absolute top-0 left-0 block h-14 w-14 origin-top-left" style={{ transform: `scale(${s})` }}>
        <span className="dv-orbit relative block h-14 w-14">
          <i className="dv-orbit-dot" />
          <i className="dv-orbit-dot" />
          <i className="dv-orbit-dot" />
        </span>
      </span>
    </span>
  );
}

/** Pictogrammes au trait, comme dans l'application. */
const GLYPH = {
  tel: "M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 5 5l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A16 16 0 0 1 4.500 5.700 2 2 0 0 1 6.500 3.500Z",
  web: "M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17ZM3.500 12h17M12 3.500c2.400 2.400 3.400 5.200 3.400 8.500s-1 6.100-3.400 8.500c-2.400-2.400-3.400-5.200-3.400-8.500s1-6.100 3.400-8.500Z",
  lieu: "M12 21s-6.500-5.700-6.500-11a6.500 6.500 0 0 1 13 0c0 5.300-6.500 11-6.500 11ZM12 12.200a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600Z",
  agenda: "M4.500 6h15v14h-15zM4.500 10.500h15M8.500 3.500V7M15.500 3.500V7",
} as const;
export const Glyph = ({ name, className = "" }: { name: keyof typeof GLYPH; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`mr-1 inline-block h-[1.15em] w-[1.15em] align-[-0.2em] ${className}`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={GLYPH[name]} /></svg>
);

/** Petite coche ou croix d'audit. */
export function Mark({ ok }: { ok: boolean }) {
  return (
    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${ok ? "bg-emerald-400/20 text-emerald-300" : "bg-rose-400/20 text-rose-300"}`} aria-hidden>
      {ok ? "✓" : "✕"}
    </span>
  );
}

/** Tuile d'indicateur, comme sur le tableau de bord de l'application. */
export function Kpi({ label, value, hint, flash = false, className = "" }: { label: string; value: ReactNode; hint?: string; flash?: boolean; className?: string }) {
  return (
    <div className={`rounded-[12px] bg-[#10162b]/92 px-3.5 py-2.5 ring-1 transition-[box-shadow,ring-color] duration-500 ${flash ? "shadow-[0_0_0_3px_rgb(52_211_153/0.25)] ring-emerald-400/60" : "ring-[#a3a9dc]/16"} ${className}`}>
      <p className="truncate text-[11px] font-medium text-[#a3a9c9]">{label}</p>
      <p className={`mt-0.5 text-[20px] leading-tight font-display tabular-nums ${flash ? "text-emerald-300" : "text-[#f4f5ff]"}`}>{value}</p>
      {hint && <p className="truncate text-[10.5px] text-[#8a91b4]">{hint}</p>}
    </div>
  );
}

/** Commerce fictif suivi d'un bout à l'autre de la démo (numéro dans une plage réservée à la fiction). */
export const SHOP = {
  name: "Barbier des Pentes",
  activity: "Barbier",
  street: "14 montée de la Grande-Côte",
  city: "69001 Lyon",
  phone: "04 65 71 20 48",
  oldSite: "barbier-pentes-lyon.fr",
  domain: "barbier-des-pentes.fr",
  demo: "websolt.app/s/barbier-des-pentes",
  contact: "Karim Benali",
};

/** Chiffres partagés entre les scènes, pour que tout reste cohérent. */
export interface TourNumbers {
  /** Fourchette de prix estimée, déjà mise en forme. */
  price: string;
  /** Prix de la création du site retenu dans le devis (HT). */
  site: number;
}
export const DOMAIN_LINE = 120;
export const CASH_BEFORE = 3200;
