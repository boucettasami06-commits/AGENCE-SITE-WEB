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
      <div className="absolute inset-0 grid place-items-start justify-center bg-ivoire/60 px-5 pt-[18vh]">
        <div className="max-w-md ws-inverse border-t-4 border-ciel bg-ivoire p-7 text-white ring-1 ring-white" role="dialog" aria-labelledby="decouverte-titre">
          <h2 id="decouverte-titre" className="text-3xl font-semibold tracking-tight">Commencez par l&apos;explorateur</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            Trouvez un commerce sans site, ouvrez sa fiche et créez son site. Cette page s&apos;ouvrira avec votre abonnement.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link href="/app/explorer" className="rounded-full bg-ciel px-5 py-2.5 text-sm font-semibold text-white hover:bg-ciel-400" data-aller-explorateur>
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
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-ivoire px-5 text-white ws-inverse" role="status" aria-live="polite" data-generation-en-cours>
      <div className="relative w-full max-w-2xl">
        <h1 className="text-balance">Nous générons votre site web</h1>
        <p className="mt-2 text-white/65">pour <span className="inline-block rounded bg-white/10 px-1.5 blur-[5px] select-none" aria-label="le commerce choisi">{name}</span></p>
        <div className="mt-8 h-6 overflow-hidden bg-white/10">
          <div className="h-full rounded-full bg-ciel transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
        </div>
        <ul className="mt-6 space-y-2 text-left text-sm">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex items-center gap-2.5 transition-opacity duration-500 ${i <= step ? "opacity-100" : "opacity-35"}`}>
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ${i < step ? "bg-white text-ivoire" : i === step ? "bg-ciel text-[#fff]" : "bg-white/10"}`} aria-hidden>{i < step ? "✓" : i + 1}</span>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
