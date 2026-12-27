"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildCards, libraryFilters, searchCards, type LibraryCard, type LibraryData } from "@/lib/catalog/library-cards";
import { FAMILIES, UNIVERSES } from "@/lib/catalog/universes";
import { DeviceToggle, PreviewFrame, type Device } from "./ModelGallery";

const PAGE = 12;
const familyName = (id: string) => FAMILIES.find((f) => f.id === id)?.name ?? "";

/** Un groupe de filtres : « Tous » puis une pastille par valeur, sur une ligne qui défile sur mobile. */
function Filter({ label, name, value, options, onChange }: { label: string; name: string; value: string; options: { id: string; name: string; count: number }[]; onChange: (v: string) => void }) {
  return (
    <div className="ml-filter" role="group" aria-label={label} data-filtre={name}>
      <span className="ml-filter-label">{label}</span>
      <div className="ml-chips">
        <button type="button" aria-pressed={!value} onClick={() => onChange("")} data-valeur="">Tous</button>
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(value === o.id ? "" : o.id)} data-valeur={o.id} disabled={!o.count && value !== o.id}>
            {o.name}
            <span className="ml-chip-n">{o.count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Bibliothèque de modèles : chaque fiche montre un modèle (grande prévisualisation ordinateur et mobile, nom, métier,
 * univers graphique, description, caractéristiques) avec « Prévisualiser » et « Sélectionner ».
 * Filtres par métier, par style graphique et par type de site ; recherche libre.
 */
export function ModelLibrary({
  data,
  initial = {},
  useBase,
  extra = "",
  target,
  available,
  suggested,
}: {
  data: LibraryData;
  /** Filtres à l'arrivée : « metier » accepte une famille de métiers ou un métier précis, « style » une famille ou un univers. */
  initial?: { metier?: string; style?: string; type?: string; q?: string };
  /** Adresse du parcours de création (« /modeles/utiliser » ou « /app/modeles/utiliser »). */
  useBase: string;
  /** Paramètres ajoutés au lien de création (prospect déjà choisi). */
  extra?: string;
  /** Commerce pour lequel on choisit un modèle. */
  target?: string;
  /** Espace de travail : nombre de prospects confirmés disponibles par métier. */
  available?: Record<string, number>;
  /** Métier conseillé pour le commerce : ses modèles passent en tête. */
  suggested?: string;
}) {
  const cards = useMemo(() => buildCards(data), [data]);
  const filters = useMemo(() => libraryFilters(cards), [cards]);
  const tradeIds = useMemo(() => new Set(data.trades.map((t) => t.id)), [data]);
  const [profession, setProfession] = useState(initial.metier && filters.professions.some((p) => p.id === initial.metier) ? initial.metier : "");
  // Métier précis (arrivée depuis une fiche prospect ou une démonstration) : il prend le pas sur la famille de métiers.
  const [trade, setTrade] = useState(initial.metier && tradeIds.has(initial.metier) ? initial.metier : "");
  const [family, setFamily] = useState(initial.style && filters.families.some((f) => f.id === initial.style) ? initial.style : "");
  const [style, setStyle] = useState(initial.style && cards.some((c) => c.style === initial.style) ? initial.style : "");
  const [kind, setKind] = useState(initial.type && filters.kinds.some((k) => k.id === initial.type) ? initial.type : "");
  const [query, setQuery] = useState(initial.q ?? "");
  const [shown, setShown] = useState(PAGE);
  const [preview, setPreview] = useState<{ id: string; device: Device } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  // Chaque filtre se compte sur les modèles que laissent passer les autres filtres : on voit où mène un clic.
  const pass = (c: LibraryCard, skip?: "metier" | "style" | "type") =>
    (skip === "metier" || (trade ? c.trade === trade : !profession || c.profession === profession)) &&
    (skip === "style" || (style ? c.style === style : !family || c.family === family)) &&
    (skip === "type" || !kind || c.kind === kind);
  const searched = useMemo(() => searchCards(query, cards), [query, cards]);
  const listed = useMemo(() => {
    const out = searched.filter((c) => pass(c));
    // Le métier conseillé pour ce commerce passe en tête, sans rien retirer.
    return suggested ? [...out.filter((c) => c.trade === suggested), ...out.filter((c) => c.trade !== suggested)] : out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searched, profession, trade, family, style, kind, suggested]);
  const count = (skip: "metier" | "style" | "type", test: (c: LibraryCard) => boolean) => searched.filter((c) => pass(c, skip) && test(c)).length;
  const active = Boolean(profession || trade || family || style || kind || query.trim());
  const tradeName = data.trades.find((t) => t.id === trade)?.name;
  const styleName = UNIVERSES.find((u) => u.id === style)?.name ?? cards.find((c) => c.style === style)?.styleName;

  // Les filtres restent dans l'adresse : la page se partage et se retrouve telle quelle.
  useEffect(() => {
    const url = new URL(window.location.href);
    const set = (k: string, v: string) => (v ? url.searchParams.set(k, v) : url.searchParams.delete(k));
    set("metier", trade || profession);
    set("style", style || family);
    set("type", kind);
    set("q", query.trim());
    window.history.replaceState(null, "", url);
  }, [profession, trade, family, style, kind, query]);

  const change = (fn: () => void) => {
    fn();
    setShown(PAGE);
  };
  const reset = () => change(() => { setProfession(""); setTrade(""); setFamily(""); setStyle(""); setKind(""); setQuery(""); });

  const current = preview ? (listed.find((c) => c.id === preview.id) ?? cards.find((c) => c.id === preview.id) ?? null) : null;
  const rank = current ? listed.indexOf(current) : -1;
  const step = (d: number) => {
    if (!preview || rank < 0) return;
    const next = listed[(rank + d + listed.length) % listed.length];
    if (next) setPreview({ ...preview, id: next.id });
  };
  // La fenêtre d'aperçu se ferme avec Échap, se parcourt aux flèches et bloque le défilement de la page.
  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, rank, listed]);

  const hrefFor = (c: LibraryCard) => `${useBase}?${c.use}${extra}`;
  const open = (c: LibraryCard) => setPreview({ id: c.id, device: window.innerWidth < 700 ? "mobile" : "ordinateur" });

  return (
    <div className="ml" data-bibliotheque ref={top}>
      <div className="mg-search">
        <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
        <input type="search" value={query} onChange={(e) => change(() => setQuery(e.target.value))} placeholder="Rechercher : barbier, sushi, luxe, galaxie, vigneron…" aria-label="Rechercher un modèle" data-recherche />
        {query && <button type="button" onClick={() => change(() => setQuery(""))} aria-label="Effacer la recherche" className="mg-clear">×</button>}
      </div>

      <div className="ml-filters">
        <Filter label="Métier" name="metier" value={trade ? "" : profession} onChange={(v) => change(() => { setTrade(""); setProfession(v); })}
          options={filters.professions.map((p) => ({ ...p, count: count("metier", (c) => c.profession === p.id) }))} />
        <Filter label="Style graphique" name="style" value={style ? "" : family} onChange={(v) => change(() => { setStyle(""); setFamily(v); })}
          options={filters.families.map((f) => ({ ...f, count: count("style", (c) => c.family === f.id) }))} />
        <Filter label="Type de site" name="type" value={kind} onChange={(v) => change(() => setKind(v))}
          options={filters.kinds.map((k) => ({ ...k, count: count("type", (c) => c.kind === k.id) }))} />
      </div>

      <div className="ml-bar">
        <p className="ml-count" role="status" data-nombre={listed.length}>
          <strong>{listed.length}</strong> modèle{listed.length > 1 ? "s" : ""}
          {target ? ` pour ${target}` : ""}
          {trade && tradeName && <button type="button" className="ml-tag" onClick={() => change(() => setTrade(""))} data-retirer-metier>Métier : {tradeName} <span aria-hidden>×</span></button>}
          {style && styleName && <button type="button" className="ml-tag" onClick={() => change(() => setStyle(""))} data-retirer-style>Univers : {styleName} <span aria-hidden>×</span></button>}
        </p>
        {active && <button type="button" className="ml-reset" onClick={reset} data-tout-afficher>Tout afficher</button>}
      </div>

      {listed.length === 0 ? (
        <p className="ml-none" data-aucun>
          Aucun modèle ne correspond à ces filtres. <button type="button" className="underline underline-offset-2" onClick={reset}>Tout afficher</button>
        </p>
      ) : (
        <div className="ml-grid">
          {listed.slice(0, shown).map((c, i) => {
            const ready = available?.[c.trade] ?? 0;
            return (
              <article key={c.id} className="ml-card" data-modele={c.id} data-origine={c.origin} data-univers={c.style} style={{ ["--c" as string]: c.accent }}>
                <button type="button" className="ml-shot" onClick={() => open(c)} aria-label={`Prévisualiser le modèle ${c.name}`}>
                  <span className="ml-desk">
                    <img src={c.thumb} alt={`Capture du modèle ${c.name} sur ordinateur (commerce fictif ${c.business})`} loading={i < 4 ? "eager" : "lazy"} decoding="async" />
                  </span>
                  <span className="ml-phone" aria-hidden>
                    <img src={c.thumbMobile} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="ml-badge" data-nom-univers>{c.styleName}</span>
                  {c.trade === suggested && <span className="mg-all-suggested" data-conseille>Conseillé pour ce commerce</span>}
                </button>
                <div className="ml-body">
                  <p className="ml-meta">
                    <span data-secteur>{c.tradeName}</span>
                    <span aria-hidden>·</span>
                    <span data-famille>{familyName(c.family)}</span>
                    {ready > 0 && <span className="mg-count" title={`${ready} prospect${ready > 1 ? "s" : ""} confirmé${ready > 1 ? "s" : ""} disponible${ready > 1 ? "s" : ""} pour ce métier`} data-metier-prospects>{ready}</span>}
                  </p>
                  <h3 className="ml-name">{c.name}</h3>
                  <p className="ml-pitch">{c.pitch}</p>
                  <ul className="ml-features">
                    {c.features.map((f) => <li key={f}>{f}</li>)}
                  </ul>
                  <p className="ml-fictif" data-fictif>Démonstration : {c.business}, commerce fictif à {c.city}.</p>
                  <div className="ml-actions">
                    <button type="button" className="mg-btn mg-btn-ghost" onClick={() => open(c)} data-previsualiser>Prévisualiser</button>
                    <a href={hrefFor(c)} className="mg-btn mg-btn-main" data-selectionner data-use-model>Sélectionner</a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {listed.length > shown && (
        <div className="ml-more">
          <button type="button" className="mg-btn mg-btn-ghost" onClick={() => setShown((n) => n + PAGE)} data-afficher-plus>
            Afficher plus de modèles ({listed.length - shown} restant{listed.length - shown > 1 ? "s" : ""})
          </button>
        </div>
      )}

      {/* Aperçu : la démonstration complète, sur ordinateur ou sur mobile */}
      {preview && current && (
        <div className="mg-modal" role="dialog" aria-modal aria-label={`Aperçu du modèle ${current.name}`} data-preview>
          <div className="mg-modal-bar">
            <div className="ml-modal-title">
              <strong>{current.name}</strong>
              <span>{current.tradeName} · {current.styleName}</span>
            </div>
            <DeviceToggle value={preview.device} onChange={(d) => setPreview({ ...preview, device: d })} label="Appareil de l'aperçu" />
            <div className="mg-modal-actions">
              {listed.length > 1 && rank >= 0 && (
                <>
                  <button type="button" onClick={() => step(-1)} className="mg-close" aria-label="Modèle précédent" data-precedent>‹</button>
                  <button type="button" onClick={() => step(1)} className="mg-close" aria-label="Modèle suivant" data-suivant>›</button>
                </>
              )}
              <a href={current.demo} target="_blank" rel="noreferrer" className="mg-btn mg-btn-ghost mg-hide-s">Ouvrir dans un onglet</a>
              <a href={hrefFor(current)} className="mg-btn mg-btn-main" data-use-model>Sélectionner</a>
              <button type="button" onClick={() => setPreview(null)} className="mg-close" aria-label="Fermer l'aperçu">×</button>
            </div>
          </div>
          <PreviewFrame key={current.id} src={current.demo} device={preview.device} title={`${current.business} — ${current.styleName}`} />
        </div>
      )}
    </div>
  );
}
