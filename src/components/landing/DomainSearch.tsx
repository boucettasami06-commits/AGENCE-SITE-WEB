"use client";

import { ovhBuyUrl } from "@/lib/domain-shared";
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
  const [suggestions, setSuggestions] = useState<Result[]>([]);

  const search = async () => {
    const d = value.trim();
    if (!d || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/domaine?d=${encodeURIComponent(d)}`);
      const data = (await res.json()) as { results?: Result[]; suggestions?: Result[]; error?: string };
      if (!res.ok || !data.results) throw new Error(data.error ?? "La vérification n'a pas abouti. Réessayez dans un instant.");
      setResults(data.results);
      setSuggestions(data.suggestions ?? []);
    } catch (e) {
      setResults(null);
      setSuggestions([]);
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
        {loading && <p className="mt-4 text-center text-sm text-white/75">Vérification auprès des registres…</p>}
        {error && <p className="mt-4 text-center text-sm text-white">{error}</p>}
        {results && !loading && (
          <ul className="mt-4 space-y-2 text-left font-sans">
            {results.map((r) => <DomainRow key={r.domain} r={r} />)}
          </ul>
        )}
        {results && !loading && suggestions.length > 0 && (
          <>
            <p className="mt-6 px-1 text-left text-sm font-semibold tracking-wide text-white/80 uppercase">Autres noms libres</p>
            <ul className="mt-2 space-y-2 text-left font-sans">
              {suggestions.map((r) => <DomainRow key={r.domain} r={r} />)}
            </ul>
          </>
        )}
        {results && !loading && (
          <p className="mt-4 text-center text-xs leading-relaxed text-white/70">
            Disponibilité vérifiée auprès des registres à l&apos;instant. « Acheter » ouvre ce nom chez OVHcloud, avec son prix : l&apos;achat et le paiement se font chez eux.
          </p>
        )}
      </div>
    </div>
  );
}

/** Une ligne de résultat : le nom, son état et, s'il est libre, le lien d'achat. */
function DomainRow({ r }: { r: Result }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-2xl bg-[#0e1538]/85 py-2.5 pr-2.5 pl-4 sm:py-3 sm:pr-3 text-white ring-1 ring-white/15 backdrop-blur-md">
      <span className="min-w-0 flex-1 truncate text-base font-semibold text-white">{r.domain}</span>
      <span className="flex shrink-0 items-center gap-2.5">
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${TONE[r.state]} ${r.state === "libre" ? "hidden sm:inline" : ""}`}>{LABEL[r.state]}</span>
        {r.state === "libre" && (
          <a href={ovhBuyUrl(r.domain)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-ciel px-4 py-1.5 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgb(61_123_240/0.9)] hover:brightness-110" aria-label={`Acheter ${r.domain} chez OVHcloud (nouvel onglet)`}>
            Acheter
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 13 13 7M8 7h5v5" /></svg>
          </a>
        )}
        {r.state === "inconnu" && (
          <a href={ovhBuyUrl(r.domain)} target="_blank" rel="noopener noreferrer" className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-white ring-1 ring-white/35 hover:bg-white/10" aria-label={`Vérifier ${r.domain} chez OVHcloud (nouvel onglet)`}>
            <span className="sm:hidden">Vérifier</span><span className="hidden sm:inline">Vérifier et acheter</span>
          </a>
        )}
      </span>
    </li>
  );
}
