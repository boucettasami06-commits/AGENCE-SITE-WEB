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
        <p className="text-sm text-[#bcc1e0]">Document partagé par lien privé.</p>
        <button onClick={() => window.print()} className="min-h-11 rounded-[10px] px-4 text-sm font-semibold text-[#e4e7fb] ring-1 ring-[#a3a9dc]/30 transition hover:bg-[#a3a9dc]/10">
          Imprimer ou enregistrer en PDF
        </button>
      </div>
      {canAccept && (
        <form
          className="gx-carte mt-4 p-4 sm:p-5"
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
          <p className="mt-1 text-sm text-[#bcc1e0]">Indiquez vos nom et prénom pour donner votre accord. L&apos;émetteur en est informé dans son espace.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={80}
              placeholder="Nom et prénom"
              aria-label="Nom et prénom du signataire"
              className="min-w-0 flex-1 rounded-[10px] border border-[#a3a9dc]/26 bg-[#080a16]/70 px-3.5 py-2.5 text-sm text-white placeholder:text-[#8a91b4] outline-none focus:border-[#9580ff]"
            />
            <button disabled={pending} className="rounded-[10px] bg-[#7657ff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8569ff] disabled:opacity-50">
              {pending ? "Enregistrement…" : "Bon pour accord"}
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
        </form>
      )}
    </div>
  );
}
