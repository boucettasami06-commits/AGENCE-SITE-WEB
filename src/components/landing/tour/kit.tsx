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
      {press && <span className="tour-tap absolute -top-4 -left-4 h-8 w-8 rounded-full border-2 border-[#2a63d6]/40" />}
      <svg viewBox="0 0 24 24" className={`relative -mt-0.5 -ml-0.5 h-[22px] w-[22px] drop-shadow-[0_2px_4px_rgb(22_24_29/0.3)] transition-transform duration-100 ${press ? "scale-[0.8]" : ""}`}>
        <path d="M5 3l14 7.5-6.2 1.7L10.6 19z" fill="#16181d" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export const Caret = () => <span className="hw-caret ml-px inline-block h-[1.05em] w-px translate-y-[0.15em] bg-current" aria-hidden />;

/** Panneau de l'application (verre sombre). */
export function Panel({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-xl bg-[#fff] ring-1 ring-[#16181d]/10 ${className}`}>{children}</div>;
}

type Tone = "green" | "red" | "gray" | "blue" | "amber" | "violet";
const TONES: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  red: "bg-rose-50 text-rose-700 ring-rose-600/15",
  gray: "bg-slate-100 text-slate-600 ring-slate-600/15",
  blue: "bg-[#eef3fe] text-[#2450ad] ring-[#2a63d6]/40",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/15",
  violet: "bg-violet-50 text-violet-800 ring-violet-600/15",
};
export function Badge({ tone, children, className = "" }: { tone: Tone; children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ring-1 ${TONES[tone]} ${className}`}>{children}</span>;
}

/** Bouton d'interface (non cliquable : c'est le curseur de la démo qui « clique »). */
export function Btn({ children, className = "", primary = false, done = false }: { children: ReactNode; className?: string; primary?: boolean; done?: boolean }) {
  const look = done
    ? "bg-emerald-50 text-emerald-700 ring-emerald-600/15"
    : primary
      ? "bg-[#2a63d6] text-[#fff] ring-[#2a63d6]/40 shadow-[0_10px_28px_-14px_rgb(22_24_29/0.3)]"
      : "bg-[#f0f1f3] text-[#4a4e59] ring-[#16181d]/10";
  return <span className={`flex items-center justify-center gap-1.5 rounded-xl text-[13px] font-semibold ring-1 transition-colors duration-300 ${look} ${className}`}>{children}</span>;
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

/** Petite coche ou croix d'audit. */
export function Mark({ ok }: { ok: boolean }) {
  return (
    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`} aria-hidden>
      {ok ? "✓" : "✕"}
    </span>
  );
}

/** Tuile d'indicateur, comme sur le tableau de bord de l'application. */
export function Kpi({ label, value, hint, flash = false, className = "" }: { label: string; value: ReactNode; hint?: string; flash?: boolean; className?: string }) {
  return (
    <div className={`rounded-xl bg-[#fff] px-3.5 py-2.5 ring-1 transition-[box-shadow,ring-color] duration-500 ${flash ? "shadow-[0_0_0_3px_rgb(52_211_153/0.25)] ring-emerald-600/15" : "ring-[#16181d]/10"} ${className}`}>
      <p className="truncate text-[11px] font-medium text-[#686c76]">{label}</p>
      <p className={`mt-0.5 text-[20px] leading-tight font-semibold tracking-tight tabular-nums ${flash ? "text-emerald-700" : "text-[#16181d]"}`}>{value}</p>
      {hint && <p className="truncate text-[10.5px] text-[#686c76]">{hint}</p>}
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
