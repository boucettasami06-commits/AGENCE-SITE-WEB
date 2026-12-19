"use client";

import { errorText } from "@/lib/errors";
import { useState } from "react";

type Result = { domain: string; state: "libre" | "pris" | "inconnu" };

const LABEL = { libre: "Disponible", pris: "Déjà pris", inconnu: "À vérifier" } as const;
// Couleurs pensées pour le fond galaxie de la page d'accueil (pas de fond blanc : le thème sombre le remplacerait).
const TONE = {
  libre: "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/40",
  pris: "bg-slate-400/20 text-slate-200 ring-1 ring-slate-300/25",
  inconnu: "bg-amber-400/20 text-amber-200 ring-1 ring-amber-300/40",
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
        className="flex items-center gap-2 rounded-2xl bg-[#0b1131]/90 p-2 ring-1 ring-white/30 shadow-[0_20px_50px_-15px_rgb(42_99_214/0.9)] backdrop-blur-md focus-within:ring-ciel-300/80"
      >
        <svg viewBox="0 0 20 20" className="ml-3 h-5 w-5 shrink-0 text-white/55" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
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
          style={{ backgroundColor: "transparent" }}
          className="min-w-0 flex-1 px-1 py-3 text-base text-white outline-none placeholder:text-white/40 sm:text-lg"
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
              <li key={r.domain} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0e1538]/85 px-4 py-3 text-white ring-1 ring-white/15 backdrop-blur-md">
                <span className="min-w-0 truncate text-base font-semibold text-white">{r.domain}</span>
                <span className="flex items-center gap-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${TONE[r.state]}`}>{LABEL[r.state]}</span>
                  {r.state === "libre" && (
                    <a href="/demarrer" className="rounded-full bg-ciel px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-110">Le réserver</a>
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
