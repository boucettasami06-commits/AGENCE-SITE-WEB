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
    <div className="ws-d flex min-h-[70vh] flex-col justify-center bg-ivoire px-[var(--marge)] py-16 font-ui text-encre" data-page-erreur>
      <div className="max-w-4xl">
        <p className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.92] font-semibold tracking-[-0.05em] text-balance">Cette page n&apos;a pas pu s&apos;afficher</p>
        <p className="mt-8 max-w-2xl border-t border-encre pt-5 text-xl leading-snug">
          Vos données ne sont pas touchées. Réessayez ; si le problème continue, revenez à l&apos;accueil : la panne nous a été signalée.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={again} className="bg-cuivre px-6 py-3 text-base font-semibold text-[#fff] transition-colors hover:bg-encre" data-reessayer>
            Réessayer
          </button>
          <Link href={home} className="border border-encre px-6 py-3 text-base font-semibold text-encre transition-colors hover:bg-encre hover:text-ivoire">
            {homeLabel}
          </Link>
        </div>
        {digest && <p className="mt-5 text-[13px] text-encre/70">Référence : {digest}</p>}
      </div>
    </div>
  );
}
