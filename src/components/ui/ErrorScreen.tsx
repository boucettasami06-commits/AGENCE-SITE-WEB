"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Écran affiché quand une page casse : un message clair, « Réessayer », et une sortie.
 * La panne est signalée au journal (sans donnée personnelle) pour être corrigée.
 */
export function ErrorScreen({ error, retry, home = "/app", homeLabel = "Revenir à l'accueil" }: { error: unknown; retry: () => void; home?: string; homeLabel?: string }) {
  const path = usePathname() ?? "";
  const digest = typeof error === "object" && error !== null && "digest" in error ? String((error as { digest?: unknown }).digest ?? "") : "";
  // Un morceau de page qui n'a pas pu être téléchargé (connexion coupée, nouvelle version en ligne) ne se relance qu'en rechargeant la page.
  const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  const again = () => (/chunk/i.test(text) ? window.location.reload() : retry());
  useEffect(() => {
    // Les erreurs du serveur sont déjà journalisées par le serveur : seules celles du navigateur partent d'ici.
    if (digest) return;
    fetch("/api/erreur", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ route: path, message: text }), keepalive: true }).catch(() => undefined);
  }, [text, digest, path]);
  return (
    <div className="dv-clean grid min-h-[70vh] place-items-center px-5 py-16 font-ui text-encre" data-page-erreur>
      <div className="max-w-md text-center">
        <p className="text-2xl font-semibold tracking-tight">Cette page n&apos;a pas pu s&apos;afficher</p>
        <p className="mt-3 text-[15px] leading-relaxed opacity-70">
          Vos données ne sont pas touchées. Réessayez ; si le problème continue, revenez à l&apos;accueil : la panne nous a été signalée.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={again} className="rounded-lg bg-[#2a63d6] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95" data-reessayer>
            Réessayer
          </button>
          <Link href={home} className="rounded-lg border border-encre/12 bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-encre/4">
            {homeLabel}
          </Link>
        </div>
        {digest && <p className="mt-5 text-xs opacity-70">Référence : {digest}</p>}
      </div>
    </div>
  );
}
