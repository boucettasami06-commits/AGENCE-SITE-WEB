"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";

/** Site en ligne d'un vrai commerce : son formulaire envoie réellement la demande. Absent en démonstration. */
const Ctx = createContext<{ slug: string } | null>(null);

export function SiteLiveProvider({ slug, children }: { slug: string; children: ReactNode }) {
  return <Ctx.Provider value={{ slug }}>{children}</Ctx.Provider>;
}

export const useSiteLive = () => useContext(Ctx);

/** Signale l'ouverture de la page, une fois affichée dans un vrai navigateur (sans cookie ni identifiant). */
export function ViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    const t = setTimeout(() => {
      fetch("/api/vue", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug }), keepalive: true }).catch(() => undefined);
    }, 1500);
    return () => clearTimeout(t);
  }, [slug]);
  return null;
}
