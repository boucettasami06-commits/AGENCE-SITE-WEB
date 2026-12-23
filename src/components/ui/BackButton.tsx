"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Flèche de retour, en haut à gauche des pages et des étapes.
 * Elle revient à la page d'avant quand il y en a une dans l'application (historique réel du navigateur),
 * sinon à la page parente : elle mène donc toujours quelque part.
 */

const KEY = "websolt-parcours";
const trail = (): string[] => {
  try {
    const t = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(t) ? t : [];
  } catch {
    return [];
  }
};

/** Suit les pages de l'application ouvertes dans cet onglet (navigateurs sans historique consultable). */
export function BackTrail() {
  const path = usePathname();
  useEffect(() => {
    const t = trail();
    if (t[t.length - 1] === path) return;
    if (t[t.length - 2] === path) t.pop();
    else t.push(path);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(t.slice(-40)));
    } catch {
      /* stockage indisponible : la flèche mènera à la page parente */
    }
  }, [path]);
  return null;
}

type Nav = { currentEntry: { index: number } | null; entries(): { url: string | null }[] };

/** La page d'avant, si elle fait partie de l'application : « sure » quand le navigateur la donne lui-même. */
function previousPage(): { path: string; sure: boolean } | null {
  const nav = (window as unknown as { navigation?: Nav }).navigation;
  if (nav?.currentEntry) {
    const url = nav.entries()[nav.currentEntry.index - 1]?.url;
    if (!url) return null;
    const u = new URL(url);
    return u.origin === window.location.origin && u.pathname.startsWith("/app") ? { path: u.pathname, sure: true } : null;
  }
  const t = trail();
  const prev = t[t.length - 1] === window.location.pathname ? t[t.length - 2] : undefined;
  return prev?.startsWith("/app") ? { path: prev, sure: false } : null;
}

const TONE = {
  clair: "text-encre/65 hover:text-encre [&>span:first-child]:ring-encre/15 hover:[&>span:first-child]:ring-encre/35 hover:[&>span:first-child]:bg-encre/5",
  sombre: "text-white/70 hover:text-white [&>span:first-child]:ring-white/20 hover:[&>span:first-child]:ring-white/45 hover:[&>span:first-child]:bg-white/10",
};
const shape = (tone: keyof typeof TONE, className: string) =>
  `group inline-flex items-center gap-2 rounded-full text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ciel-400 ${TONE[tone]} ${className}`;

function Arrow({ label, hideLabel }: { label: string; hideLabel?: boolean }) {
  return (
    <>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full ring-1 transition" aria-hidden>
        <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
      </span>
      <span className={hideLabel ? "sr-only sm:not-sr-only" : undefined}>{label}</span>
    </>
  );
}

type Common = { label?: string; tone?: keyof typeof TONE; className?: string; hideLabel?: boolean };

/**
 * Retour vers une page. `href` est la page parente, utilisée quand il n'y a pas de page d'avant dans l'application.
 * `history={false}` impose la page parente (quand la page d'avant est une étape déjà consommée).
 */
export function BackButton({ href, label = "Retour", tone = "clair", className = "", history = true, hideLabel }: Common & { href: string; history?: boolean }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      data-retour
      className={shape(tone, className)}
      onClick={(e) => {
        if (!history || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const prev = previousPage();
        // La page d'avant est celle-ci (rechargement, filtre) ou n'existe pas : on va à la page parente.
        if (!prev || prev.path === window.location.pathname) return;
        e.preventDefault();
        const from = window.location.href;
        router.back();
        // Filet de sécurité : si le navigateur n'a pas bougé, on va à la page parente.
        if (!prev.sure) setTimeout(() => window.location.href === from && router.push(href), 700);
      }}
    >
      <Arrow label={label} hideLabel={hideLabel} />
    </Link>
  );
}

/** Retour à l'étape précédente d'un parcours en plusieurs étapes : rien n'est rechargé, les saisies restent en place. */
export function BackStep({ onBack, label = "Retour", tone = "clair", className = "", hideLabel }: Common & { onBack: () => void }) {
  return (
    <button type="button" data-retour="etape" onClick={onBack} className={shape(tone, className)}>
      <Arrow label={label} hideLabel={hideLabel} />
    </button>
  );
}
