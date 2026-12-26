"use client";

import { useEffect, useRef, useState } from "react";

const M = { t: 14, r: 14, b: 22, l: 44 };
/** Graduations rondes : 3 ou 4 lignes au plus. */
function ticks(max: number) {
  const raw = max / 3;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * pow).find((s) => s >= raw)!;
  return Array.from({ length: Math.floor(max / step + 1e-6) + 1 }, (_, i) => i * step);
}

/**
 * Encaissé cumulé du mois (ligne) face au rythme nécessaire pour atteindre l'objectif (pointillés).
 * Les valeurs viennent des factures payées ; rien n'est extrapolé après aujourd'hui.
 */
export function CashChart({ cumul, goal, days, currency, month }: { cumul: number[]; goal: number; days: number; currency: "EUR" | "CHF"; month: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  const H = 190;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const o = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const money = (n: number) => new Intl.NumberFormat(currency === "CHF" ? "fr-CH" : "fr-FR", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  const last = cumul.length;
  const max = Math.max(goal, cumul[last - 1] ?? 0) * 1.04;
  const iw = Math.max(1, w - M.l - M.r), ih = H - M.t - M.b;
  // Jour 0 = début du mois, à zéro.
  const x = (d: number) => M.l + (d / days) * iw;
  const y = (v: number) => M.t + ih - (v / max) * ih;
  const pts = [[0, 0], ...cumul.map((v, i) => [i + 1, v])];
  // Marches : un encaissement arrive un jour donné, il ne « monte » pas progressivement.
  const line = pts.reduce((s, [d, v], i) => (i ? `${s}H${x(d).toFixed(1)}V${y(v).toFixed(1)}` : `M${x(d).toFixed(1)} ${y(v).toFixed(1)}`), "");
  const pick = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    setAt(Math.min(days, Math.max(1, Math.round(((clientX - r.left - M.l) / iw) * days))));
  };
  const shown = at === null ? null : { d: at, v: at <= last ? cumul[at - 1] : null, g: (goal * at) / days };
  return (
    <div
      ref={box}
      className="relative outline-offset-4"
      style={{ height: H }}
      tabIndex={0}
      role="group"
      aria-label={`Encaissé cumulé en ${month} : ${money(cumul[last - 1] ?? 0)} au jour ${last}, objectif ${money(goal)}. Flèches gauche et droite pour lire chaque jour.`}
      onPointerMove={(e) => pick(e.clientX)}
      onPointerDown={(e) => pick(e.clientX)}
      onPointerLeave={() => setAt(null)}
      onBlur={() => setAt(null)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        setAt((v) => Math.min(days, Math.max(1, (v ?? last) + (e.key === "ArrowRight" ? 1 : -1))));
      }}
    >
      {w > 0 && (
        <svg width={w} height={H} aria-hidden className="block">
          <defs><linearGradient id="wb-cash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b8cff" stopOpacity="0.2" /><stop offset="1" stopColor="#5b8cff" stopOpacity="0" /></linearGradient></defs>
          {ticks(max).map((t) => (
            <g key={t}>
              <line x1={M.l} x2={w - M.r} y1={y(t)} y2={y(t)} stroke="rgb(255 255 255 / 0.06)" />
              <text x={M.l - 8} y={y(t) + 3.5} textAnchor="end" fontSize="11" fill="#868c98" style={{ fontVariantNumeric: "tabular-nums" }}>{t >= 10000 ? `${(t / 1000).toLocaleString("fr-FR")} k` : t.toLocaleString("fr-FR")}</text>
            </g>
          ))}
          {[1, 8, 15, 22, days].map((d) => <text key={d} x={x(d)} y={H - 5} textAnchor={d === days ? "end" : "middle"} fontSize="11" fill="#868c98">{d}</text>)}
          <line x1={x(0)} y1={y(0)} x2={x(days)} y2={y(goal)} stroke="#a0a6b1" strokeWidth="1.500" strokeDasharray="6 4" />
          <path d={`${line}V${y(0)}H${x(0)}Z`} fill="url(#wb-cash)" />
          <path d={line} fill="none" stroke="#5b8cff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {!shown && <circle cx={x(last)} cy={y(cumul[last - 1] ?? 0)} r="4.500" fill="#5b8cff" stroke="#15171a" strokeWidth="2" />}
          {shown && (
            <>
              <line x1={x(shown.d)} x2={x(shown.d)} y1={M.t} y2={H - M.b} stroke="rgb(255 255 255 / 0.25)" />
              <circle cx={x(shown.d)} cy={y(shown.g)} r="4" fill="#a0a6b1" stroke="#15171a" strokeWidth="2" />
              {shown.v !== null && <circle cx={x(shown.d)} cy={y(shown.v)} r="4.500" fill="#5b8cff" stroke="#15171a" strokeWidth="2" />}
            </>
          )}
        </svg>
      )}
      {shown && (
        <div className="wb-tip" style={{ top: 4, ...(x(shown.d) > w / 2 ? { right: w - x(shown.d) + 12 } : { left: x(shown.d) + 12 }) }} role="status">
          <p className="mb-1 text-[#a0a6b1]">{shown.d} {month}</p>
          <p className="flex justify-between gap-4"><span className="flex items-center gap-1.5"><i className="h-0.5 w-3 bg-[#5b8cff]" />Encaissé</span><b className="font-semibold">{shown.v === null ? "à venir" : money(shown.v)}</b></p>
          <p className="flex justify-between gap-4"><span className="flex items-center gap-1.5"><i className="w-3 border-t-2 border-dashed border-[#a0a6b1]" />Rythme</span><b className="font-semibold">{money(shown.g)}</b></p>
        </div>
      )}
    </div>
  );
}

/** Petites colonnes de tendance (14 jours), avec la valeur au survol. */
export function Spark({ values, labels, unit }: { values: number[]; labels: string[]; unit: string }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(1, ...values);
  return (
    <span className="relative flex h-9 items-end gap-[2px]" onPointerLeave={() => setAt(null)} role="img" aria-label={`14 derniers jours : ${values.reduce((a, b) => a + b, 0)} ${unit}`}>
      {values.map((v, i) => (
        <span key={i} className="flex h-full min-w-0 flex-1 items-end" onPointerEnter={() => setAt(i)}>
          <span className="block w-full rounded-t-[2px]" style={{ height: `${v ? Math.max(12, (v / max) * 100) : 5}%`, background: v ? (at === i ? "#a9c3ff" : "#5b8cff") : "rgb(255 255 255 / 0.12)" }} />
        </span>
      ))}
      {at !== null && <span className="wb-tip !min-w-0 whitespace-nowrap" style={{ bottom: "calc(100% + 6px)", right: 0 }}><span className="text-[#a0a6b1]">{labels[at]}</span> · <b>{values[at]} {unit}</b></span>}
    </span>
  );
}
