"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Empty } from "@/components/app/CrmUi";
import { btn } from "@/components/ui/styles";

export interface LibrarySite {
  id: string;
  slug: string;
  prospectId: string;
  name: string;
  city: string;
  activity: string;
  photo: string | null;
  model: string;
  /** attente : généré, affiché après le choix d'une offre ; brouillon : pas publié ; demo : lien de démo publié ; en_ligne : site du client activé. */
  state: "attente" | "brouillon" | "demo" | "en_ligne";
  domain: string | null;
  updatedAt: string;
}

const STATES: { id: LibrarySite["state"]; label: string; tone: string }[] = [
  { id: "en_ligne", label: "En ligne", tone: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/40" },
  { id: "demo", label: "Démo publiée", tone: "bg-sky-400/15 text-sky-200 ring-sky-400/40" },
  { id: "brouillon", label: "Brouillon", tone: "bg-encre/10 text-encre/70 ring-encre/15" },
  { id: "attente", label: "En attente d'abonnement", tone: "bg-amber-300/15 text-amber-200 ring-amber-300/40" },
];
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** Bibliothèque des sites : filtre par état, recherche, et accès direct à l'éditeur, à la démo et à la fiche. */
export function SiteLibrary({ sites }: { sites: LibrarySite[] }) {
  const [filter, setFilter] = useState<"tous" | LibrarySite["state"]>("tous");
  const [query, setQuery] = useState("");
  const counts = useMemo(() => Object.fromEntries(STATES.map((s) => [s.id, sites.filter((x) => x.state === s.id).length])), [sites]);
  const shown = useMemo(() => {
    const q = norm(query.trim());
    return sites.filter((s) => (filter === "tous" || s.state === filter) && (!q || norm(`${s.name} ${s.city} ${s.activity} ${s.model}`).includes(q)));
  }, [sites, filter, query]);

  if (!sites.length)
    return (
      <Empty>
        Aucun site pour l&apos;instant. Partez d&apos;un <Link href="/app/modeles" className="underline">modèle de site</Link> ou d&apos;un prospect de votre <Link href="/app/prospects" className="underline">liste</Link>.
      </Empty>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer les sites">
        {[{ id: "tous" as const, label: "Tous", n: sites.length }, ...STATES.map((s) => ({ id: s.id, label: s.label, n: counts[s.id] }))].map((f) =>
          f.n || f.id === "tous" ? (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition ${filter === f.id ? "bg-[#eef2ff] text-[#0b1230] ring-transparent" : "text-encre/70 ring-encre/15 hover:text-encre"}`}
              data-filtre-site={f.id}
            >
              {f.label} <span className="tabular-nums opacity-70">{f.n}</span>
            </button>
          ) : null,
        )}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un site"
          aria-label="Rechercher un site"
          className="ml-auto h-9 w-full rounded-full border border-encre/15 bg-transparent px-4 text-sm text-encre outline-none placeholder:text-encre/40 focus:border-encre/40 sm:w-60"
        />
      </div>

      {!shown.length ? (
        <Empty>Aucun site ne correspond.</Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-sites>
          {shown.map((s) => {
            const st = STATES.find((x) => x.id === s.state)!;
            return (
              <li key={s.id} className="flex flex-col overflow-hidden rounded-2xl border border-encre/10 bg-white" data-site={s.id} data-etat={s.state}>
                <div className="relative aspect-[16/9] bg-encre/5">
                  {s.photo ? (
                    <img src={s.photo} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className={`grid h-full place-items-center text-xs font-semibold text-encre/45 ${s.state === "attente" ? "bg-[linear-gradient(135deg,#1b2358,#0a0e24)] blur-[0.5px]" : ""}`}>
                      {s.state === "attente" ? "Aperçu disponible après le choix d'une offre" : "Aperçu dans l'éditeur"}
                    </div>
                  )}
                  <span className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 backdrop-blur ${st.tone}`}>{st.label}</span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="truncate font-semibold text-encre">{s.name}</p>
                  <p className="truncate text-sm text-encre/60">{[s.activity, s.city].filter(Boolean).join(" · ") || "—"}</p>
                  <p className="mt-1 text-xs text-encre/50">{s.model} · modifié le {day(s.updatedAt)}</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <Link href={`/app/sites/${s.id}`} className={btn.small}>{s.state === "attente" ? "Afficher" : "Modifier"}</Link>
                    {(s.state === "demo" || s.state === "en_ligne") && (
                      <a href={s.domain ? `https://${s.domain}` : `/s/${s.slug}`} target="_blank" rel="noreferrer" className={btn.small}>
                        {s.state === "en_ligne" ? "Voir le site ↗" : "Voir la démo ↗"}
                      </a>
                    )}
                    <Link href={`/app/prospects/${s.prospectId}`} className={btn.small}>Fiche</Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
