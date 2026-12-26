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
        <p className="text-sm text-[#a0a6b1]">Document partagé par lien privé.</p>
        <button onClick={() => window.print()} className="rounded-lg bg-[#eceef2] px-4 py-2 text-sm font-medium text-[#0a0b0d] hover:bg-[#cfd3db]">
          Imprimer ou enregistrer en PDF
        </button>
      </div>
      {canAccept && (
        <form
          className="mt-4 rounded-xl border border-[#ffffff]/10 bg-[#15171a] p-4"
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
          <p className="font-semibold text-white">Ce devis vous convient ?</p>
          <p className="mt-1 text-sm text-white/65">Indiquez vos nom et prénom pour donner votre accord. L&apos;émetteur en est informé dans son espace.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={80}
              placeholder="Nom et prénom"
              aria-label="Nom et prénom du signataire"
              className="min-w-0 flex-1 rounded-lg border border-[#ffffff]/12 bg-[#0e0f12] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#5b8cff]"
            />
            <button disabled={pending} className="wb-accent rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">
              {pending ? "Enregistrement…" : "Bon pour accord"}
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
        </form>
      )}
    </div>
  );
}
