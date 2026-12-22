"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { discoveryOpen } from "@/lib/billing/discovery";

/**
 * Découverte : hors des pages ouvertes (explorateur, création du site, offres), la page reste visible mais floutée,
 * non cliquable, avec l'invitation à commencer par l'explorateur.
 */
export function DiscoveryArea({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "";
  if (discoveryOpen(path)) return <>{children}</>;
  return (
    <div className="relative min-h-[80vh]" data-page-floutee>
      <div aria-hidden inert className="pointer-events-none max-h-[100vh] overflow-hidden blur-[7px] saturate-50 select-none">
        {children}
      </div>
      <div className="absolute inset-0 grid place-items-start justify-center bg-[#04050c]/35 px-5 pt-[18vh]">
        <div className="max-w-md rounded-3xl bg-[#0b1230]/90 p-7 text-center text-white shadow-2xl ring-1 ring-white/15 backdrop-blur" role="dialog" aria-labelledby="decouverte-titre">
          <p className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-xl" aria-hidden>🔒</p>
          <h2 id="decouverte-titre" className="text-xl font-bold tracking-tight">Commencez par l&apos;explorateur</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            Trouvez un commerce sans site, ouvrez sa fiche et créez son site. Cette page s&apos;ouvrira avec votre abonnement.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link href="/app/explorer" className="rounded-full bg-[#3d7bf0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2a63d6]" data-aller-explorateur>
              Ouvrir l&apos;explorateur
            </Link>
            <Link href="/offres" className="rounded-full px-5 py-2.5 text-sm font-semibold text-white/80 ring-1 ring-white/25 hover:text-white">Voir les offres</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const STEPS = ["Lecture de la fiche du commerce", "Mise en page du format choisi", "Textes adaptés à son métier", "Photos et couleurs", "Version téléphone", "Finalisation de votre site"];
/** Durée minimale de l'écran : le temps de lire les étapes, même quand l'enregistrement est immédiat. */
export const GENERATING_MS = 6500;

/** Écran plein « Nous générons votre site » : les étapes défilent pendant l'enregistrement du site. */
export function GeneratingScreen({ name }: { name: string }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), GENERATING_MS / STEPS.length);
    return () => clearInterval(id);
  }, []);
  const pct = Math.round(((step + 1) / STEPS.length) * 100);
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-[#04050c] px-5 text-white" role="status" aria-live="polite" data-generation-en-cours>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,#3b4cff44,transparent_60%),radial-gradient(ellipse_at_70%_80%,#8b5cff33,transparent_55%)]" />
      <div aria-hidden className="pw-stars absolute inset-0 opacity-60" />
      <div className="relative w-full max-w-md text-center">
        <div className="mx-auto h-16 w-16 animate-spin rounded-full border-[3px] border-white/15 border-t-[#7aa2ff]" aria-hidden />
        <h1 className="mt-7 text-[clamp(1.6rem,4.5vw,2.2rem)] leading-tight font-bold tracking-tight">Nous générons votre site web</h1>
        <p className="mt-2 text-white/65">pour <span className="inline-block rounded bg-white/10 px-1.5 blur-[5px] select-none" aria-label="le commerce choisi">{name}</span></p>
        <div className="mx-auto mt-7 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-[linear-gradient(90deg,#3d7bf0,#a78bfa)] transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
        </div>
        <ul className="mt-6 space-y-2 text-left text-sm">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex items-center gap-2.5 transition-opacity duration-500 ${i <= step ? "opacity-100" : "opacity-35"}`}>
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ${i < step ? "bg-emerald-400/90 text-[#04050c]" : i === step ? "bg-[#3d7bf0] text-white" : "bg-white/10"}`} aria-hidden>{i < step ? "✓" : i + 1}</span>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
