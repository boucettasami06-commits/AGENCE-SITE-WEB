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
    <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 vr-verre rounded-2xl px-4 py-3 text-sm font-medium text-encre sm:mx-8" data-site-en-attente>
      <span>{serverSiteId ? "Votre abonnement est actif : votre site généré vous attend." : "Votre site généré vous attend."}</span>
      <Link href={`/app/sites/${id}`} className="rounded-full bg-cuivre px-4 py-1.5 font-semibold text-white hover:bg-cuivre-700">Afficher mon site</Link>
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
    <p className="mx-4 mt-4 rounded-2xl bg-sauge-100 px-4 py-3 text-sm font-medium text-sauge sm:mx-8" role="status" data-site-debloque>
      Votre abonnement est actif : voici votre site, prêt à être modifié et publié.
    </p>
  );
}
