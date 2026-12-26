"use client";

import { ovhBuyUrl } from "@/lib/domain-shared";
import { errorText } from "@/lib/errors";
import { useState } from "react";

type Result = { domain: string; state: "libre" | "pris" | "inconnu" };

const LABEL = { libre: "Disponible", pris: "Déjà pris", inconnu: "À vérifier" } as const;
// Couleurs pensées pour le fond clair de la page d'accueil.
const TONE = {
  libre: "bg-sauge-100 text-sauge ring-1 ring-sauge/20",
  pris: "bg-encre-100 text-encre-600",
  inconnu: "bg-amber-50 text-amber-800 ring-1 ring-amber-600/20",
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
        className="flex items-center gap-2 rounded-xl bg-white p-1.5 shadow-[0_0_0_1px_rgb(22_24_29/0.12),0_1px_2px_rgb(22_24_29/0.05)] focus-within:shadow-[0_0_0_1px_var(--color-cuivre),0_0_0_4px_rgb(42_99_214/0.15)]"
      >
        <svg viewBox="0 0 20 20" className="ml-3 h-5 w-5 shrink-0 text-encre-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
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
          className="min-w-0 flex-1 px-1 py-3 text-base text-encre outline-none placeholder:text-encre-500 sm:text-lg"
        />
        <button type="submit" disabled={loading || !value.trim()} className="shrink-0 rounded-lg bg-cuivre px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cuivre-700 disabled:opacity-50 sm:px-5">
          {loading ? "Recherche…" : "Vérifier"}
        </button>
      </form>

      <div aria-live="polite">
        {loading && <p className="mt-4 text-center text-sm text-encre-600">Vérification auprès des registres…</p>}
        {error && <p className="mt-4 text-center text-sm text-encre">{error}</p>}
        {results && !loading && (
          <ul className="mt-4 space-y-2 text-left font-sans">
            {results.map((r) => <DomainRow key={r.domain} r={r} />)}
          </ul>
        )}
        {results && !loading && suggestions.length > 0 && (
          <>
            <p className="mt-6 px-1 text-left text-sm font-semibold tracking-wide text-encre-600 uppercase">Autres noms libres</p>
            <ul className="mt-2 space-y-2 text-left font-sans">
              {suggestions.map((r) => <DomainRow key={r.domain} r={r} />)}
            </ul>
          </>
        )}
        {results && !loading && (
          <p className="mt-4 text-center text-xs leading-relaxed text-encre-600">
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
    <li className="flex items-center justify-between gap-3 rounded-xl bg-white py-2.5 pr-2.5 pl-4 sm:py-3 sm:pr-3 text-encre ring-1 ring-encre/12">
      <span className="min-w-0 flex-1 truncate text-base font-semibold text-encre">{r.domain}</span>
      <span className="flex shrink-0 items-center gap-2.5">
        <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${TONE[r.state]} ${r.state === "libre" ? "hidden sm:inline" : ""}`}>{LABEL[r.state]}</span>
        {r.state === "libre" && (
          <a href={ovhBuyUrl(r.domain)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-cuivre px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-cuivre-700" aria-label={`Acheter ${r.domain} chez OVHcloud (nouvel onglet)`}>
            Acheter
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 13 13 7M8 7h5v5" /></svg>
          </a>
        )}
        {r.state === "inconnu" && (
          <a href={ovhBuyUrl(r.domain)} target="_blank" rel="noopener noreferrer" className="rounded-lg px-3.5 py-1.5 text-sm font-semibold text-encre ring-1 ring-encre/12 hover:bg-encre/[0.05]" aria-label={`Vérifier ${r.domain} chez OVHcloud (nouvel onglet)`}>
            <span className="sm:hidden">Vérifier</span><span className="hidden sm:inline">Vérifier et acheter</span>
          </a>
        )}
      </span>
    </li>
  );
}
