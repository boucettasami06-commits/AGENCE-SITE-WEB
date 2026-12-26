"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { GxIcon } from "@/components/galactic/icons";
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
      <div className="absolute inset-0 grid place-items-start justify-center bg-[#080a16]/45 px-5 pt-[18vh]">
        <div className="max-w-md rounded-[18px] bg-[#10162b]/95 p-7 text-center text-white shadow-2xl ring-1 ring-white/15 backdrop-blur" role="dialog" aria-labelledby="decouverte-titre">
          <p className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-white/10"><GxIcon name="verrou" className="h-5 w-5" /></p>
          <h2 id="decouverte-titre" className="text-xl font-bold tracking-tight">Commencez par l&apos;explorateur</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            Trouvez un commerce sans site, ouvrez sa fiche et créez son site. Cette page s&apos;ouvrira avec votre abonnement.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link href="/app/explorer" className="rounded-full bg-[#7657ff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8569ff]" data-aller-explorateur>
              Ouvrir l&apos;explorateur
            </Link>
            <Link href="/offres" className="rounded-full px-5 py-2.5 text-sm font-semibold text-white/80 ring-1 ring-white/25 hover:text-white">Voir les offres</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Durée minimale de l'écran : le temps de le lire, même quand l'enregistrement est immédiat. */
export const GENERATING_MS = 1400;

/** Écran plein pendant l'enregistrement du site : une attente honnête, sans étapes ni pourcentage inventés. */
export function GeneratingScreen({ name }: { name: string }) {
  return (
    <div className="gx-forge fixed inset-0 z-[2100] grid place-items-center overflow-hidden px-5 text-white" role="status" aria-live="polite" data-generation-en-cours>
      <img src="/galactic/planete.webp" alt="" className="gx-forge-planete" />
      <div className="relative -mt-[18vh] w-full max-w-md text-center">
        <svg viewBox="0 0 80 80" className="mx-auto h-20 w-20" fill="none" aria-hidden>
          <circle cx="40" cy="40" r="34" stroke="rgb(163 169 220 / 0.2)" strokeWidth="2" />
          <g className="gx-orbite"><path d="M40 6a34 34 0 0 1 34 34" stroke="#8f74ff" strokeWidth="3" strokeLinecap="round" /><circle cx="74" cy="40" r="4.500" fill="#fff" /></g>
        </svg>
        <h1 className="mt-7 font-display text-[clamp(1.6rem,4.5vw,2.2rem)] leading-tight">Création de votre site</h1>
        <p className="mt-2 text-[#b7bcda]">pour <span className="inline-block rounded bg-white/10 px-1.5 blur-[5px] select-none" aria-label="le commerce choisi">{name}</span>, avec le format choisi et ses informations.</p>
      </div>
    </div>
  );
}
