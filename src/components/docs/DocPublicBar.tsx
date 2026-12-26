"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { acceptQuote } from "@/app/actions";

/** Barre d'actions de la page publique : impression / PDF et acceptation du devis. */
export function DocPublicBar({ token, canAccept }: { token: string; canAccept: boolean }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="no-print mx-auto mb-5 max-w-[800px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-encre/70">Document partagé par lien privé.</p>
        <button onClick={() => window.print()} className="border border-encre bg-ivoire px-5 py-2.5 text-sm font-semibold text-encre transition-colors hover:bg-encre hover:text-ivoire">
          Imprimer ou enregistrer en PDF
        </button>
      </div>
      {canAccept && (
        <form
          className="mt-4 border-t-4 border-cuivre bg-ivoire p-5"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            start(async () => {
              const { ok } = await acceptQuote(token, name);
              if (ok) router.refresh();
              else setError("L'acceptation n'a pas pu être enregistrée. Indiquez vos nom et prénom, ou contactez l'émetteur du devis.");
            });
          }}
        >
          <p className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-encre">Ce devis vous convient ?</p>
          <p className="mt-1 text-[15px] text-encre/80">Indiquez vos nom et prénom pour donner votre accord. L&apos;émetteur en est informé dans son espace.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={80}
              placeholder="Nom et prénom"
              aria-label="Nom et prénom du signataire"
              className="min-w-0 flex-1 border border-encre/40 bg-ivoire px-3.5 py-2.5 text-sm text-encre outline-none hover:border-encre focus:border-cuivre"
            />
            <button disabled={pending} className="bg-cuivre px-5 py-2.5 text-sm font-semibold text-[#fff] transition-colors hover:bg-encre disabled:opacity-50">
              {pending ? "Enregistrement…" : "Bon pour accord"}
            </button>
          </div>
          {error && <p className="mt-2 text-sm font-semibold text-alerte">{error}</p>}
        </form>
      )}
    </div>
  );
}
