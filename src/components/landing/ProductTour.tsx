"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { TourNumbersContext } from "./tour/numbers";
import { AUDIT_MS, SceneAudit } from "./tour/SceneAudit";
import { CLIENTS_DASH, CLIENTS_MS, SceneClients } from "./tour/SceneClients";
import { CRM_MS, SceneCrm } from "./tour/SceneCrm";
import { DEVIS_MS, SceneDevis } from "./tour/SceneDevis";
import { MESSAGES_MS, SceneMessages } from "./tour/SceneMessages";
import { PROSPECTION_MS, SceneProspection } from "./tour/SceneProspection";
import type { SceneProps } from "./tour/kit";

interface Step {
  word: string;
  label: string;
  title: string;
  text: string;
  points: string[];
  url: string;
  nav: string;
  ms: number;
  Scene: (p: SceneProps) => ReactNode;
}

/** Les six étapes, de la recherche du prospect au suivi du client. Uniquement des fonctions réelles de Websolt. */
const STEPS: Step[] = [
  {
    word: "Explorer",
    label: "Prospection",
    title: "Trouvez les commerces qui ont besoin d'un site",
    text: "Choisissez une ville et un métier : Websolt place les commerces sur la carte et fait ressortir ceux qui n'ont pas de site, ou dont le site est à refaire.",
    points: ["Recherche par pays, ville et métier", "Filtres sans site, site à améliorer, avec téléphone", "Adresse, téléphone et prix de vente estimé"],
    url: "websolt.app/app/explorer",
    nav: "Explorateur",
    ms: PROSPECTION_MS,
    Scene: SceneProspection,
  },
  {
    word: "Créer",
    label: "Audit & création",
    title: "Montrez-lui son futur site avant même d'appeler",
    text: "Websolt relève ce qui ne va pas sur le site actuel, puis compose un nouveau site pour son métier. Faites glisser la barre pour comparer l'avant et l'après.",
    points: ["Audit : https, téléphone, vitesse, référencement", "Site composé pour le métier, ordinateur et téléphone", "Démo à partager par un simple lien"],
    url: "websolt.app/app/prospects",
    nav: "Prospects",
    ms: AUDIT_MS,
    Scene: SceneAudit,
  },
  {
    word: "Gérer",
    label: "CRM",
    title: "Chaque prospect avance, rien ne se perd",
    text: "Appels guidés par un script, rendez-vous, notes et rappels : la fiche se met à jour et le prospect passe à l'étape suivante.",
    points: ["Étapes : nouveau, à contacter, contacté, intéressé, rendez-vous, devis envoyé, client signé", "Appels, rendez-vous, notes et rappels", "Carte, agenda et tableau de bord"],
    url: "websolt.app/app/suivi",
    nav: "Suivi des affaires",
    ms: CRM_MS,
    Scene: SceneCrm,
  },
  {
    word: "Automatiser",
    label: "Messages & relances",
    title: "Le message est prêt, les relances se font seules",
    text: "Websolt prépare votre message de prospection avec le nom du commerce et le lien de sa démo. Vous l'ajustez, vous le copiez, vous l'envoyez. Les rappels de relance se créent automatiquement.",
    points: ["Message prérempli depuis la fiche, modifiable", "Relances automatiques des devis et des factures", "Scripts d'appel prêts pour chaque métier"],
    url: "websolt.app/app/prospects",
    nav: "Prospects",
    ms: MESSAGES_MS,
    Scene: SceneMessages,
  },
  {
    word: "Vendre",
    label: "Devis & facturation",
    title: "Du devis au paiement, en quelques clics",
    text: "Le devis reprend les informations du commerce. Le commerçant l'accepte en ligne, la facture suit en un clic et vos chiffres se mettent à jour.",
    points: ["Devis prérempli, TVA et totaux calculés", "Acceptation en ligne « Bon pour accord »", "Facture en un clic et suivi des paiements"],
    url: "websolt.app/app/documents",
    nav: "Devis & factures",
    ms: DEVIS_MS,
    Scene: SceneDevis,
  },
  {
    word: "Fidéliser",
    label: "Gestion client",
    title: "Son site en ligne, sur son nom de domaine",
    text: "Mettez le site en ligne, ouvrez-le à Google et rattachez son nom de domaine. Le suivi du projet et l'historique du client restent au même endroit.",
    points: ["Mise en ligne en https et référencement", "Nom de domaine vérifié et rattaché", "Suivi du projet et historique du client"],
    url: "websolt.app/app/clients",
    nav: "Clients",
    ms: CLIENTS_MS,
    Scene: SceneClients,
  },
];

const NAV = ["Explorateur", "Prospects", "Suivi des affaires", "Devis & factures", "Clients", "Tableau de bord"];
const NAV_ICON: Record<string, string> = {
  Explorateur: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4",
  Prospects: "M4 6h16M4 12h16M4 18h10",
  "Suivi des affaires": "M5 21V4h11l-2 4 2 4H5",
  "Devis & factures": "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  Clients: "M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z",
  "Tableau de bord": "M4 20V10M10 20V4M16 20v-7M22 20H2",
};

const DESK = { w: 1040, h: 600 };
const COMP = { w: 380, h: 640 };

function useMedia(query: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(query);
    const update = () => setOn(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, [query]);
  return on;
}

/** Fenêtre de l'application, dessinée à taille fixe puis mise à l'échelle. */
function Stage({ step, t, compact, children }: { step: Step; t: number; compact: boolean; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const V = compact ? COMP : DESK;
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / V.w);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [V.w]);
  const dash = step.nav === "Clients" && t >= CLIENTS_DASH;
  const nav = dash ? "Tableau de bord" : step.nav;
  const url = dash ? "websolt.app/app/tableau" : step.url;
  return (
    <div ref={outer} className="relative w-full" style={{ aspectRatio: `${V.w} / ${V.h}` }}>
      <div
        className="absolute top-0 left-0 overflow-hidden rounded-[14px] bg-[#0a0b0d] ring-1 ring-[#2c2d2f]"
        style={{ width: V.w, height: V.h, transform: `scale(${scale})`, transformOrigin: "top left", opacity: scale ? 1 : 0 }}
      >
        {/* Barre de fenêtre */}
        <div className="flex h-10 items-center gap-2 border-b border-[#2b2c2e] bg-[#121213]/90 px-4">
          <i className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <i className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <i className="h-3 w-3 rounded-full bg-[#28c840]" />
          <span className="mx-auto flex min-w-0 items-center gap-1.5 rounded-lg bg-[#232426] px-3 py-1 text-[12px] text-[#acafb7]">
            <svg viewBox="0 0 24 24" className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            <span className="truncate">{url}</span>
          </span>
          <span className="w-12" />
        </div>
        <div className="flex" style={{ height: V.h - 40 }}>
          {!compact && (
            <aside className="w-[176px] shrink-0 border-r border-[#2b2c2e] bg-[#0f0f10]/80 px-3 py-4">
                      <span className="mb-4 ml-1.5 flex items-center gap-2 text-[14px] font-semibold tracking-tight text-[#fff]"><img src="/brand/websolt-w.png" alt="" className="h-5 w-5 object-contain" />Websolt</span>
              <ul className="space-y-1">
                {NAV.map((n) => {
                  const on = n === nav;
                  return (
                    <li key={n} className={`flex items-center gap-2.5 relative rounded-[7px] px-2.5 py-1.5 text-[12.5px] transition-colors duration-300 ${on ? "bg-[#1f2125] font-medium text-[#fff] before:absolute before:inset-y-1.5 before:-left-3 before:w-0.5 before:rounded before:bg-[#5b8cff]" : "text-[#a0a6b1]"}`}>
                      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d={NAV_ICON[n]} />
                      </svg>
                      {n}
                    </li>
                  );
                })}
              </ul>
            </aside>
          )}
          <div className="relative min-w-0 flex-1 overflow-hidden">{children}</div>
        </div>
      </div>
    </div>
  );
}

interface Clock {
  active: number;
  round: number;
  t: number;
  running: boolean;
}
type ClockAction = { type: "tick"; dt: number; auto: boolean } | { type: "go"; i: number; run: boolean } | { type: "run"; on: boolean };

/** Horloge de la démo : avance dans la scène, puis passe à la suivante en lecture automatique. */
function clock(s: Clock, a: ClockAction): Clock {
  if (a.type === "run") return { ...s, running: a.on };
  if (a.type === "go") return { active: (a.i + STEPS.length) % STEPS.length, round: s.round + 1, t: 0, running: a.run };
  const t = s.t + a.dt;
  if (t < STEPS[s.active].ms) return { ...s, t };
  if (a.auto && s.active < STEPS.length - 1) return { active: s.active + 1, round: s.round + 1, t: 0, running: true };
  return { ...s, t: STEPS[s.active].ms, running: false };
}

const SPEEDS = [0.5, 1, 1.5, 2];

const ctrl =
  "grid h-11 w-11 place-items-center rounded-full bg-[#232426] text-[#ecf0fc] ring-1 ring-[#303134] transition hover:bg-[#2b2c2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9dbcfa] disabled:opacity-40";

/**
 * Démonstration interactive de la page d'accueil : six étapes cliquables, lecture automatique
 * quand la section est à l'écran, pause, précédent / suivant, et une comparaison avant / après à manipuler.
 */
export function ProductTour({ price, site, preview }: { price: string; site: number; preview: ReactNode }) {
  const [{ active, round, t, running }, dispatch] = useReducer(clock, { active: 0, round: 0, t: 0, running: false });
  const [auto, setAuto] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [visible, setVisible] = useState(false);
  const started = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const compact = useMedia("(max-width: 639px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const step = STEPS[active];
  const last = STEPS.length - 1;

  // Lecture seulement quand la démo est à l'écran.
  useEffect(() => {
    const el = screen.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Premier passage à l'écran : la lecture automatique démarre (sauf animations réduites).
  useEffect(() => {
    if (visible && !started.current && !reduced) {
      started.current = true;
      dispatch({ type: "run", on: true });
    }
  }, [visible, reduced]);

  // Horloge de la scène, calée sur l'affichage (environ 30 images par seconde) : les barres d'onglets
  // et la scène avancent ensemble, sans à-coups. La vitesse choisie multiplie le temps écoulé.
  useEffect(() => {
    if (!running || !visible || reduced) return;
    let prev = performance.now();
    let frame = 0;
    const loop = (now: number) => {
      const elapsed = now - prev;
      if (elapsed >= 32) {
        prev = now;
        dispatch({ type: "tick", dt: Math.min(250, elapsed) * speed, auto });
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, visible, reduced, auto, speed]);

  // Onglet actif visible dans la barre (téléphone), sans faire défiler la page.
  useEffect(() => {
    const bar = tabs.current;
    const tab = bar?.children[active] as HTMLElement | undefined;
    if (!bar || !tab || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  const go = useCallback(
    (i: number, manual: boolean) => {
      dispatch({ type: "go", i, run: !reduced });
      if (manual) setAuto(false);
    },
    [reduced],
  );

  const toggle = () => {
    if (running) {
      dispatch({ type: "run", on: false });
      setAuto(false);
      return;
    }
    if (t >= step.ms) go(active < last ? active + 1 : 0, false);
    else dispatch({ type: "run", on: true });
    setAuto(true);
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let n: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = i + 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = i - 1;
    if (e.key === "Home") n = 0;
    if (e.key === "End") n = last;
    if (n === null) return;
    e.preventDefault();
    const target = (n + STEPS.length) % STEPS.length;
    go(target, true);
    (tabs.current?.children[target] as HTMLElement | undefined)?.focus();
  };

  const shownT = reduced ? step.ms : Math.min(t, step.ms);
  const ctx = useMemo(() => ({ price, site, preview, interact: () => setAuto(false) }), [price, site, preview]);
  const Scene = step.Scene;
  const playing = running && !reduced;

  const controls = (
    <div className="flex flex-wrap items-center gap-2.5">
      <button type="button" className={ctrl} onClick={() => go(active - 1, true)} aria-label="Étape précédente">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </button>
      {!reduced && (
        <button type="button" className={`${ctrl} h-12 w-12 bg-[#3d7bf0] ring-[#9dbcfa]/50 hover:bg-[#2a63d6]`} onClick={toggle} aria-label={playing ? "Mettre la démonstration en pause" : "Lancer la démonstration"}>
          {playing ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden>
              <path d="M7 5v14l12-7z" />
            </svg>
          )}
        </button>
      )}
      <button type="button" className={ctrl} onClick={() => go(active + 1, true)} aria-label="Étape suivante">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
      <span className="ml-1 text-sm font-semibold text-[#acafb7] tabular-nums" aria-hidden>
        {active + 1} / {STEPS.length}
      </span>
      {!reduced && (
        <div role="group" aria-label="Vitesse de la démonstration" className="flex items-center rounded-full bg-[#1b1b1d] p-1 ring-1 ring-[#2b2c2e]" data-vitesse>
          {SPEEDS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={speed === v}
              aria-label={`Vitesse ${String(v).replace(".", ",")} fois`}
              onClick={() => setSpeed(v)}
              className={`h-8 min-w-9 rounded-full px-2 text-[12.5px] font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#9dbcfa] ${speed === v ? "bg-[#ecf0fc] text-[#181819]" : "text-[#acafb7] hover:text-[#fff]"}`}
            >
              ×{String(v).replace(".", ",")}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div ref={root} className="relative lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start lg:gap-10 xl:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-24">
        {/* Les six étapes, en lignes : à gauche de haut en bas sur ordinateur, en bandeau sur téléphone */}
        <div
          ref={tabs}
          role="tablist"
          aria-orientation="vertical"
          aria-label="Étapes de la démonstration"
          className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto border-b border-[#2b2c2e] px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-b-0 [&::-webkit-scrollbar]:hidden"
        >
          {STEPS.map((s, i) => {
            const on = i === active;
            const done = i < active;
            const fill = done ? 1 : on ? (reduced ? 1 : Math.min(1, t / s.ms)) : 0;
            return (
              <button
                key={s.label}
                type="button"
                role="tab"
                id={`tour-tab-${i}`}
                aria-selected={on}
                data-etat={done ? "fait" : on ? "en-cours" : "a-venir"}
                aria-controls="tour-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => go(i, true)}
                onKeyDown={(e) => onTabKey(e, i)}
                className="group relative shrink-0 snap-center pt-1 pb-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9dbcfa] lg:w-full lg:py-4 lg:pr-2 lg:pl-6"
              >
                <span className={`flex items-center text-[10.5px] font-bold tracking-[0.18em] whitespace-nowrap uppercase transition-colors duration-500 ${on ? "text-[#9dbcfa]" : done ? "text-[#9698a0]" : "text-[#888b92]"}`}>
                  <span className={`grid h-3.5 shrink-0 place-items-center overflow-hidden rounded-full transition-[width,margin,background-color,transform,opacity] duration-500 ${done ? "mr-1.5 w-3.5 scale-100 bg-[#3d7bf0] opacity-100" : "mr-0 w-0 scale-50 bg-transparent opacity-0"}`} aria-hidden>
                    <svg viewBox="0 0 24 24" className="h-2.5 w-2.5 text-[#fff]" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  {String(i + 1).padStart(2, "0")} · {s.word}
                </span>
                <span className={`mt-1 block text-[15px] font-semibold tracking-tight whitespace-nowrap transition-colors duration-500 lg:text-base ${on ? "text-[#fff]" : done ? "text-[#d9dce7]" : "text-[#adafb8] group-hover:text-[#ecf0fc]"}`}>{s.label}</span>
                {/* Ordinateur : la ligne active se déplie et affiche son explication */}
                <span className={`hidden transition-[grid-template-rows,opacity] duration-500 lg:grid ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`} aria-hidden={!on}>
                  <span className="block overflow-hidden">
                    <span className="mt-2 block text-[15px] leading-snug font-semibold text-[#ecf0fc]">{s.title}</span>
                    <span className="mt-1.5 block text-[13.5px] leading-relaxed text-[#bcbfc8]">{s.text}</span>
                  </span>
                </span>
                {done && <span className="sr-only"> (vue)</span>}
                {/* Barre de progression : sous le titre sur téléphone, verticale à gauche sur ordinateur */}
                <span className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-transparent lg:hidden" aria-hidden>
                  <span
                    data-progression={Math.round(fill * 100)}
                    className={`block h-full origin-left will-change-transform ${done ? "bg-[#5b8ff3]/80" : "bg-[linear-gradient(90deg,#3d7bf0,#9dbcfa)]"}`}
                    style={{ transform: `scaleX(${fill})` }}
                  />
                </span>
                <span className="absolute inset-y-0 left-0 hidden w-[2px] overflow-hidden bg-[#2b2c2e] lg:block" aria-hidden>
                  <span
                    className={`block h-full w-full origin-top will-change-transform ${done ? "bg-[#5b8ff3]/80" : "bg-[linear-gradient(180deg,#3d7bf0,#9dbcfa)]"}`}
                    style={{ transform: `scaleY(${fill})` }}
                  />
                </span>
              </button>
            );
          })}
        </div>

        {/* Téléphone et tablette : l'explication de l'étape sous le bandeau */}
        <div key={`${active}-${round}`} className="hw-pop mt-6 max-w-3xl sm:mt-8 lg:hidden">
          <h3 className="text-2xl leading-tight font-bold tracking-tight text-[#fff] sm:text-[1.9rem]">{step.title}</h3>
          <p className="mt-2.5 text-base leading-relaxed text-[#c8cbd6] sm:text-lg">{step.text}</p>
        </div>

        <div className="mt-5 lg:mt-7">{controls}</div>
      </div>

      <div id="tour-panel" role="tabpanel" aria-labelledby={`tour-tab-${active}`} className="mt-6 sm:mt-8 lg:mt-0">
        <p className="sr-only" aria-live="polite">
          Étape {active + 1} sur {STEPS.length} : {step.label}. {step.title}.
        </p>
        <div ref={screen}>
          <TourNumbersContext.Provider value={ctx}>
            <Stage step={step} t={shownT} compact={compact}>
              <div key={`${active}-${round}-${compact ? "c" : "d"}`} className="hw-scene absolute inset-0">
                <Scene t={shownT} compact={compact} />
              </div>
            </Stage>
          </TourNumbersContext.Provider>
          <ul key={`p-${active}-${round}`} className="hw-pop mt-4 flex flex-wrap gap-2">
            {step.points.map((p) => (
              <li key={p} className="rounded-lg border border-[#ffffff]/8 bg-[#15171a] px-3 py-1 text-[13px] text-[#cfd3db]">
                {p}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12.5px] text-[#888b92]">Démonstration avec un commerce fictif. Les écrans reprennent les fonctions disponibles dans Websolt.</p>
        </div>
      </div>
    </div>
  );
}
