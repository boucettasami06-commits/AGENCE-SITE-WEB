"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PENDING_SITE_KEY } from "@/components/billing/SitePaywall";

/**
 * Rappel du site généré en attente d'abonnement : gardé dans le navigateur, ou signalé par le serveur
 * (abonnement actif et site encore fermé, par exemple après une connexion depuis un autre appareil).
 */
export function PendingSiteBanner({ serverSiteId }: { serverSiteId: string | null }) {
  const path = usePathname();
  const [stored, setStored] = useState<string | null>(null);
  useEffect(() => {
    try {
      const v = localStorage.getItem(PENDING_SITE_KEY);
      // Lecture du stockage du navigateur après le montage (absent du rendu serveur).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStored(v && /^[\w-]{6,64}$/.test(v) ? v : null);
    } catch {
      setStored(null);
    }
  }, [path]);
  const id = serverSiteId ?? stored;
  if (!id || path?.startsWith(`/app/sites/${id}`)) return null;
  return (
    <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#4f7dff]/25 to-[#8b5cff]/25 px-4 py-3 text-sm text-white ring-1 ring-[#9d8bff]/50 sm:mx-8" data-site-en-attente>
      <span>{serverSiteId ? "Votre abonnement est actif : votre site généré vous attend." : "Votre site généré vous attend."}</span>
      <Link href={`/app/sites/${id}`} className="rounded-full bg-[#eef2ff] px-4 py-1.5 font-semibold text-[#0b1230] hover:bg-[#fff]">Afficher mon site</Link>
    </div>
  );
}

/** Le site est ouvert : on oublie le rappel, et on accueille l'abonné qui vient de le débloquer. */
export function PendingSiteCleared({ siteId, welcome }: { siteId: string; welcome: boolean }) {
  useEffect(() => {
    try {
      if (localStorage.getItem(PENDING_SITE_KEY) === siteId) localStorage.removeItem(PENDING_SITE_KEY);
    } catch {
      /* rien à nettoyer */
    }
  }, [siteId]);
  if (!welcome) return null;
  return (
    <p className="mx-4 mt-4 rounded-2xl bg-emerald-400/15 px-4 py-3 text-sm text-emerald-100 ring-1 ring-emerald-300/40 sm:mx-8" role="status" data-site-debloque>
      Votre abonnement est actif : voici votre site, prêt à être modifié et publié.
    </p>
  );
}
