"use client";

import { errorText } from "@/lib/errors";
import { useState } from "react";

type Result = { domain: string; state: "libre" | "pris" | "inconnu" };

const LABEL = { libre: "Disponible", pris: "Déjà pris", inconnu: "À vérifier" } as const;
const TONE = {
  libre: "bg-emerald-100 text-emerald-800",
  pris: "bg-slate-200 text-slate-600",
  inconnu: "bg-amber-100 text-amber-800",
} as const;

/** Recherche du nom de domaine d'un client : disponibilité réelle auprès des registres. */
export function DomainSearch() {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Result[] | null>(null);

  const search = async () => {
    const d = value.trim();
    if (!d || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/domaine?d=${encodeURIComponent(d)}`);
      const data = (await res.json()) as { results?: Result[]; error?: string };
      if (!res.ok || !data.results) throw new Error(data.error ?? "La vérification n'a pas abouti. Réessayez dans un instant.");
      setResults(data.results);
    } catch (e) {
      setResults(null);
      setError(errorText(e, "La vérification n'a pas abouti. Réessayez dans un instant."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <form
        onSubmit={(e) => { e.preventDefault(); void search(); }}
        className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-[0_0_0_1px_rgb(255_255_255/0.6),0_20px_50px_-15px_rgb(42_99_214/0.9)]"
      >
        <svg viewBox="0 0 20 20" className="ml-3 h-5 w-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" />
        </svg>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="boulangerie-dupont.fr"
          aria-label="Nom de domaine à vérifier"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent px-1 py-3 text-base text-slate-900 outline-none placeholder:text-slate-400 sm:text-lg"
        />
        <button type="submit" disabled={loading || !value.trim()} className="shrink-0 rounded-xl bg-ciel px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50 sm:px-5">
          {loading ? "Recherche…" : "Vérifier"}
        </button>
      </form>

      <div aria-live="polite">
        {error && <p className="mt-4 text-center text-sm text-white">{error}</p>}
        {results && (
          <ul className="mt-4 space-y-2 text-left font-sans">
            {results.map((r) => (
              <li key={r.domain} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/95 px-4 py-3 text-slate-900">
                <span className="min-w-0 truncate font-semibold">{r.domain}</span>
                <span className="flex items-center gap-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${TONE[r.state]}`}>{LABEL[r.state]}</span>
                  {r.state === "libre" && (
                    <a href="/demarrer" className="rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">Le réserver</a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
        {results && (
          <p className="mt-3 text-center text-xs text-white/70">
            Disponibilité vérifiée auprès des registres à l&apos;instant. La réservation se fait depuis votre espace, sur la fiche de votre client.
          </p>
        )}
      </div>
    </div>
  );
}
