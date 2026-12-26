"use client";

import { ovhBuyUrl } from "@/lib/domain-shared";
import { errorText } from "@/lib/errors";
import { useState } from "react";

type Result = { domain: string; state: "libre" | "pris" | "inconnu" };

const LABEL = { libre: "Disponible", pris: "Déjà pris", inconnu: "À vérifier" } as const;
const TONE = {
  libre: "bg-cuivre text-[#fff]",
  pris: "text-encre/70 ring-1 ring-encre/30",
  inconnu: "text-encre ring-1 ring-encre",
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
    <div className="max-w-2xl text-encre">
      <form
        onSubmit={(e) => { e.preventDefault(); void search(); }}
        className="flex items-stretch bg-ivoire focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-[#fff]"
      >
        <svg viewBox="0 0 20 20" className="ml-3 h-5 w-5 sm:ml-4 shrink-0 self-center text-encre" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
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
          className="w-0 min-w-0 flex-1 px-3 py-4 text-lg text-encre outline-none!"
        />
        <button type="submit" disabled={loading || !value.trim()} className="shrink-0 bg-encre px-5 py-3 text-base font-semibold text-ivoire transition-colors hover:bg-encre-700 disabled:bg-encre sm:px-6">
          {loading ? "Recherche…" : "Vérifier"}
        </button>
      </form>

      <div aria-live="polite">
        {loading && <p className="mt-4 text-[15px] text-[#fff]">Vérification auprès des registres…</p>}
        {error && <p className="mt-4 text-[15px] font-semibold text-[#fff]">{error}</p>}
        {results && !loading && (
          <ul className="mt-4 divide-y divide-encre/15 bg-ivoire text-left">
            {results.map((r) => <DomainRow key={r.domain} r={r} />)}
          </ul>
        )}
        {results && !loading && suggestions.length > 0 && (
          <>
            <p className="mt-6 text-left text-[15px] font-semibold text-[#fff]">Autres noms libres</p>
            <ul className="mt-2 divide-y divide-encre/15 bg-ivoire text-left">
              {suggestions.map((r) => <DomainRow key={r.domain} r={r} />)}
            </ul>
          </>
        )}
        {results && !loading && (
          <p className="mt-4 text-[13px] leading-relaxed text-[#fff]">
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
    <li className="flex items-center justify-between gap-3 py-2.5 pr-2.5 pl-4 sm:py-3 sm:pr-3">
      <span className="min-w-0 flex-1 truncate text-lg font-semibold tracking-[-0.02em] text-encre">{r.domain}</span>
      <span className="flex shrink-0 items-center gap-2.5">
        <span className={`px-2 py-0.5 text-[13px] font-medium ${TONE[r.state]} ${r.state === "libre" ? "hidden sm:inline" : ""}`}>{LABEL[r.state]}</span>
        {r.state === "libre" && (
          <a href={ovhBuyUrl(r.domain)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-encre px-4 py-1.5 text-sm font-semibold text-ivoire transition-colors hover:bg-cuivre" aria-label={`Acheter ${r.domain} chez OVHcloud (nouvel onglet)`}>
            Acheter
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 13 13 7M8 7h5v5" /></svg>
          </a>
        )}
        {r.state === "inconnu" && (
          <a href={ovhBuyUrl(r.domain)} target="_blank" rel="noopener noreferrer" className="px-3.5 py-1.5 text-sm font-semibold text-encre ring-1 ring-encre transition-colors hover:bg-encre hover:text-ivoire" aria-label={`Vérifier ${r.domain} chez OVHcloud (nouvel onglet)`}>
            <span className="sm:hidden">Vérifier</span><span className="hidden sm:inline">Vérifier et acheter</span>
          </a>
        )}
      </span>
    </li>
  );
}
