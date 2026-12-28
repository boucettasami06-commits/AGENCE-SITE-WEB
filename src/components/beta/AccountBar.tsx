"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { betaOpenAccount, betaReturn } from "@/app/beta-actions";
import { errorText } from "@/lib/errors";

const PROFILES = [["starter", "Starter"], ["pro", "Pro"], ["business", "Business"]] as const;
type Profile = (typeof PROFILES)[number][0];

/**
 * Barre des fondateurs : voir Websolt comme un client Starter, Pro ou Business, puis revenir à l'administration, en un clic.
 * Affichée aux administrateurs et dans leurs comptes de test ; le serveur et la base revérifient chaque changement de compte.
 */
export function AccountBar({ profile, canReturn }: { profile: Profile | null; canReturn: boolean }) {
  const [pending, start] = useTransition();
  const [target, setTarget] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const go = (id: string, run: () => Promise<unknown>) => {
    setTarget(id);
    setError(null);
    start(async () => {
      try {
        await run();
      } catch (e) {
        // Un changement de compte réussi passe par une redirection, que Next.js doit recevoir.
        if (e && typeof e === "object" && "digest" in e && String(e.digest).startsWith("NEXT_REDIRECT")) throw e;
        setError(errorText(e, "Changement de compte impossible. Réessayez."));
      }
    });
  };
  const pill = (on: boolean) => `shrink-0 rounded-full px-3 py-1 text-[13px] font-semibold whitespace-nowrap transition disabled:cursor-default ${on ? "bg-[#fff] text-[#1b2358]" : "text-white/85 hover:bg-[rgb(255_255_255/0.14)] disabled:opacity-60"}`;
  return (
    <div className="dv-day flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-[#9d8bff]/40 bg-[#1b2358] px-3 py-2 text-sm text-white sm:px-6" data-barre-fondateurs={profile ?? "admin"} data-beta-bandeau={profile ?? undefined}>
      <div className="flex max-w-full items-center gap-2 overflow-x-auto">
        <span className="shrink-0 text-[13px] text-white/70">Voir comme</span>
        <div className="flex gap-0.5 rounded-full bg-[rgb(0_0_0/0.25)] p-0.5" role="group" aria-label="Changer de compte">
          {(!profile || canReturn) && (
            <button type="button" className={pill(!profile)} aria-pressed={!profile} disabled={pending || !profile} data-compte="admin" data-beta-retour={profile ? "" : undefined} onClick={() => go("admin", () => betaReturn())}>
              {pending && target === "admin" ? "Retour…" : "Admin"}
            </button>
          )}
          {PROFILES.map(([id, label]) => (
            <button key={id} type="button" className={pill(profile === id)} aria-pressed={profile === id} disabled={pending || profile === id} data-compte={id} onClick={() => go(id, () => betaOpenAccount(id))}>
              {pending && target === id ? "Ouverture…" : label}
            </button>
          ))}
        </div>
      </div>
      {error ? (
        <p role="alert" className="text-[13px] text-[#ffc2b8]">{error} <Link href="/app/beta" className="font-semibold text-white underline">Comptes de test</Link></p>
      ) : (
        <p className="hidden text-[13px] text-white/70 md:block">
          {profile ? <>Compte de test : données fictives, paiements simulés. <Link href="/app/beta" className="font-semibold text-white underline underline-offset-2">Réglages du test</Link></> : "Vous êtes dans votre compte administrateur."}
        </p>
      )}
    </div>
  );
}
