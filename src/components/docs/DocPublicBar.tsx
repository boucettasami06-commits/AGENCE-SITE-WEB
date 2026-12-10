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
        <p className="text-sm text-white/70">Document partagé par lien privé.</p>
        <button onClick={() => window.print()} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#14213d] hover:bg-white/90">
          Imprimer ou enregistrer en PDF
        </button>
      </div>
      {canAccept && (
        <form
          className="mt-4 rounded-2xl border border-white/15 bg-white/5 p-4"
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
              className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-white/50"
            />
            <button disabled={pending} className="rounded-full bg-[#3d6bff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5580ff] disabled:opacity-50">
              {pending ? "Enregistrement…" : "Bon pour accord"}
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
        </form>
      )}
    </div>
  );
}
