"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { disableSound, enableSound, play, type Sfx } from "./sfx";

export interface HowStep {
  title: string;
  text: string;
}

const DURATION = 6500;

/** Compteur d'images de la scène : avance toutes les `ms`, repart de zéro à chaque montage. */
function useBeat(ms: number, max: number, running: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setN((x) => (x < max ? x + 1 : x)), ms);
    return () => clearInterval(t);
  }, [ms, max, running]);
  return n;
}

type Cue = (beat: number) => Sfx | null | undefined;

/** Joue le bruitage associé à l'image en cours (seulement dans le film, son activé). */
function useCues(beat: number, sound: boolean | undefined, cue: Cue) {
  const ref = useRef(cue);
  useEffect(() => {
    ref.current = cue;
  });
  useEffect(() => {
    if (!sound) return;
    const name = ref.current(beat);
    if (name) play(name);
  }, [beat, sound]);
}

/** Pointeur de souris qui vient cliquer sur son élément parent. */
const Cursor = ({ press = false }: { press?: boolean }) => (
  <svg viewBox="0 0 24 24" className={`hw-cursor pointer-events-none absolute top-1/2 left-1/2 z-30 h-6 w-6 drop-shadow-[0_3px_5px_rgb(0_0_0/0.45)] transition-transform duration-150 ${press ? "scale-[0.82]" : ""}`} aria-hidden>
    <path d="M5 3l14 7.5-6.2 1.7L10.6 19z" fill="#fff" stroke="#0b1230" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

const Pin = ({ color = "#6ea0ff" }: { color?: string }) => (
  <svg viewBox="0 0 24 32" className="h-full w-full drop-shadow-[0_4px_6px_rgb(0_0_0/0.5)]" aria-hidden>
    <path d="M12 31C12 31 2 19.5 2 11.5a10 10 0 1 1 20 0C22 19.5 12 31 12 31Z" fill={color} />
    <circle cx="12" cy="11.5" r="4" fill="#fff" fillOpacity=".9" />
  </svg>
);

/** Fond de carte stylisé : rues, fleuve, îlots. */
function MapGround({ zoom = false }: { zoom?: boolean }) {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 h-full w-full transition-transform duration-[1400ms] ease-out ${zoom ? "scale-[1.9]" : ""}`} style={{ transformOrigin: "30% 42%" }} aria-hidden>
      <rect width="400" height="300" fill="#0b1230" />
      <g stroke="#243a8f" strokeWidth="5" strokeLinecap="round" opacity=".75">
        <path d="M-10 60H410M-10 150H410M-10 235H410M60-10V310M150-10V310M245-10V310M335-10V310" />
      </g>
      <path d="M-10 120C80 100 150 170 240 140S360 110 410 135" stroke="#3558d6" strokeWidth="13" fill="none" opacity=".8" />
      <g fill="#1d5a45" opacity=".7">
        <rect x="262" y="72" width="56" height="62" rx="6" />
        <rect x="76" y="168" width="58" height="52" rx="6" />
      </g>
    </svg>
  );
}

const PINS: [number, number, string][] = [
  [30, 42, "#6ea0ff"], [72, 28, "#ff7eb0"], [18, 70, "#7be08a"], [55, 60, "#6ea0ff"], [84, 55, "#6ea0ff"],
  [44, 24, "#ff7eb0"], [66, 82, "#6ea0ff"], [90, 22, "#6ea0ff"], [12, 30, "#ff7eb0"], [38, 86, "#6ea0ff"],
];

function SceneZone({ on, sound }: { on: boolean; sound?: boolean }) {
  const b = useBeat(420, 14, on);
  useCues(b, sound, (n) => (n >= 2 && n <= 5 ? "tick" : n === 6 ? "pop" : n === 10 || n === 12 ? "click" : null));
  const city = "Lyon".slice(0, Math.max(0, Math.min(4, b - 1)));
  const open = b >= 6 && b < 10;
  const trade = b >= 10 ? "Barbier" : "";
  return (
    <div className="flex h-full flex-col items-center justify-center px-5">
      <p className="text-center text-xl leading-tight font-bold tracking-tight text-white sm:text-2xl">Où cherchez-vous<br />vos prochains clients ?</p>
      <div className="relative mt-5 w-full max-w-[19rem] rounded-2xl bg-white p-2.5 text-left text-sm text-slate-900 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5">
          <span aria-hidden>📍</span>
          <span className={city ? "font-semibold" : "text-slate-400"}>{city || "Ville ou code postal"}</span>
          {b < 6 && <span className="hw-caret h-4 w-px bg-slate-900" />}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div className={`flex flex-1 items-center gap-2 rounded-xl px-3 py-2.5 ${open ? "bg-white ring-2 ring-ciel" : "bg-slate-100"}`}>
            <span aria-hidden>🏪</span>
            <span className={trade ? "font-semibold" : "text-slate-400"}>{trade || "Tous les métiers"}</span>
          </div>
          <span className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ciel text-white transition-transform duration-300 ${b >= 12 ? "scale-90 ring-4 ring-ciel/30" : ""}`}>→{sound !== undefined && b >= 11 && <Cursor press={b >= 12} />}</span>
        </div>
        {open && (
          <ul className="hw-pop absolute inset-x-2.5 top-full z-10 mt-1 overflow-hidden rounded-xl bg-white py-1 shadow-xl ring-1 ring-slate-200">
            {["Barbier", "Coiffeur", "Restaurant"].map((t, i) => (
              <li key={t} className={`px-3 py-1.5 ${i === 0 && b >= 8 ? "bg-ciel/10 font-semibold text-ciel-700" : ""}`}>{t}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function SceneMap({ on, sound }: { on: boolean; sound?: boolean }) {
  const b = useBeat(110, 47, on);
  useCues(b, sound, (n) => (n === 47 ? "chime" : n >= 2 && n <= 34 && (n - 2) % 3 === 0 ? "pop" : null));
  return (
    <div className="relative h-full overflow-hidden bg-[#0b1230]">
      <MapGround />
      <p className="absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
        <span>📍 Lyon</span><span className="text-white/40">·</span><span>Barbier</span>
      </p>
      {PINS.map(([x, y, c], i) => (
        <span key={i} className="hw-drop absolute h-8 w-6 -translate-x-1/2 -translate-y-full" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${200 + i * 380}ms` }}>
          <Pin color={c} />
        </span>
      ))}
      <p className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/55 px-4 py-1.5 text-sm text-white backdrop-blur">
        <span className="h-2 w-2 rounded-full bg-[#ff7eb0]" />
        <b className="tabular-nums">{b}</b> commerces sans site
      </p>
    </div>
  );
}

function SceneCard({ on, price, sound }: { on: boolean; price: string; sound?: boolean }) {
  const b = useBeat(500, 8, on);
  useCues(b, sound, (n) => (n === 1 ? "whoosh" : n === 2 ? "pop" : n === 4 ? "rise" : n === 7 ? "click" : null));
  return (
    <div className="relative h-full overflow-hidden bg-[#0b1230]">
      <MapGround zoom={b >= 1} />
      <span className="absolute top-[42%] left-[30%] h-12 w-9 -translate-x-1/2 -translate-y-full"><Pin /></span>
      <span className="hw-ring absolute top-[42%] left-[30%] h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#6ea0ff]" />
      <div className={`absolute top-1/2 right-4 w-[58%] max-w-[17rem] -translate-y-1/2 rounded-2xl bg-[#111a3f]/95 p-4 text-left text-white shadow-2xl ring-1 ring-white/10 backdrop-blur transition-all duration-700 ${b >= 2 ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"}`}>
        <p className="text-base font-bold">Barbier des Pentes</p>
        <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#ff7eb0]/15 px-2 py-0.5 text-[11px] font-semibold text-[#ff9cc2]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff7eb0]" />Aucun site détecté
        </p>
        <p className="mt-3 text-xs text-white/70">📍 14 montée de la Grande-Côte, Lyon</p>
        <p className="mt-1 text-xs text-white/70">📞 04 65 71 20 48</p>
        <p className="mt-3 text-[10px] font-semibold tracking-[0.14em] text-white/45 uppercase">Prix de vente estimé</p>
        <p className={`text-xl font-bold text-[#7be08a] transition-opacity duration-500 ${b >= 4 ? "opacity-100" : "opacity-0"}`}>{price}</p>
        <p className={`relative mt-3 rounded-xl bg-ciel py-2 text-center text-xs font-semibold transition-transform duration-300 ${b >= 7 ? "scale-95" : ""}`}>✦ Créer son site{sound !== undefined && b >= 6 && <Cursor press={b >= 7} />}</p>
      </div>
    </div>
  );
}

function SceneSite({ on, desktop, mobile, sound }: { on: boolean; desktop: ReactNode; mobile: ReactNode; sound?: boolean }) {
  const b = useBeat(450, 12, on);
  useCues(b, sound, (n) => (n === 1 ? "click" : n >= 2 && n <= 4 ? "tick" : n === 5 ? "chime" : n === 8 ? "pop" : null));
  const ready = b >= 5;
  return (
    <div className="relative flex h-full items-center justify-center px-5">
      {!ready ? (
        <div className="w-full max-w-[17rem] rounded-2xl bg-white p-4 text-left text-slate-900 shadow-2xl shadow-black/40">
          <p className="text-sm font-bold">{b < 1 ? "✦ Créer son site" : "Devanto compose le site…"}</p>
          <p className="mt-0.5 text-xs text-slate-500">Photos, couleurs, textes, horaires</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-ciel transition-[width] duration-500 ease-out" style={{ width: `${Math.min(100, b * 25)}%` }} />
          </div>
        </div>
      ) : (
        <div className="hw-pop relative w-[86%] max-w-[26rem]">
          <span className="absolute -top-3 left-3 z-20 rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700 shadow-lg">✓ Site prêt</span>
          <div className="overflow-hidden rounded-xl bg-white shadow-2xl shadow-black/50 ring-1 ring-white/20">
            <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5">
              <i className="h-2 w-2 rounded-full bg-slate-300" /><i className="h-2 w-2 rounded-full bg-slate-300" /><i className="h-2 w-2 rounded-full bg-slate-300" />
              <span className="ml-2 truncate rounded bg-white px-2 py-0.5 text-[10px] text-slate-500">devanto.vercel.app/s/barbier-des-pentes</span>
            </div>
            <div className="font-sans text-encre">{desktop}</div>
          </div>
          <div className="absolute -right-2 -bottom-5 z-10 w-[26%] overflow-hidden rounded-[14px] border-[3px] border-slate-900 bg-white font-sans text-encre shadow-2xl">{mobile}</div>
          <p className={`absolute -bottom-4 left-3 z-20 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-lg transition-all duration-500 ${b >= 8 ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
            🔗 Lien de démo copié
          </p>
        </div>
      )}
    </div>
  );
}

const COLUMNS = ["À contacter", "Relance", "Client"];

function ScenePipeline({ on, sound }: { on: boolean; sound?: boolean }) {
  const b = useBeat(900, 5, on);
  useCues(b, sound, (n) => (n === 2 ? "whoosh" : n === 4 ? "chime" : null));
  // Le commerce avance de colonne en colonne.
  const col = b >= 4 ? 2 : b >= 2 ? 1 : 0;
  const others = [["Le Bouchon des Canuts", 0], ["Menuiserie Bertin", 0], ["Atelier Lune", 1]] as const;
  return (
    <div className="flex h-full items-center justify-center px-4">
      <div className="grid w-full max-w-[27rem] grid-cols-3 gap-2 text-left">
        {COLUMNS.map((c, i) => (
          <div key={c} className={`rounded-2xl p-2 transition-colors duration-500 ${col === i ? "bg-white/20" : "bg-white/8"}`}>
            <p className="px-1 pb-2 text-[11px] font-bold tracking-wide text-white/80 uppercase">{c}</p>
            <div className="min-h-[7.5rem] space-y-1.5">
              {others.filter(([, k]) => k === i).map(([n]) => (
                <p key={n} className="rounded-lg bg-white/85 px-2 py-1.5 text-[11px] font-semibold text-slate-700">{n}</p>
              ))}
              {col === i && (
                <div key={i} className="hw-pop rounded-lg bg-white px-2 py-1.5 text-slate-900 shadow-lg ring-2 ring-ciel">
                  <p className="text-[11px] font-bold">Barbier des Pentes</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">{i === 0 ? "Démo envoyée" : i === 1 ? "Rappel jeudi" : "Site vendu ✓"}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SceneDocs({ on, total, sound }: { on: boolean; total: string; sound?: boolean }) {
  const b = useBeat(600, 9, on);
  useCues(b, sound, (n) => (n === 2 ? "click" : n === 4 || n === 8 ? "stamp" : n === 6 ? "whoosh" : n === 9 ? "chime" : null));
  const invoice = b >= 6;
  return (
    <div className="flex h-full items-center justify-center px-5">
      <div key={invoice ? "f" : "d"} className="hw-pop relative w-full max-w-[17rem] rounded-xl bg-white p-4 text-left text-slate-900 shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-lg font-extrabold tracking-wide text-ciel-700">{invoice ? "FACTURE" : "DEVIS"}</p>
            <p className="text-[11px] font-semibold text-slate-500">{invoice ? "F-2026-0001" : "D-2026-0001"}</p>
          </div>
          <p className="text-right text-[10px] leading-tight text-slate-500">Barbier des Pentes<br />69001 Lyon</p>
        </div>
        <div className="mt-3 space-y-1.5 border-y border-slate-200 py-2 text-[11px]">
          <p className="flex justify-between"><span>Création du site vitrine</span><span className="h-2 w-10 self-center rounded bg-slate-200" /></p>
          <p className="flex justify-between"><span>Domaine et hébergement</span><span className="h-2 w-8 self-center rounded bg-slate-200" /></p>
        </div>
        <p className="mt-2 flex justify-between text-sm font-bold"><span>Total</span><span>{total}</span></p>
        {!invoice && (
          <p className={`relative mt-3 rounded-lg py-2 text-center text-[11px] font-semibold transition-colors duration-300 ${b >= 2 ? "bg-emerald-100 text-emerald-800" : "bg-ciel text-white"}`}>
            {b >= 2 ? "✓ Lien envoyé au commerçant" : "Envoyer le devis"}
            {sound !== undefined && b >= 1 && b < 4 && <Cursor press={b >= 2} />}
          </p>
        )}
        {((!invoice && b >= 4) || (invoice && b >= 8)) && (
          <span className="hw-stamp absolute top-[4.6rem] right-12 rotate-[-12deg] rounded-md border-2 border-emerald-600 px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-emerald-700 uppercase">
            {invoice ? "Payée" : "Bon pour accord"}
          </span>
        )}
      </div>
    </div>
  );
}

function SceneDomain({ on, sound }: { on: boolean; sound?: boolean }) {
  const name = "barbier-des-pentes.fr";
  const b = useBeat(140, 60, on);
  const typed = name.slice(0, Math.min(name.length, b));
  const checked = b >= name.length + 6;
  const live = b >= name.length + 20;
  useCues(b, sound, (n) => (n >= 1 && n <= name.length && n % 2 === 1 ? "tick" : n === name.length + 6 ? "pop" : n === name.length + 20 ? "chime" : null));
  return (
    <div className="flex h-full flex-col items-center justify-center px-5">
      <p className="text-center text-xl leading-tight font-bold tracking-tight text-white sm:text-2xl">Le nom de domaine<br />de votre client</p>
      <div className="mt-5 w-full max-w-[20rem] rounded-2xl bg-white p-2.5 text-left text-sm text-slate-900 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5">
          <span aria-hidden>🔎</span>
          <span className="font-semibold">{typed}</span>
          {!checked && <span className="hw-caret h-4 w-px bg-slate-900" />}
        </div>
        {checked && (
          <p className="hw-pop mt-2 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs">
            <span className="font-semibold">{name}</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">Disponible</span>
          </p>
        )}
      </div>
      <p className={`mt-4 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-slate-900 shadow-lg transition-all duration-500 ${live ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
        🌐 Site du client en ligne sur son adresse
      </p>
    </div>
  );
}

/** Parcours en quatre étapes : chaque étape joue sa petite animation, puis passe à la suivante. */
export function HowItWorks({
  steps,
  sky,
  price,
  total,
  desktop,
  mobile,
}: {
  steps: HowStep[];
  sky: ReactNode;
  price: string;
  total: string;
  desktop: ReactNode;
  mobile: ReactNode;
}) {
  const [active, setActive] = useState(0);
  const [round, setRound] = useState(0);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => {
      setActive((a) => (a + 1) % steps.length);
      setRound((r) => r + 1);
    }, DURATION);
    return () => clearTimeout(t);
  }, [visible, active, round, steps.length]);

  const go = (i: number) => {
    setActive(i);
    setRound((r) => r + 1);
  };
  const key = `${active}-${round}`;

  return (
    <div ref={root} className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
      <ol className="space-y-1">
        {steps.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.title}>
              <button type="button" onClick={() => go(i)} aria-current={on ? "step" : undefined} className="group block w-full py-2.5 text-left">
                <span className={`block text-xl font-bold tracking-tight transition-colors sm:text-2xl ${on ? "text-nuit" : "text-nuit/35 group-hover:text-nuit/60"}`}>{s.title}</span>
                <span className={`grid transition-[grid-template-rows,opacity] duration-500 ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <span className="overflow-hidden">
                    <span className="mt-2 block leading-relaxed text-nuit/65">{s.text}</span>
                    <span className="mt-4 block h-0.5 overflow-hidden rounded-full bg-nuit/10">
                      {on && <span key={key} className="hw-bar block h-full bg-ciel" style={{ animationDuration: `${DURATION}ms`, animationPlayState: visible ? "running" : "paused" }} />}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="relative isolate aspect-[4/3.4] overflow-hidden rounded-[32px] shadow-[0_30px_70px_-30px_rgb(20_40_120/0.7)] sm:aspect-[4/3]" role="img" aria-label={`Animation : ${steps[active].title}`}>
        {sky}
        <div key={key} className="hw-scene relative z-10 h-full">
          {active === 0 && <SceneZone on={visible} />}
          {active === 1 && <SceneMap on={visible} />}
          {active === 2 && <SceneCard on={visible} price={price} />}
          {active === 3 && <SceneSite on={visible} desktop={desktop} mobile={mobile} />}
          {active === 4 && <ScenePipeline on={visible} />}
          {active === 5 && <SceneDocs on={visible} total={total} />}
          {active === 6 && <SceneDomain on={visible} />}
        </div>
      </div>
    </div>
  );
}

const FILM_W = 560;
const FILM_H = 350;
const FILM_STEP = 5600;
const INTRO = 2800;
const OUTRO = 4200;

function SceneIntro() {
  return (
    <div className="flex h-full flex-col items-center justify-center">
      <p className="hw-title text-5xl font-bold tracking-[-0.04em] text-white">Devanto</p>
      <span className="hw-line mt-3 block h-0.5 w-40 rounded-full bg-ciel-300" />
      <p className="hw-pop mt-4 text-base text-white/80 [animation-delay:700ms]">Du commerce sans site au site vendu.</p>
    </div>
  );
}

function SceneOutro() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-8">
      <p className="hw-title text-3xl leading-tight font-bold tracking-[-0.03em] text-white">Trouvez. Créez. Vendez.</p>
      <p className="hw-pop mt-3 text-sm text-white/75 [animation-delay:600ms]">Votre première démo est à dix minutes d&apos;ici.</p>
      <a href="/demarrer" className="hw-pop mt-6 rounded-2xl bg-ciel px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgb(42_99_214/0.9)] [animation-delay:1200ms]">Essayer Devanto →</a>
    </div>
  );
}

/** Le parcours en continu, comme un petit film muet avec bruitages : pour le haut de la page d'accueil. */
export function MotionFilm({
  steps,
  sky,
  price,
  total,
  desktop,
  mobile,
}: {
  steps: HowStep[];
  sky: ReactNode;
  price: string;
  total: string;
  desktop: ReactNode;
  mobile: ReactNode;
}) {
  // Plans : -1 = ouverture, 0…n-1 = étapes, n = fin.
  const [shot, setShot] = useState(-1);
  const [round, setRound] = useState(0);
  const [visible, setVisible] = useState(false);
  const [scale, setScale] = useState(1);
  const [sound, setSound] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const n = steps.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / FILM_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      disableSound();
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(
      () => {
        setShot((x) => (x >= n ? -1 : x + 1));
        setRound((r) => r + 1);
      },
      shot === -1 ? INTRO : shot === n ? OUTRO : FILM_STEP,
    );
    return () => clearTimeout(t);
  }, [visible, shot, round, n]);

  // Bruitage de changement de plan.
  const live = sound && visible;
  useEffect(() => {
    if (live) play(shot === -1 || shot === n ? "chime" : "whoosh");
  }, [shot, round, live, n]);

  const toggleSound = () => {
    if (sound) {
      disableSound();
      setSound(false);
    } else if (enableSound()) {
      setSound(true);
    }
  };
  const go = (i: number) => {
    setShot(i);
    setRound((r) => r + 1);
  };

  const key = `${shot}-${round}`;
  const step = shot >= 0 && shot < n ? steps[shot] : null;
  return (
    <div ref={root} className="relative isolate overflow-hidden bg-[#0b1230] text-center" style={{ aspectRatio: `${FILM_W} / ${FILM_H}` }}>
      {sky}
      <div className="absolute top-0 left-0 z-10 origin-top-left" style={{ width: FILM_W, height: FILM_H, transform: `scale(${scale})` }}>
        <div key={key} className="hw-scene h-full pb-9" role="img" aria-label={step ? `Animation : ${step.title}` : "Animation : Devanto"}>
          {shot === -1 && <SceneIntro />}
          {shot === 0 && <SceneZone on={visible} sound={live} />}
          {shot === 1 && <SceneMap on={visible} sound={live} />}
          {shot === 2 && <SceneCard on={visible} price={price} sound={live} />}
          {shot === 3 && <SceneSite on={visible} desktop={desktop} mobile={mobile} sound={live} />}
          {shot === 4 && <ScenePipeline on={visible} sound={live} />}
          {shot === 5 && <SceneDocs on={visible} total={total} sound={live} />}
          {shot === 6 && <SceneDomain on={visible} sound={live} />}
          {shot === n && <SceneOutro />}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/60 to-transparent px-4 pt-6 pb-2.5 text-left">
          <p key={key} className="hw-pop text-[11px] font-semibold text-white">
            {step && <><span className="mr-1.5 text-white/50 tabular-nums">{shot + 1}/{n}</span>{step.title}</>}
          </p>
          <div className="flex gap-1">
            {steps.map((s, i) => (
              <button key={s.title} type="button" aria-label={s.title} onClick={() => go(i)} className="h-1 w-5 overflow-hidden rounded-full bg-white/25">
                {(i < shot || shot === n) && <span className="block h-full bg-white" />}
                {i === shot && <span key={key} className="hw-bar block h-full bg-white" style={{ animationDuration: `${FILM_STEP}ms`, animationPlayState: visible ? "running" : "paused" }} />}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          className={`absolute top-3 right-3 z-30 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold backdrop-blur transition ${sound ? "bg-white text-slate-900" : "bg-black/45 text-white ring-1 ring-white/25 hover:bg-black/60"}`}
        >
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 8v4h3l4 3.5v-11L6 8z" fill="currentColor" />
            {sound ? <path d="M13.5 7a4.5 4.5 0 0 1 0 6M15.5 4.5a8 8 0 0 1 0 11" /> : <path d="m13.5 7.5 4 5m0-5-4 5" />}
          </svg>
          {sound ? "Son activé" : "Activer le son"}
        </button>
      </div>
    </div>
  );
}
