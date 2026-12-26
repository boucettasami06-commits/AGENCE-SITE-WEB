"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import { Badge, Btn, Cursor, Mark, Orbit, Panel, SHOP, seg, type Key, type SceneProps } from "./kit";
import { useTourNumbers } from "./numbers";
import { OldSite } from "./OldSite";

export const AUDIT_MS = 17000;

const SCAN_END = 1400;
const ITEM0 = 1500;
const ITEM_GAP = 520;
const SUMMARY = 4800;
const CREATE = 5600;
const GENERATED = 8200;
/** Balayage automatique de la barre avant / après. */
const SWEEP_A = 8800;
const SWEEP_B = 12000;
const SETTLE = 13200;
export const AUDIT_HINT = SETTLE;

/** Critères réellement contrôlés par l'audit de Websolt. */
const CHECKS: [boolean, string][] = [
  [true, `Site trouvé : ${SHOP.oldSite}`],
  [false, "Pas de connexion sécurisée (https)"],
  [false, "Non adapté aux téléphones"],
  [false, "Site lent à charger"],
  [false, "Aucune description pour les moteurs de recherche"],
  [false, "Mise en page d'ancienne génération"],
];

const STEPS = ["Modèle choisi pour un barbier", "Textes et prestations rédigés", "Photos et couleurs appliquées", "Version téléphone prête"];

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

function autoPos(t: number) {
  if (t < SWEEP_A) return 0.02;
  if (t < SWEEP_B) return 0.02 + 0.96 * ease(seg(t, SWEEP_A, SWEEP_B));
  return 0.98 - 0.48 * ease(seg(t, SWEEP_B, SETTLE));
}

/** Comparaison avant / après : la barre glisse seule, et le visiteur peut la tirer (souris, doigt ou clavier). */
function BeforeAfter({ t, compact }: SceneProps) {
  const { preview, interact } = useTourNumbers();
  const [manual, setManual] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const pos = manual ?? autoPos(t);
  const pct = `${(pos * 100).toFixed(2)}%`;

  const at = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || !r.width) return;
    setManual(Math.min(1, Math.max(0, (clientX - r.left) / r.width)));
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    interact();
    at(e.clientX);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) at(e.clientX);
  };
  const up = () => {
    drag.current = false;
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.2 : 0.05;
    let next: number | null = null;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = pos - step;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = pos + step;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = 1;
    if (next === null) return;
    e.preventDefault();
    interact();
    setManual(Math.min(1, Math.max(0, next)));
  };

  const width = compact ? 390 : 1280;
  const hint = t >= SETTLE && manual === null;

  return (
    <div
      ref={box}
      className="relative h-full w-full cursor-ew-resize touch-none overflow-hidden select-none"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {/* Avant : l'ancien site (page d'ordinateur, même sur téléphone) */}
      <div className="absolute inset-0 overflow-hidden bg-[#efe6cf]">
        <ScaledFrame width={1000} interactive={false}>
          <OldSite />
        </ScaledFrame>
      </div>
      {/* Après : le nouveau site, révélé à gauche de la barre */}
      <div className="absolute inset-0 overflow-hidden bg-[#111]" style={{ clipPath: `inset(0 calc(100% - ${pct}) 0 0)` }}>
        {preview ? <ScaledFrame width={width} interactive={false}>{preview}</ScaledFrame> : null}
      </div>
      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#ffffff]/85 px-2.5 py-1 text-[11px] font-bold tracking-wide text-emerald-300 uppercase ring-1 ring-emerald-400/40 transition-opacity" style={{ opacity: pos > 0.12 ? 1 : 0 }}>
        Après
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-[#ffffff]/85 px-2.5 py-1 text-[11px] font-bold tracking-wide text-rose-300 uppercase ring-1 ring-rose-400/40 transition-opacity" style={{ opacity: pos < 0.88 ? 1 : 0 }}>
        Avant
      </span>
      {/* Barre */}
      <div className="absolute inset-y-0 z-10 -ml-px w-0.5 bg-[#fff] shadow-[0_0_18px_2px_rgb(157_188_250/0.9)]" style={{ left: pct }}>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Comparer l'ancien et le nouveau site"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos * 100)}
          aria-valuetext={`${Math.round(pos * 100)} % du nouveau site visible`}
          onKeyDown={key}
          className="absolute top-1/2 left-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-grab place-items-center rounded-full bg-[#2a5cf0] text-[#fff] shadow-[0_8px_24px_-6px_rgb(35_48_92/0.35)] ring-4 ring-[#fff]/90 outline-none focus-visible:ring-[#2a5cf0] active:cursor-grabbing"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
          </svg>
        </div>
      </div>
      {hint && (
        <p className="hw-pop pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full bg-[#ffffff]/90 px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-[#161a26] ring-1 ring-[#2a5cf0]/50">
          ← Faites glisser la barre →
        </p>
      )}
    </div>
  );
}

export function SceneAudit({ t, compact }: SceneProps) {
  const { price } = useTourNumbers();
  const compare = t >= GENERATED;
  const generating = t >= CREATE && t < GENERATED;
  const scan = seg(t, 200, SCAN_END);
  const shown = CHECKS.filter((_, i) => t >= ITEM0 + i * ITEM_GAP).length;
  const btn = compact ? [190, 352] : [216, 506];
  const keys: Key[] = [
    { at: 2200, x: btn[0] + 90, y: btn[1] - 140 },
    { at: CREATE - 700, x: btn[0], y: btn[1], click: true },
    { at: CREATE + 300, x: btn[0] + 40, y: btn[1] + 30, hide: true },
  ];

  if (compare) {
    return (
      <div className="hw-scene relative h-full w-full">
        <div className={`absolute flex items-center justify-between ${compact ? "inset-x-3 top-2" : "inset-x-4 top-3"}`}>
          <p className="text-[14px] font-semibold text-[#161a26]">
            {SHOP.name} <span className="font-normal text-[#5b6478]">· {compact ? "sur téléphone" : "nouveau site, composé pour un barbier"}</span>
          </p>
          {!compact && <Badge tone="green">Prêt à être montré</Badge>}
        </div>
        {compact ? (
          <div className="absolute top-10 left-1/2 h-[540px] w-[262px] -translate-x-1/2 rounded-[34px] bg-[#ffffff] p-2.5 ring-1 ring-[#b9c6e2] shadow-[0_30px_60px_-20px_rgb(35_48_92/0.35)]">
            <div className="h-full overflow-hidden rounded-[26px]">
              <BeforeAfter t={t} compact />
            </div>
          </div>
        ) : (
          <div className="absolute inset-x-4 top-12 bottom-4 overflow-hidden rounded-2xl ring-1 ring-[#b9c6e2] shadow-[0_30px_60px_-24px_rgb(35_48_92/0.35)]">
            <div className="flex h-8 items-center gap-1.5 bg-[#ffffff] px-3">
              <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-3 rounded-md bg-[#f3f6fc] px-3 py-0.5 text-[11px] text-[#434c62]">Aperçu de la démo · {SHOP.name}</span>
            </div>
            <div className="absolute inset-x-0 top-8 bottom-0">
              <BeforeAfter t={t} compact={false} />
            </div>
          </div>
        )}
      </div>
    );
  }

  const audit = (
    <Panel className="flex h-full flex-col p-4">
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-semibold text-[#161a26]">Audit du site actuel</p>
        <span className="text-[11px] text-[#5b6478]">{SHOP.oldSite}</span>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#f3f6fc]">
        <span className="block h-full rounded-full bg-[linear-gradient(90deg,#2a5cf0,#2a5cf0)]" style={{ width: `${scan * 100}%` }} />
      </div>
      <ul className={`mt-3 ${compact ? "space-y-1.5" : "space-y-2.5"}`}>
        {CHECKS.slice(0, shown).map(([ok, txt]) => (
          <li key={txt} className="hw-pop flex items-center gap-2.5 text-[12.5px] text-[#161a26]">
            <Mark ok={ok} />
            {txt}
          </li>
        ))}
      </ul>
      {t >= SUMMARY && (
        <div className="hw-pop mt-3 flex flex-wrap items-center gap-2">
          <Badge tone="red">5 points à améliorer</Badge>
          <span className="text-[12px] text-[#434c62]">
            Prix estimé : <b className="text-emerald-300">{price}</b>
          </span>
        </div>
      )}
      <Btn primary className="mt-auto h-10 w-full">
        {generating ? "Création en cours…" : "Créer le site"}
      </Btn>
    </Panel>
  );

  const thumb = (
    <div className="relative h-full overflow-hidden rounded-2xl ring-1 ring-[#b9c6e2]">
      <div className="absolute inset-0 bg-[#efe6cf]">
        <ScaledFrame width={1000} interactive={false}>
          <OldSite />
        </ScaledFrame>
      </div>
      {t < SUMMARY && (
        <span
          className="absolute inset-x-0 h-16 bg-[linear-gradient(180deg,transparent,rgb(61_123_240/0.35),transparent)]"
          style={{ top: `${((t / 900) % 1) * 100}%` }}
          aria-hidden
        />
      )}
      <span className="absolute bottom-2 left-2 rounded-full bg-[#ffffff]/90 px-2.5 py-1 text-[11px] font-semibold text-rose-300 ring-1 ring-rose-400/40">Site actuel</span>
    </div>
  );

  return (
    <div className="relative h-full w-full">
      {compact ? (
        <>
          <div className="absolute" style={{ left: 12, top: 12, width: 356, height: 380 }}>{audit}</div>
          <div className="absolute" style={{ left: 12, top: 404, width: 356, height: 184 }}>{thumb}</div>
        </>
      ) : (
        <>
          <div className="absolute" style={{ left: 16, top: 16, width: 400, height: 528 }}>{audit}</div>
          <div className="absolute" style={{ left: 432, top: 16, width: 416, height: 528 }}>{thumb}</div>
        </>
      )}

      {generating && (
        <div className="hw-scene absolute inset-0 z-20 grid place-items-center bg-[#ffffff]/70 backdrop-blur-[2px]">
          <div className="flex w-[300px] flex-col items-center gap-4 rounded-[24px] bg-[#ffffff]/95 px-6 py-6 ring-1 ring-[#b9c6e2] shadow-[0_30px_80px_-20px_rgb(35_48_92/0.35),0_0_60px_-20px_rgb(74_133_242/0.6)]">
            <Orbit size={44} />
            <p className="text-center text-[14px] font-semibold text-[#161a26]">Nous composons le site de {SHOP.name}…</p>
            <ul className="w-full space-y-1.5">
              {STEPS.map((s, i) => {
                const done = t >= CREATE + 500 + i * 550;
                return (
                  <li key={s} className={`flex items-center gap-2 text-[12px] transition-opacity duration-300 ${done ? "text-emerald-200 opacity-100" : "text-[#5b6478] opacity-50"}`}>
                    <span aria-hidden>{done ? "✓" : "·"}</span>
                    {s}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
      <Cursor keys={keys} t={t} />
    </div>
  );
}
