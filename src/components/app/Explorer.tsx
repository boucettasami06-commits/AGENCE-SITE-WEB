"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { saveProspect } from "@/app/actions";
import type { Business, DataSource, SiteStatus } from "@/lib/types";
import type { GlobePoint, GlobeTarget } from "./Globe";

const Globe = dynamic(() => import("./Globe"), { ssr: false });
const ExplorerMap = dynamic(() => import("./ExplorerMap"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-white/50">Chargement du plan…</div>,
});

type Filter = "opportunites" | "aucun" | "faible" | "tous";

interface Params {
  q: string;
  rayon: number;
  metier: string;
  source: DataSource;
  filtre: Filter;
}

interface Result {
  source: DataSource;
  center: { lat: number; lng: number; label: string };
  scope: "ville" | "pays";
  results: Business[];
}

const RADII = [2, 5, 10, 20, 50];
const TRADE_IDEAS = ["Barbier", "Salon de coiffure", "Restaurant", "Pizzeria", "Crêperie", "Bistrot", "Plombier", "Électricien", "Menuisier", "Serrurier"];

const STATUS: Record<SiteStatus, { label: string; dot: string; pill: string; badge: string }> = {
  aucun: { label: "Aucun site détecté", dot: "bg-emerald-400", pill: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30", badge: "bg-emerald-500 shadow-[0_0_14px_1px_rgb(34_197_94/0.7)]" },
  faible: { label: "Site à améliorer", dot: "bg-rose-500", pill: "bg-rose-500/15 text-rose-300 ring-rose-400/30", badge: "bg-rose-500 shadow-[0_0_14px_1px_rgb(244_63_94/0.7)]" },
  correct: { label: "Site correct", dot: "bg-slate-400", pill: "bg-white/8 text-white/60 ring-white/15", badge: "bg-slate-500" },
};

const stars = {
  backgroundImage:
    "radial-gradient(circle, rgb(255 255 255 / .8) 0.8px, transparent 1.3px), radial-gradient(circle, rgb(255 255 255 / .45) 0.7px, transparent 1.2px), radial-gradient(circle, rgb(255 255 255 / .3) 0.6px, transparent 1.1px)",
  backgroundSize: "170px 150px, 110px 190px, 70px 90px",
  backgroundPosition: "10px 20px, 60px 90px, 30px 40px",
};
const field =
  "w-full rounded-xl border border-white/15 bg-white/[0.07] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none backdrop-blur transition focus:border-ciel-300 focus:bg-white/10";
const lbl = "mb-1.5 block text-[11px] font-semibold tracking-wider text-white/55 uppercase";
const small =
  "inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50";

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
  const [form, setForm] = useState<Params>({ ...initial, rayon: RADII.includes(initial.rayon) ? initial.rayon : 5 });
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stage, setStage] = useState<"globe" | "plan">("globe");
  const [saved, setSaved] = useState(savedInitial);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const listRef = useRef<HTMLUListElement>(null);
  const zoomTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncUrl = (p: Params) => {
    const url = new URLSearchParams({ q: p.q.trim(), rayon: String(p.rayon), source: p.source });
    if (p.metier.trim()) url.set("metier", p.metier.trim());
    if (p.filtre !== "opportunites") url.set("filtre", p.filtre);
    window.history.replaceState(null, "", `?${url}`);
  };

  const run = useCallback(async (p: Params) => {
    if (!p.q.trim()) {
      setError("Indiquez une ville, un code postal ou un pays.");
      return;
    }
    setLoading(true);
    setError(null);
    setSelectedId(null);
    if (zoomTimer.current) clearTimeout(zoomTimer.current);
    syncUrl(p);
    const qs = new URLSearchParams({ q: p.q.trim(), rayon: String(p.rayon), metier: p.metier.trim(), source: p.source });
    try {
      const res = await fetch(`/api/commerces?${qs}`);
      const json = await res.json();
      if (!res.ok) {
        setData(null);
        setError(json.error ?? "Recherche impossible.");
      } else {
        setData(json);
        // La planète vole vers la zone ; pour une ville, on enchaîne sur le plan détaillé.
        setStage("globe");
        if (zoomTimer.current) clearTimeout(zoomTimer.current);
        if ((json as Result).scope === "ville") zoomTimer.current = setTimeout(() => setStage("plan"), 3000);
      }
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

  const all = useMemo(() => data?.results ?? [], [data]);
  const counts = useMemo(
    () => ({
      aucun: all.filter((r) => r.siteStatus === "aucun").length,
      faible: all.filter((r) => r.siteStatus === "faible").length,
      correct: all.filter((r) => r.siteStatus === "correct").length,
    }),
    [all],
  );
  const results = useMemo(
    () =>
      all.filter((r) =>
        form.filtre === "tous" ? true : form.filtre === "opportunites" ? r.siteStatus !== "correct" : r.siteStatus === form.filtre,
      ),
    [all, form.filtre],
  );
  const points: GlobePoint[] = useMemo(
    () => results.map((r) => ({ id: r.externalId, name: r.name, lat: r.lat, lng: r.lng, status: r.siteStatus })),
    [results],
  );
  const target: GlobeTarget | null = useMemo(
    () => (data ? { lat: data.center.lat, lng: data.center.lng, scope: data.scope } : null),
    [data],
  );

  const select = useCallback((id: string, fromStage: boolean) => {
    setSelectedId(id);
    if (fromStage) {
      requestAnimationFrame(() =>
        listRef.current?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      );
    }
  }, []);
  const selectFromStage = useCallback((id: string) => select(id, true), [select]);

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
  const setFilter = (f: Filter) => {
    const next = { ...form, filtre: f };
    setForm(next);
    syncUrl(next);
  };
  const quick = (q: string) => {
    const next = { ...form, q };
    setForm(next);
    void run(next);
  };
  const activeId = hoverId ?? selectedId;
  const demo = form.source === "demo";

  const FILTERS: { id: Filter; label: string; n: number; dot?: string }[] = [
    { id: "opportunites", label: "Opportunités", n: counts.aucun + counts.faible },
    { id: "aucun", label: "Sans site", n: counts.aucun, dot: STATUS.aucun.dot },
    { id: "faible", label: "Site à améliorer", n: counts.faible, dot: STATUS.faible.dot },
    { id: "tous", label: "Tous", n: all.length },
  ];

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#070b1c] font-jakarta text-white lg:h-screen">
      <div className="absolute inset-0 -z-10" style={stars} aria-hidden />
      <div className="absolute top-[-25%] left-1/2 -z-10 h-[60%] w-[80%] -translate-x-1/2 rounded-full bg-ciel/15 blur-[120px]" aria-hidden />

      {/* Recherche */}
      <div className={`relative z-20 px-4 sm:px-6 ${data ? "border-b border-white/10 py-4" : "pt-8 sm:pt-12"}`}>
        <div className={data ? "" : "mx-auto max-w-3xl text-center"}>
          <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${data ? "justify-between" : "justify-center"}`}>
            <h1 className={`font-bold tracking-[-0.03em] ${data ? "text-xl sm:text-2xl" : "w-full text-3xl text-balance [text-shadow:0_0_30px_rgb(157_188_250/0.45)] sm:text-[2.6rem] sm:leading-[1.1]"}`}>
              {data ? "Explorateur de commerces" : "Où cherchez-vous vos prochains clients ?"}
            </h1>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${demo ? "bg-amber-400/15 text-amber-200 ring-amber-300/30" : "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30"}`}>
              {demo ? "Données de démo — commerces fictifs" : "Données réelles — Google Places"}
            </span>
          </div>
          {!data && (
            <p className="mx-auto mt-3 max-w-xl text-white/60">
              Une ville, un code postal ou un pays, et le type de commerce que vous visez. Devanto fait ressortir ceux qui n&apos;ont pas de site et ceux dont le site est à refaire.
            </p>
          )}
          <form
            className={`mt-5 grid grid-cols-2 gap-3 text-left ${realAvailable ? "xl:grid-cols-[1.3fr_1.2fr_110px_auto_auto]" : "xl:grid-cols-[1.3fr_1.2fr_110px_auto]"} ${data ? "" : "rounded-3xl border border-white/12 bg-white/[0.05] p-4 backdrop-blur-md sm:p-5"}`}
            onSubmit={(e) => {
              e.preventDefault();
              void run(form);
            }}
          >
            <div className="col-span-2 xl:col-span-1">
              <label htmlFor="q" className={lbl}>Ville, code postal ou pays</label>
              <input id="q" list="lieux" value={form.q} onChange={(e) => update("q", e.target.value)} placeholder={demo ? "Ex. Lyon, 69002 ou France" : "Ex. Annecy, 74000 ou Belgique"} className={field} autoComplete="off" />
              {demo && (
                <datalist id="lieux">
                  <option value="France" />
                  {demoCities.map((c) => <option key={c.name} value={c.name} />)}
                </datalist>
              )}
            </div>
            <div>
              <label htmlFor="metier" className={lbl}>Type de commerce</label>
              <input id="metier" list="metiers" value={form.metier} onChange={(e) => update("metier", e.target.value)} placeholder="Ex. barbier (vide = tous)" className={field} autoComplete="off" />
              <datalist id="metiers">
                {TRADE_IDEAS.map((t) => <option key={t} value={t} />)}
              </datalist>
            </div>
            <div>
              <label htmlFor="rayon" className={lbl}>Rayon</label>
              <select id="rayon" value={form.rayon} onChange={(e) => update("rayon", Number(e.target.value))} className={`${field} [&>option]:text-encre`}>
                {RADII.map((r) => <option key={r} value={r}>{r} km</option>)}
              </select>
            </div>
            {realAvailable && (
              <div className="col-span-2 xl:col-span-1">
                <span className={lbl}>Source</span>
                <div className="grid grid-cols-2 rounded-xl bg-white/[0.07] p-1 text-sm font-semibold">
                  {(["demo", "google"] as const).map((s) => (
                    <button type="button" key={s} onClick={() => update("source", s)} className={`rounded-lg px-3 py-1.5 ${form.source === s ? "bg-white text-encre shadow-sm" : "text-white/60"}`}>
                      {s === "demo" ? "Démo" : "Réelle"}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="col-span-2 flex items-end xl:col-span-1">
              <button type="submit" disabled={loading} className="w-full rounded-xl bg-ciel px-6 py-2.5 text-sm font-semibold text-white shadow-[0_0_30px_-6px_rgb(61_123_240/0.9),inset_0_1px_0_rgb(255_255_255/0.35)] transition hover:bg-ciel-400 disabled:opacity-60">
                {loading ? "Recherche…" : "Rechercher"}
              </button>
            </div>
          </form>
          {!data && demo && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
              <span className="text-white/45">Essayer :</span>
              {["France", ...demoCities.map((c) => c.name)].map((c) => (
                <button key={c} type="button" onClick={() => quick(c)} className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-white/85 transition hover:border-ciel-300 hover:bg-white/10">
                  {c}
                </button>
              ))}
            </div>
          )}
          {error && <p role="alert" className="mt-4 rounded-xl bg-rose-500/15 px-4 py-3 text-left text-sm text-rose-200 ring-1 ring-rose-400/30">{error}</p>}
        </div>
      </div>

      {data && (
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 text-sm sm:px-6">
          <p className="text-white/65">
            <strong className="text-white">{results.length}</strong> commerce{results.length > 1 ? "s" : ""} {data.scope === "pays" ? "en" : "autour de"} {data.center.label}
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer les commerces">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={form.filtre === f.id}
                onClick={() => setFilter(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${form.filtre === f.id ? "bg-white text-encre ring-white" : "bg-white/[0.05] text-white/75 ring-white/15 hover:ring-white/40"}`}
              >
                {f.dot && <span className={`h-2 w-2 rounded-full ${f.dot}`} />}
                {f.label} <span className="tabular-nums opacity-60">{f.n}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={data ? "flex min-h-0 flex-1 flex-col-reverse lg:grid lg:grid-cols-[minmax(400px,0.9fr)_1.1fr]" : "relative z-10 flex min-h-0 flex-1 flex-col"}>
        {data && (
          <ul ref={listRef} className="relative z-10 min-h-0 divide-y divide-white/8 lg:overflow-y-auto">
            {results.map((b, i) => {
              const isActive = activeId === b.externalId;
              const prospectId = saved[b.externalId];
              const st = STATUS[b.siteStatus];
              return (
                <li
                  key={b.externalId}
                  data-id={b.externalId}
                  onMouseEnter={() => setHoverId(b.externalId)}
                  onMouseLeave={() => setHoverId(null)}
                  onClick={() => select(b.externalId, false)}
                  className={`cursor-pointer px-4 py-4 transition sm:px-6 ${isActive ? "bg-white/[0.08]" : "hover:bg-white/[0.04]"} ${selectedId === b.externalId ? "shadow-[inset_3px_0_0_var(--color-ciel-300)]" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${st.badge}`}>{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-white">{b.name}</h2>
                        {b.fictitious && <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white/60 uppercase">Fictif</span>}
                      </div>
                      <p className="text-sm text-white/65">{b.activity} · {data.scope === "pays" ? b.city : `${b.distanceKm} km`}</p>
                      <p className="mt-1 text-sm text-white/50">{b.address}, {b.postalCode} {b.city}</p>
                      <p className="text-sm text-white/50">{b.phone ?? <span className="text-white/35 italic">Téléphone non disponible</span>}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-semibold ring-1 ${st.pill}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                        <span className="text-white/40">Source : {b.sourceLabel}</span>
                      </div>
                      {b.siteStatus === "faible" && (
                        <ul className="mt-2 space-y-0.5 text-xs text-rose-200/85">
                          {b.siteIssues.map((s) => <li key={s}>• {s}</li>)}
                        </ul>
                      )}
                      {b.website && <p className="mt-1 truncate text-xs text-white/40">{b.website.replace(/^https?:\/\/(www\.)?/, "")}</p>}
                    </div>
                    <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                      {prospectId ? (
                        <Link href={`/app/prospects/${prospectId}`} className={`${small} border-emerald-400/40 bg-emerald-400/15 text-emerald-200`}>
                          ✓ Voir la fiche
                        </Link>
                      ) : (
                        <button onClick={() => save(b)} disabled={savingId === b.externalId} className={`${small} border-white/20 bg-white/[0.06] text-white hover:border-ciel-300 hover:bg-white/10`}>
                          {savingId === b.externalId ? "…" : "+ Enregistrer comme prospect"}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
            {results.length === 0 && (
              <li className="px-6 py-16 text-center text-white/50">Aucun commerce ne correspond. Élargissez le rayon, changez de type de commerce ou de filtre.</li>
            )}
          </ul>
        )}

        {/* Scène : la planète, ou le plan détaillé une fois la recherche faite */}
        <div className={data ? "relative h-[46vh] shrink-0 border-white/10 lg:sticky lg:top-0 lg:h-full lg:border-l" : "relative min-h-[46vh] flex-1"}>
          <div className={`absolute inset-0 ${stage === "plan" && data ? "invisible" : ""}`}>
            <Globe target={target} points={points} activeId={activeId} onSelect={selectFromStage} onHover={setHoverId} />
          </div>
          {data && stage === "plan" && (
            <div className="absolute inset-0">
              <ExplorerMap results={results} center={data.center} radiusKm={form.rayon} activeId={activeId} focusId={selectedId} tilesUrl={tilesUrl} onSelect={selectFromStage} onHover={setHoverId} />
            </div>
          )}
          {data && (
            <>
              <div className="absolute top-3 right-3 z-[1100] grid grid-cols-2 rounded-full bg-[#070b1c]/80 p-1 text-xs font-semibold ring-1 ring-white/15 backdrop-blur">
                {(["globe", "plan"] as const).map((v) => (
                  <button key={v} type="button" aria-pressed={stage === v} onClick={() => { if (zoomTimer.current) clearTimeout(zoomTimer.current); setStage(v); }} className={`rounded-full px-3.5 py-1.5 ${stage === v ? "bg-white text-encre" : "text-white/70"}`}>
                    {v === "globe" ? "Planète" : "Plan détaillé"}
                  </button>
                ))}
              </div>
              <div className="absolute bottom-3 left-3 z-[1100] flex flex-wrap gap-x-4 gap-y-1 rounded-2xl bg-[#070b1c]/80 px-3.5 py-2 text-xs text-white/80 ring-1 ring-white/15 backdrop-blur">
                {(["aucun", "faible", "correct"] as const).map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${STATUS[s].dot}`} />
                    {STATUS[s].label}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
