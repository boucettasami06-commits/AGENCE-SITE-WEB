"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { saveProspect } from "@/app/actions";
import { btn, input, label } from "@/components/ui/styles";
import { TRADE_LABELS, type Business, type DataSource, type TradeFilter } from "@/lib/types";

const ExplorerMap = dynamic(() => import("./ExplorerMap"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center bg-ivoire-200 text-sm text-encre/50">Chargement de la carte…</div>,
});

interface Params {
  q: string;
  rayon: number;
  metier: string;
  source: DataSource;
  sansSite: boolean;
}

interface Result {
  source: DataSource;
  center: { lat: number; lng: number; label: string };
  results: Business[];
}

const RADII = [2, 5, 10, 20];
const TRADES: TradeFilter[] = ["tous", "restaurant", "coiffure", "artisan"];

export function Explorer({
  initial,
  saved: savedInitial,
  realAvailable,
  demoCities,
  tilesUrl,
}: {
  initial: Params;
  saved: Record<string, string>;
  realAvailable: boolean;
  demoCities: { name: string; cp: string }[];
  tilesUrl: string;
}) {
  const [form, setForm] = useState<Params>({ ...initial, metier: TRADES.includes(initial.metier as TradeFilter) ? initial.metier : "tous", rayon: RADII.includes(initial.rayon) ? initial.rayon : 5 });
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"liste" | "carte">("liste");
  const [saved, setSaved] = useState(savedInitial);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const listRef = useRef<HTMLUListElement>(null);

  const run = useCallback(async (p: Params) => {
    if (!p.q.trim()) {
      setError("Indiquez une ville ou un code postal.");
      return;
    }
    setLoading(true);
    setError(null);
    setSelectedId(null);
    const qs = new URLSearchParams({ q: p.q.trim(), rayon: String(p.rayon), metier: p.metier, source: p.source });
    const url = new URLSearchParams(qs);
    if (p.sansSite) url.set("sansSite", "1");
    window.history.replaceState(null, "", `?${url}`);
    try {
      const res = await fetch(`/api/commerces?${qs}`);
      const json = await res.json();
      if (!res.ok) {
        setData(null);
        setError(json.error ?? "Recherche impossible.");
      } else setData(json);
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Recherche initiale uniquement (paramètres de l'URL)
    if (!initial.q) return;
    const t = setTimeout(() => void run({ ...form }), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const results = useMemo(
    () => (data?.results ?? []).filter((r) => !form.sansSite || !r.website),
    [data, form.sansSite],
  );
  const withoutSite = (data?.results ?? []).filter((r) => !r.website).length;

  const select = (id: string, fromMap: boolean) => {
    setSelectedId(id);
    if (fromMap) {
      setView("liste");
      requestAnimationFrame(() =>
        listRef.current?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      );
    }
  };

  const save = (b: Business) => {
    setSavingId(b.externalId);
    startTransition(async () => {
      try {
        const { id } = await saveProspect(b);
        setSaved((s) => ({ ...s, [b.externalId]: id }));
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setSavingId(null);
      }
    });
  };

  const update = <K extends keyof Params>(k: K, v: Params[K]) => setForm((f) => ({ ...f, [k]: v }));
  const activeId = hoverId ?? selectedId;

  return (
    <div className="flex min-h-screen flex-col lg:h-screen">
      <div className="border-b border-encre/10 bg-ivoire-50 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-2xl text-encre sm:text-3xl">Explorateur de commerces</h1>
          {form.source === "demo" ? (
            <span className="rounded-full bg-cuivre-100 px-3 py-1 text-xs font-semibold text-cuivre-800">Données de démo — commerces fictifs</span>
          ) : (
            <span className="rounded-full bg-sauge-100 px-3 py-1 text-xs font-semibold text-sauge">Données réelles — Google Places</span>
          )}
        </div>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(180px,1.4fr)_120px_minmax(170px,1fr)_auto_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            void run(form);
          }}
        >
          <div>
            <label htmlFor="q" className={label}>Ville ou code postal</label>
            <input
              id="q"
              list="villes"
              value={form.q}
              onChange={(e) => update("q", e.target.value)}
              placeholder={form.source === "demo" ? "Ex. Lyon ou 69002" : "Ex. Annecy ou 74000"}
              className={input}
              autoComplete="off"
            />
            {form.source === "demo" && (
              <datalist id="villes">
                {demoCities.map((c) => <option key={c.name} value={c.name} />)}
              </datalist>
            )}
          </div>
          <div>
            <label htmlFor="rayon" className={label}>Rayon</label>
            <select id="rayon" value={form.rayon} onChange={(e) => update("rayon", Number(e.target.value))} className={input}>
              {RADII.map((r) => <option key={r} value={r}>{r} km</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="metier" className={label}>Métier</label>
            <select id="metier" value={form.metier} onChange={(e) => update("metier", e.target.value)} className={input}>
              {TRADES.map((t) => <option key={t} value={t}>{t === "tous" ? "Tous les métiers" : TRADE_LABELS[t]}</option>)}
            </select>
          </div>
          {realAvailable ? (
            <div>
              <span className={label}>Source</span>
              <div className="grid grid-cols-2 rounded-xl bg-ivoire-200 p-1 text-sm font-semibold">
                {(["demo", "google"] as const).map((s) => (
                  <button type="button" key={s} onClick={() => update("source", s)} className={`rounded-lg px-3 py-1.5 ${form.source === s ? "bg-white shadow-sm" : "text-encre/60"}`}>
                    {s === "demo" ? "Démo" : "Réelle"}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <span className="hidden xl:block" />
          )}
          <div className="flex items-end">
            <button type="submit" disabled={loading} className={`${btn.primary} w-full py-2.5 sm:w-auto`}>
              {loading ? "Recherche…" : "Rechercher"}
            </button>
          </div>
        </form>
        {!data && !loading && !error && form.source === "demo" && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-encre/50">Villes de démo :</span>
            {demoCities.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  const next = { ...form, q: c.name };
                  setForm(next);
                  void run(next);
                }}
                className="rounded-full bg-white px-3 py-1 ring-1 ring-encre/15 hover:ring-cuivre"
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <p role="alert" className="mx-4 mt-4 rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte sm:mx-6">{error}</p>}

      {data && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-encre/10 px-4 py-2.5 text-sm sm:px-6">
          <p className="text-encre/70">
            <strong className="text-encre">{results.length}</strong> commerce{results.length > 1 ? "s" : ""} autour de {data.center.label} ·{" "}
            <span className="text-cuivre-800">{withoutSite} sans site détecté</span>
          </p>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 select-none">
              <input
                type="checkbox"
                checked={form.sansSite}
                onChange={(e) => {
                  update("sansSite", e.target.checked);
                  const u = new URL(window.location.href);
                  if (e.target.checked) u.searchParams.set("sansSite", "1");
                  else u.searchParams.delete("sansSite");
                  window.history.replaceState(null, "", u);
                }}
                className="h-4 w-4 accent-cuivre"
              />
              Sans site uniquement
            </label>
            <div className="grid grid-cols-2 rounded-full bg-ivoire-200 p-0.5 text-xs font-semibold lg:hidden">
              {(["liste", "carte"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`rounded-full px-3 py-1 capitalize ${view === v ? "bg-white shadow-sm" : "text-encre/60"}`}>
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {data && (
        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(380px,0.9fr)_1.1fr]">
          <ul ref={listRef} className={`min-h-0 divide-y divide-encre/5 overflow-y-auto ${view === "carte" ? "hidden lg:block" : ""}`}>
            {results.map((b, i) => {
              const isActive = activeId === b.externalId;
              const prospectId = saved[b.externalId];
              return (
                <li
                  key={b.externalId}
                  data-id={b.externalId}
                  onMouseEnter={() => setHoverId(b.externalId)}
                  onMouseLeave={() => setHoverId(null)}
                  onClick={() => select(b.externalId, false)}
                  className={`cursor-pointer px-4 py-4 transition sm:px-6 ${isActive ? "bg-cuivre-100/50" : "hover:bg-white"} ${selectedId === b.externalId ? "shadow-[inset_3px_0_0_var(--color-cuivre)]" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold text-white ${b.website ? "bg-encre" : "bg-cuivre"}`}>{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-encre">{b.name}</h2>
                        {b.fictitious && <span className="rounded bg-encre/5 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-encre/60 uppercase">Fictif</span>}
                      </div>
                      <p className="text-sm text-encre/70">{b.activity} · {b.distanceKm} km</p>
                      <p className="mt-1 text-sm text-encre/60">{b.address}, {b.postalCode} {b.city}</p>
                      <p className="text-sm text-encre/60">{b.phone ?? <span className="italic text-encre/40">Téléphone non disponible</span>}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className={`rounded-full px-2 py-0.5 font-semibold ${b.website ? "bg-encre-100 text-encre-700" : "bg-cuivre-100 text-cuivre-800"}`}>
                          {b.website ? "Site détecté" : "Aucun site détecté"}
                        </span>
                        <span className="text-encre/45">Source : {b.sourceLabel}</span>
                      </div>
                    </div>
                    <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                      {prospectId ? (
                        <Link href={`/app/prospects/${prospectId}`} className={`${btn.small} border-sauge/30 bg-sauge-100 text-sauge`}>
                          ✓ Voir la fiche
                        </Link>
                      ) : (
                        <button onClick={() => save(b)} disabled={savingId === b.externalId} className={btn.small}>
                          {savingId === b.externalId ? "…" : "+ Enregistrer comme prospect"}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
            {results.length === 0 && (
              <li className="px-6 py-16 text-center text-encre/50">Aucun commerce ne correspond. Élargissez le rayon ou changez de métier.</li>
            )}
          </ul>
          <div className={`relative min-h-[420px] border-encre/10 lg:sticky lg:top-0 lg:h-full lg:border-l ${view === "liste" ? "hidden lg:block" : "h-[70vh]"}`}>
            <ExplorerMap
              results={results}
              center={data.center}
              radiusKm={form.rayon}
              activeId={activeId}
              focusId={selectedId}
              tilesUrl={tilesUrl}
              onSelect={(id) => select(id, true)}
              onHover={setHoverId}
            />
          </div>
        </div>
      )}

      {!data && !loading && (
        <div className="m-auto max-w-md px-6 py-16 text-center">
          <img src="/photos/restaurant-cafe.jpg" alt="" className="mx-auto h-40 w-full rounded-3xl object-cover opacity-90" />
          <p className="mt-6 font-display text-2xl text-encre">Par où commencer ?</p>
          <p className="mt-2 text-encre/60">Choisissez une ville, un rayon et un métier, puis lancez la recherche.</p>
        </div>
      )}
    </div>
  );
}
