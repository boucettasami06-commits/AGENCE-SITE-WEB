"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { searchTrades, type TradeCard } from "@/lib/catalog/search";

export type Device = "ordinateur" | "mobile";
interface Sector { id: string; name: string; short: string }
interface Variant { id: string; name: string; pitch: string }

const thumb = (trade: string, variant: string, device: Device) => `/modeles/vignettes/${trade}-${variant}${device === "mobile" ? "-m" : ""}.webp`;
const demoHref = (trade: string, variant: string) => `/modeles/${trade}/${variant}`;

/** Onglet « Tous les modèles » : tous les secteurs mélangés. */
const EVERY = "tous";

/** Libellé du choix « tous les modèles » de chaque secteur. */
const ALL_LABEL: Record<string, string> = {
  restauration: "Tous les restaurants",
  beaute: "Tous les salons et instituts",
  sante: "Tous les cabinets",
  sport: "Tous les clubs et salles",
  habitat: "Tous les artisans",
  automobile: "Tous les garages",
  hebergement: "Tous les hébergements",
  boutiques: "Toutes les boutiques",
  creatifs: "Tous les créatifs",
  services: "Tous les services",
  immobilier: "Toutes les agences immobilières",
};

export function DeviceToggle({ value, onChange, label }: { value: Device; onChange: (d: Device) => void; label: string }) {
  return (
    <div className="mg-toggle" role="group" aria-label={label}>
      {(["ordinateur", "mobile"] as const).map((d) => (
        <button key={d} type="button" aria-pressed={value === d} onClick={() => onChange(d)} data-device-btn={d}>
          <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {d === "ordinateur" ? <path d="M3 5h18v11H3zM8 20h8M12 16v4" /> : <path d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2" />}
          </svg>
          <span>{d === "ordinateur" ? "Ordinateur" : "Mobile"}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Galerie des modèles : secteurs, métiers du secteur, recherche (y compris par mots voisins),
 * puis les trois styles du métier choisi avec leur démonstration et leur bouton « Utiliser ce modèle ».
 */
export function ModelGallery({
  trades,
  sectors,
  variants,
  initial,
  useBase,
  extra = "",
  target,
  available,
  suggested,
  steps = false,
  tradeStep = 1,
  back,
  focus = false,
  proposed = false,
}: {
  /** Étape « style » seule : les trois styles du modèle retenu s'affichent d'emblée ; la recherche et la liste des métiers n'apparaissent que sur « Changer de modèle ». */
  focus?: boolean;
  /** Le modèle ouvert est une proposition par défaut (métier non reconnu) : on le dit, et on invite à en changer. */
  proposed?: boolean;
  /** Numéro affiché devant le choix du métier (2 quand le format a déjà été choisi). */
  tradeStep?: number;
  /** Retour à l'étape précédente du parcours (changer de format). */
  back?: { href: string; label: string };
  /** Métier conseillé pour le commerce (placé en tête de son secteur, sans être ouvert d'office). */
  suggested?: string;
  /** Parcours en deux étapes numérotées : le modèle du métier, puis le style. */
  steps?: boolean;
  /** Espace de travail : nombre de prospects confirmés disponibles par métier. */
  available?: Record<string, number>;
  trades: TradeCard[];
  sectors: Sector[];
  variants: Variant[];
  /** Métier ouvert à l'arrivée. */
  initial?: string;
  /** Adresse du parcours de création (« /modeles/utiliser » ou « /app/modeles/utiliser »). */
  useBase: string;
  /** Paramètres ajoutés au lien de création (prospect déjà choisi). */
  extra?: string;
  /** Commerce pour lequel on choisit un modèle. */
  target?: string;
}) {
  const opened = trades.find((t) => t.id === initial);
  const hint = trades.find((t) => t.id === suggested);
  const first = opened ?? hint ?? trades[0];
  const [tradeId, setTradeId] = useState(first?.id ?? "");
  // À l'arrivée, sans métier demandé : tous les modèles mélangés (ou le secteur du métier conseillé).
  const [sector, setSector] = useState(opened?.sector ?? hint?.sector ?? EVERY);
  const [query, setQuery] = useState("");
  const [device, setDevice] = useState<Device>("ordinateur");
  const [preview, setPreview] = useState<{ variant: string; device: Device } | null>(null);
  // « Tous » : les modèles du secteur en vignettes, avant de choisir le métier (ouvert d'office sans métier demandé).
  const [all, setAll] = useState(!opened);
  // Étape « style » : la liste des métiers reste fermée tant qu'on ne demande pas à changer de modèle.
  const [browse, setBrowse] = useState(false);
  const compact = focus && !browse && Boolean(opened);
  const panel = useRef<HTMLDivElement>(null);
  // Étape « style » : on arrive d'une page de formats souvent déroulée jusqu'en bas ; celle-ci s'ouvre en haut.
  useEffect(() => {
    if (focus) window.scrollTo(0, 0);
  }, [focus]);

  const hits = useMemo(() => (query.trim() ? searchTrades(query, trades) : null), [query, trades]);
  // « Tous les modèles » : les secteurs entrelacés, pour que tous les genres de sites se mélangent dès l'ouverture.
  const mixed = useMemo(() => {
    const groups = sectors.map((s) => trades.filter((t) => t.sector === s.id));
    const out: TradeCard[] = [];
    for (let i = 0; groups.some((g) => i < g.length); i++) for (const g of groups) if (g[i]) out.push(g[i]);
    return out;
  }, [trades, sectors]);
  const everything = sector === EVERY;
  const inSector = everything ? mixed : trades.filter((t) => t.sector === sector);
  const listed = hits ?? (hint && inSector.includes(hint) && !everything ? [hint, ...inSector.filter((t) => t !== hint)] : inSector);
  const sectorReady = available ? listed.reduce((sum, t) => sum + (available[t.id] ?? 0), 0) : 0;
  const totalReady = available ? trades.reduce((sum, t) => sum + (available[t.id] ?? 0), 0) : 0;
  // Pendant la recherche, le métier le plus proche s'affiche tout de suite.
  const trade = (hits ? (hits.find((t) => t.id === tradeId) ?? hits[0]) : trades.find((t) => t.id === tradeId)) ?? null;
  const hrefFor = (variant: string) => (trade ? `${useBase}?metier=${trade.id}&style=${variant}${extra}` : useBase);

  const choose = (id: string) => {
    setTradeId(id);
    setAll(false);
    const t = trades.find((x) => x.id === id);
    if (t && !hits) setSector(t.sector);
    const url = new URL(window.location.href);
    url.searchParams.set("metier", id);
    window.history.replaceState(null, "", url);
    // Sur un petit écran, les trois modèles sont sous la liste : on y descend.
    if (window.innerWidth < 900) requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  // La fenêtre d'aperçu se ferme avec Échap et bloque le défilement de la page.
  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPreview(null);
    document.addEventListener("keydown", onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [preview]);

  if (!first) return <p className="mg-empty">Les modèles arrivent bientôt.</p>;

  return (
    <div className="mg" data-gallery data-style-seul={compact ? "" : undefined}>
      {/* Recherche */}
      <div className="mg-search" hidden={compact}>
        <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un métier : sushi, barbier, food truck, plombier…"
          aria-label="Rechercher un métier"
          data-gallery-search
        />
        {query && <button type="button" onClick={() => setQuery("")} aria-label="Effacer la recherche" className="mg-clear">×</button>}
      </div>

      {/* Secteurs */}
      {!hits && !compact && (
        <div className="mg-sectors" role="tablist" aria-label="Secteurs">
          <button type="button" role="tab" aria-selected={everything} data-sector={EVERY} className="mg-sector" onClick={() => { setSector(EVERY); setAll(true); }}>
            <span className="mg-sector-name">Tous les modèles</span>
            <span className="mg-sector-sub">
              {trades.length} métiers
              {available && <> · <span className={totalReady ? "mg-sector-ready" : ""}>{totalReady} prospect{totalReady > 1 ? "s" : ""}</span></>}
            </span>
          </button>
          {sectors.map((s) => {
            const n = trades.filter((t) => t.sector === s.id).length;
            if (!n) return null;
            const ready = available ? trades.filter((t) => t.sector === s.id).reduce((sum, t) => sum + (available[t.id] ?? 0), 0) : 0;
            return (
              <button key={s.id} type="button" role="tab" aria-selected={sector === s.id} data-sector={s.id} className="mg-sector"
                onClick={() => {
                  setSector(s.id);
                  setAll(true);
                  const t = trades.find((x) => x.sector === s.id);
                  if (t && trades.find((x) => x.id === tradeId)?.sector !== s.id) { setTradeId(t.id); const url = new URL(window.location.href); url.searchParams.set("metier", t.id); window.history.replaceState(null, "", url); }
                }}>
                <span className="mg-sector-name">{s.name}</span>
                <span className="mg-sector-sub">
                  {n} métier{n > 1 ? "s" : ""}
                  {available && <> · <span className={ready ? "mg-sector-ready" : ""} data-secteur-prospects>{ready} prospect{ready > 1 ? "s" : ""}</span></>}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Métiers du secteur, ou résultats de la recherche */}
      {steps && !hits && all && (
        <p className="mg-step" data-etape={tradeStep}>
          <span>{tradeStep}</span> Choisissez le modèle adapté à son métier{tradeStep > 1 ? ", puis son style" : ""}
          {back && <a href={back.href} className="mg-step-back" data-changer-format>{back.label}</a>}
        </p>
      )}
      <div className="mg-trades" data-trades hidden={compact || (everything && !hits)}>
        {!hits && !everything && (
          <button type="button" aria-pressed={all} data-trade-all={sector} className="mg-trade mg-trade-all" onClick={() => setAll(true)}>
            {ALL_LABEL[sector] ?? "Tous les modèles"}
            {/* Dans l'espace de travail, les pastilles comptent des prospects : celle-ci en donne le total du secteur. */}
            {available ? (
              sectorReady > 0 && <span className="mg-count" title={`${sectorReady} prospect${sectorReady > 1 ? "s" : ""} confirmé${sectorReady > 1 ? "s" : ""} disponible${sectorReady > 1 ? "s" : ""} dans ce secteur`} data-tous-prospects>{sectorReady}</span>
            ) : (
              <span className="mg-count mg-count-plain" title={`${listed.length} métiers`}>{listed.length}</span>
            )}
          </button>
        )}
        {hits && <p className="mg-hits">{hits.length ? `${hits.length} métier${hits.length > 1 ? "s" : ""} pour « ${query.trim()} »` : `Aucun métier pour « ${query.trim()} ». Essayez un mot plus simple (restaurant, salon, garage…).`}</p>}
        {(everything && !hits ? [] : listed).map((t) => (
          <button key={t.id} type="button" aria-pressed={!all && trade?.id === t.id} data-trade={t.id} className="mg-trade" onClick={() => choose(t.id)} style={{ ["--c" as string]: t.accent }}>
            <span className="mg-dot" aria-hidden />
            {t.name}
            {available && (available[t.id] ?? 0) > 0 && (
              <span className="mg-count" title={`${available[t.id]} prospect${available[t.id] > 1 ? "s" : ""} confirmé${available[t.id] > 1 ? "s" : ""} disponible${available[t.id] > 1 ? "s" : ""}`} data-metier-prospects>{available[t.id]}</span>
            )}
          </button>
        ))}
      </div>

      {/* Tous les modèles (du secteur, ou tous secteurs mélangés) : une vignette par métier, qui ouvre ses trois rendus */}
      {all && !hits && (
        <div className="mg-all" data-all-models={sector}>
          {listed.map((t, i) => {
            // Tous secteurs confondus, les vignettes alternent les trois styles : on voit d'emblée tous les genres de sites.
            const shown = everything ? variants[i % variants.length] : variants[0];
            return (
              <button key={t.id} type="button" className="mg-all-card" onClick={() => choose(t.id)} data-all-trade={t.id} data-all-style={shown?.id} style={{ ["--c" as string]: t.accent }}>
                <span className="mg-frame">
                  <img src={thumb(t.id, shown?.id ?? "signature", "ordinateur")} alt={`Modèle ${t.name}, style ${shown?.name ?? "Signature"} (commerce fictif ${t.business})`} loading={i < 8 ? "eager" : "lazy"} decoding="async" />
                  {everything && shown && <span className="mg-all-style">{shown.name}</span>}
                  {t.id === suggested && <span className="mg-all-suggested" data-conseille>Conseillé pour ce commerce</span>}
                </span>
                <span className="mg-all-name">
                  <span className="mg-dot" aria-hidden />
                  {t.name}
                  {available && (available[t.id] ?? 0) > 0 && <span className="mg-count">{available[t.id]}</span>}
                </span>
                <span className="mg-all-sub">3 styles : Signature, Studio, Immersif</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Les trois styles du métier */}
      {trade && !(all && !hits) && (
        <div ref={panel} className="mg-panel" data-panel={trade.id} style={{ ["--c" as string]: trade.accent }}>
          {steps && (
            <p className="mg-step" data-etape="2">
              <span>2</span> Choisissez le style : Signature, Studio ou Immersif
              {back && <a href={back.href} className="mg-step-back" data-changer-format>{back.label}</a>}
              {!hits && <button type="button" className="mg-step-back" style={back ? { marginLeft: 0 } : undefined} onClick={() => { setBrowse(true); setAll(true); }} data-changer-modele>← Changer de modèle</button>}
            </p>
          )}
          <div className="mg-panel-head">
            <div className="min-w-0">
              {compact ? (
                // Étape « style » : une seule ligne d'explication, pour que les trois styles tiennent à l'écran.
                <p className="mg-note" style={{ marginTop: 0 }} data-fictif>
                  Modèle <strong data-modele-retenu>{trade.name}</strong>
                  {proposed && (
                    <span data-modele-propose>
                      {" "}(proposé par défaut, le métier de ce commerce n&apos;étant pas précisé :{" "}
                      <button type="button" className="underline underline-offset-2" onClick={() => { setBrowse(true); setAll(true); }}>en choisir un autre</button>)
                    </span>
                  )}
                  . Aperçus avec {trade.business}, un commerce fictif : le site créé portera le nom, les coordonnées et les photos de {target ?? "votre commerce"}.
                </p>
              ) : (
                <>
                  <p className="mg-kicker">{target ? `Pour ${target}` : "Modèle"}</p>
                  <h2 className="mg-title">{trade.name}</h2>
                  <p className="mg-note" data-fictif>
                    Démonstration avec <strong>{trade.business}</strong>, un commerce fictif situé à {trade.city}. Les trois styles présentent le même commerce.
                  </p>
                </>
              )}
              {available && (
                <p className="mg-available" data-disponibles>
                  {(available[trade.id] ?? 0) > 0 ? (
                    <>
                      <strong>{available[trade.id]} prospect{available[trade.id] > 1 ? "s" : ""} confirmé{available[trade.id] > 1 ? "s" : ""}</strong> disponible{available[trade.id] > 1 ? "s" : ""} pour ce métier
                      {" · "}
                      <a href={`/app/prospects?modele=${trade.id}`}>Voir les prospects</a>
                    </>
                  ) : (
                    <>
                      Aucun prospect disponible pour ce métier pour l&apos;instant{" · "}
                      <a href={`/app/explorer?metier=${encodeURIComponent(trade.name)}`}>En chercher dans l&apos;explorateur</a>
                    </>
                  )}
                </p>
              )}
            </div>
            <DeviceToggle value={device} onChange={setDevice} label="Aperçu des vignettes" />
          </div>
          <div className="mg-cards">
            {variants.map((v, i) => (
              <article key={v.id} className="mg-card" data-model={`${trade.id}-${v.id}`}>
                <button type="button" className={`mg-shot mg-shot-${device}`} onClick={() => setPreview({ variant: v.id, device: window.innerWidth < 700 ? "mobile" : device })} aria-label={`Aperçu du modèle ${trade.name}, style ${v.name}`}>
                  <span className="mg-frame">
                    <img key={`${trade.id}-${v.id}-${device}`} src={thumb(trade.id, v.id, device)} alt={`Capture du site de démonstration ${trade.business}, style ${v.name}`} loading="eager" decoding="async" data-apercu-defile />
                    {/* Étape « style » : le nom du style se lit sur la vignette, sans avoir à descendre. */}
                    {focus && <span className="mg-all-style" data-nom-style>{v.name}</span>}
                  </span>
                  <span className="mg-peek">Aperçu</span>
                </button>
                <div className="mg-card-body">
                  <p className="mg-num">0{i + 1}</p>
                  <h3 className="mg-card-title">{v.name}</h3>
                  <p className="mg-card-text">{v.pitch}</p>
                  <div className="mg-actions">
                    <a href={demoHref(trade.id, v.id)} target="_blank" rel="noreferrer" className="mg-btn mg-btn-ghost" data-see-demo>
                      Voir la démo
                      <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 16 16 8M9 8h7v7" /></svg>
                    </a>
                    <a href={hrefFor(v.id)} className="mg-btn mg-btn-main" data-use-model>Utiliser ce modèle</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Aperçu dans la galerie : la démonstration complète, sur ordinateur ou sur mobile */}
      {preview && trade && (
        <div className="mg-modal" role="dialog" aria-modal aria-label={`Aperçu du modèle ${trade.name}`} data-preview>
          <div className="mg-modal-bar">
            <div className="mg-modal-tabs" role="group" aria-label="Style">
              {variants.map((v) => (
                <button key={v.id} type="button" aria-pressed={preview.variant === v.id} onClick={() => setPreview({ ...preview, variant: v.id })}>{v.name}</button>
              ))}
            </div>
            <DeviceToggle value={preview.device} onChange={(d) => setPreview({ ...preview, device: d })} label="Appareil de l'aperçu" />
            <div className="mg-modal-actions">
              <a href={demoHref(trade.id, preview.variant)} target="_blank" rel="noreferrer" className="mg-btn mg-btn-ghost mg-hide-s">Ouvrir dans un onglet</a>
              <a href={hrefFor(preview.variant)} className="mg-btn mg-btn-main" data-use-model>Utiliser ce modèle</a>
              <button type="button" onClick={() => setPreview(null)} className="mg-close" aria-label="Fermer l'aperçu">×</button>
            </div>
          </div>
          <PreviewFrame key={`${trade.id}-${preview.variant}`} src={demoHref(trade.id, preview.variant)} device={preview.device} title={`${trade.business} — style ${preview.variant}`} />
        </div>
      )}
    </div>
  );
}

/** La démonstration dans un cadre : à la largeur d'un ordinateur (réduite si l'écran est plus étroit) ou d'un téléphone. */
export function PreviewFrame({ src, device, title }: { src: string; device: Device; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const on = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    on();
    const ro = new ResizeObserver(on);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Ordinateur : jamais moins de 1280 px de large, réduit à l'échelle pour tenir dans la fenêtre.
  const width = device === "mobile" ? 390 : Math.max(1280, size.w);
  const height = device === "mobile" ? Math.min(844, Math.max(480, size.h - 24)) : 0;
  const scale = device === "mobile" ? Math.min(1, size.w / 410, 1) : Math.min(1, size.w / width);
  // Sur un écran étroit, la page « ordinateur » garde la hauteur d'un écran d'ordinateur (1280 × 800) au lieu de
  // s'étirer sur toute la hauteur du téléphone : une page de 1280 × 1800 points y saturait la mémoire de Safari.
  const deskH = scale > 0 ? Math.min(size.h / scale, scale < 0.6 ? 800 : Infinity) : 0;
  return (
    <div ref={box} className="mg-stage" data-preview-device={device}>
      {size.w > 0 && (
        <div className={device === "mobile" ? "mg-phone" : "mg-screen"} style={device === "mobile" ? { width: width * scale, height: height } : { width: size.w, height: deskH * scale }}>
          <iframe
            src={src}
            title={title}
            style={{ width, height: device === "mobile" ? height / scale : deskH, transform: `scale(${scale})`, transformOrigin: "top left" }}
          />
        </div>
      )}
    </div>
  );
}
