"use client";

import { Icon } from "@/components/ui/Icon";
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
      <div className="absolute inset-0 grid place-items-start justify-center bg-white px-5 pt-[18vh]">
        <div className="max-w-md rounded-3xl bg-white p-7 text-center text-encre shadow-2xl ring-1 ring-encre/12 backdrop-blur" role="dialog" aria-labelledby="decouverte-titre">
          <p className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-encre/[0.05] text-encre-600" aria-hidden><Icon name="lock" className="h-5 w-5" /></p>
          <h2 id="decouverte-titre" className="text-xl font-semibold tracking-tight">Commencez par l&apos;explorateur</h2>
          <p className="mt-2 text-sm leading-relaxed text-encre-600">
            Trouvez un commerce sans site, ouvrez sa fiche et créez son site. Cette page s&apos;ouvrira avec votre abonnement.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link href="/app/explorer" className="rounded-lg bg-cuivre px-5 py-2.5 text-sm font-semibold text-white hover:bg-cuivre-700" data-aller-explorateur>
              Ouvrir l&apos;explorateur
            </Link>
            <Link href="/offres" className="rounded-lg px-5 py-2.5 text-sm font-semibold text-encre-600 ring-1 ring-encre/12 hover:text-encre">Voir les offres</Link>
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
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-white px-5 text-encre" role="status" aria-live="polite" data-generation-en-cours>
      <div aria-hidden className="pw-stars absolute inset-0 opacity-60" />
      <div className="relative w-full max-w-md text-center">
        <div className="mx-auto h-16 w-16 animate-spin rounded-full border-[3px] border-encre/12 border-t-cuivre" aria-hidden />
        <h1 className="mt-7 text-[clamp(1.6rem,4.5vw,2.2rem)] leading-tight font-semibold tracking-tight">Nous générons votre site web</h1>
        <p className="mt-2 text-encre-600">pour <span className="inline-block rounded bg-encre/[0.05] px-1.5 blur-[5px] select-none" aria-label="le commerce choisi">{name}</span></p>
        <div className="mx-auto mt-7 h-1.5 overflow-hidden rounded-full bg-encre/[0.05]">
          <div className="h-full rounded-full bg-cuivre transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
        </div>
        <ul className="mt-6 space-y-2 text-left text-sm">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex items-center gap-2.5 transition-opacity duration-500 ${i <= step ? "opacity-100" : "opacity-35"}`}>
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ${i < step ? "bg-sauge text-white" : i === step ? "bg-cuivre text-white" : "bg-encre/[0.05]"}`} aria-hidden>{i < step ? "✓" : i + 1}</span>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
