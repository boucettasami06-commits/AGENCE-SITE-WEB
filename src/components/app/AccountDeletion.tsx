"use client";

import { useState, useTransition } from "react";
import { deleteMyAccount } from "@/app/actions";
import { errorText } from "@/lib/errors";

/** Suppression définitive du compte : explication, saisie de confirmation, puis suppression côté serveur. */
export function AccountDeletion({ demo }: { demo: boolean }) {
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <section className="mt-12 rounded-2xl border border-red-400/30 bg-red-500/5 p-5" data-suppression-compte>
      <h2 className="text-lg font-semibold text-encre">{demo ? "Effacer l'espace de démo" : "Supprimer mon compte"}</h2>
      <p className="mt-1 text-sm leading-relaxed text-encre/65">
        Efface définitivement votre compte et tout ce qu&apos;il contient : prospects, sites et démos publiées, devis et factures, rappels, objectifs, réglages et photos importées. Cette action est irréversible.
        {!demo && " Pensez à exporter vos données avant (ci-dessus) : vos factures doivent être conservées pour votre comptabilité."}
      </p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="mt-4 rounded-full px-4 py-2 text-sm font-semibold text-red-300 ring-1 ring-red-400/50 hover:bg-red-500/10" data-ouvrir-suppression>
          {demo ? "Effacer l'espace de démo…" : "Supprimer mon compte…"}
        </button>
      ) : (
        <form
          className="mt-4 flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            start(async () => {
              try {
                await deleteMyAccount(word);
              } catch (err) {
                // La redirection après suppression n'est pas une erreur.
                if (err && typeof err === "object" && "digest" in err && String((err as { digest?: string }).digest).startsWith("NEXT_REDIRECT")) throw err;
                setError(errorText(err, "La suppression n'a pas abouti. Réessayez dans un instant."));
              }
            });
          }}
        >
          <label className="text-sm text-encre/70">
            Tapez <strong className="text-encre">SUPPRIMER</strong> pour confirmer
            <input value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" className="mt-1 block h-10 w-56 rounded-xl border border-encre/20 bg-transparent px-3 text-encre outline-none focus:border-red-400" data-confirmation />
          </label>
          <button type="submit" disabled={pending || word.trim().toUpperCase() !== "SUPPRIMER"} className="h-10 rounded-full bg-red-500 px-4 text-sm font-semibold text-[#fff] disabled:opacity-40" data-supprimer>
            {pending ? "Suppression…" : "Supprimer définitivement"}
          </button>
          <button type="button" onClick={() => { setOpen(false); setWord(""); setError(null); }} className="h-10 px-2 text-sm text-encre/60 hover:text-encre">Annuler</button>
          {error && <p className="w-full text-sm text-red-300" role="alert">{error}</p>}
        </form>
      )}
    </section>
  );
}
