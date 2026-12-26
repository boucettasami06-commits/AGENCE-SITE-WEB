"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { importSelection, quoteImport, type ImportQuote } from "@/app/actions";
import { COIN, useCredits, useDialog } from "@/components/billing/CreditsBar";
import { units } from "@/lib/billing/plans";
import { errorText } from "@/lib/errors";
import type { Business } from "@/lib/types";

export type ImportDone = Awaited<ReturnType<typeof importSelection>>;
const n = (x: number) => x.toLocaleString("fr-FR");
const s = (x: number) => (x > 1 ? "s" : "");

/** Avant un import : combien de nouveaux commerces, ce qu'ils coûtent, le solde après. Rien ne part sans confirmation. */
export function ImportDialog({ items, what, onClose, onDone }: { items: { b: Business; zone?: string }[]; what: string; onClose: () => void; onDone: (r: ImportDone) => void }) {
  const credits = useCredits();
  const [busy, setBusy] = useState(false);
  const ref = useDialog(() => !busy && onClose());
  const [quote, setQuote] = useState<ImportQuote | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    quoteImport(items)
      .then((q) => live && setQuote(q))
      .catch((e) => live && setError(errorText(e, "Le coût n'a pas pu être calculé. Rien n'a été importé.")));
    return () => {
      live = false;
    };
  }, [items]);
  const go = () => {
    setBusy(true);
    setError(null);
    importSelection(items, what)
      .then(onDone)
      .catch((e) => setError(errorText(e, "L'import n'a pas abouti. Rien n'a été débité.")))
      .finally(() => setBusy(false));
  };
  const missing = quote?.cost != null ? Math.max(0, quote.cost - quote.balance) : 0;
  const partial = quote ? quote.fresh - missing : 0;
  const row = "flex justify-between gap-4 py-2.5";
  return createPortal(
    <div className="fixed inset-0 z-[1400] grid place-items-center overflow-y-auto bg-[#02040f]/75 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titre-import" className="w-full max-w-md rounded-3xl border border-[#28735f] bg-[#0a1130] p-6 font-ui text-[#f3f6ff] outline-none" data-import-confirmation>
        <div className="flex items-center gap-3">
          <img src={COIN.prospect.mini} alt="" className="h-10 w-10 object-contain" />
          <h2 id="titre-import" className="text-xl leading-tight font-semibold">{quote ? (quote.fresh ? `Importer ${n(quote.fresh)} prospect${s(quote.fresh)} ?` : "Rien à importer") : "Calcul du coût…"}</h2>
        </div>
        {quote && (
          <dl className="mt-4 divide-y divide-white/10 text-[15px]">
            <div className={row}><dt className="text-[#b6c0e2]">Nouveaux prospects</dt><dd className="font-semibold tabular-nums" data-import-nouveaux>{n(quote.fresh)}</dd></div>
            {quote.known > 0 && <div className={row}><dt className="text-[#b6c0e2]">Déjà dans votre CRM</dt><dd className="tabular-nums" data-import-connus>{n(quote.known)}, sans coût</dd></div>}
            <div className={row}><dt className="text-[#b6c0e2]">Coût</dt><dd className="font-semibold text-[#7fe3c0]" data-import-cout={quote.cost ?? ""}>{quote.cost == null ? "Non décompté" : units("prospect", quote.cost)}</dd></div>
            {quote.cost != null && !missing && <div className={row}><dt className="text-[#b6c0e2]">Solde après l&apos;import</dt><dd className="tabular-nums" data-import-solde>{n(quote.balance - quote.cost)}</dd></div>}
          </dl>
        )}
        {missing > 0 && (
          <p className="mt-3 rounded-xl bg-amber-400/12 px-4 py-3 text-sm text-amber-100" data-import-manque>
            Il vous manque {units("prospect", missing)} : votre solde est de {n(quote!.balance)}. {partial > 0 ? "Vous pouvez importer une partie de la sélection, ajouter un pack ou changer d'offre." : "Ajoutez un pack ou changez d'offre pour continuer."}
          </p>
        )}
        {error && <p role="alert" className="mt-3 rounded-xl bg-rose-500/15 px-4 py-3 text-sm text-rose-100">{error}</p>}
        <div className="mt-5 flex flex-col gap-2">
          {quote && quote.fresh > 0 && partial > 0 && (
            <button type="button" onClick={go} disabled={busy} className="min-h-12 rounded-xl bg-emerald-500 px-4 font-semibold text-[#04160f] transition hover:bg-emerald-400 disabled:opacity-60" data-import-confirmer>
              {busy ? "Import en cours…" : missing ? `Importer les ${n(partial)} premier${s(partial)} · ${units("prospect", quote.balance)}` : quote.cost == null ? "Importer" : `Importer · ${units("prospect", quote.cost)}`}
            </button>
          )}
          {missing > 0 && (credits ? <button type="button" onClick={() => { onClose(); credits.open(); }} className="min-h-11 rounded-xl border border-[#8d9bd6] px-4 font-semibold">Voir les packs et les offres</button> : <Link href="/app/abonnement" className="py-2 text-center font-semibold underline">Voir les offres</Link>)}
          <button type="button" onClick={onClose} disabled={busy} className="min-h-11 rounded-xl px-4 font-semibold text-[#b6c0e2] hover:text-white">{quote && !quote.fresh ? "Fermer" : "Annuler"}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
