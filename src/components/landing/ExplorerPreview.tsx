"use client";

import { useMemo, useState } from "react";
import { DEMO_CITIES, searchDemo } from "@/lib/demo-data";
import { TRADE_LABELS, type TradeFilter } from "@/lib/types";

const CITIES = ["Lyon", "Bordeaux", "Nantes", "Lille"];
const TRADES: TradeFilter[] = ["tous", "restaurant", "coiffure", "artisan"];

/** Aperçu interactif de l'explorateur sur la page d'accueil (données fictives). */
export function ExplorerPreview() {
  const [city, setCity] = useState("Lyon");
  const [trade, setTrade] = useState<TradeFilter>("tous");
  const [active, setActive] = useState<string | null>(null);

  const data = useMemo(() => searchDemo(city, 5, trade), [city, trade]);
  const results = (data?.results ?? []).slice(0, 7);
  const c = DEMO_CITIES.find((x) => x.name === city)!;
  // Projection simple dans un carré de ±5 km
  const toXY = (lat: number, lng: number) => {
    const x = 50 + ((lng - c.lng) * 111 * Math.cos((c.lat * Math.PI) / 180) / 5) * 46;
    const y = 50 - ((lat - c.lat) * 111 / 5) * 46;
    return { x, y };
  };
  const noSite = (data?.results ?? []).filter((r) => !r.website).length;

  return (
    <div className="overflow-hidden rounded-[28px] border border-encre/10 bg-white shadow-[0_30px_80px_-30px_rgb(20_33_61/0.35)]">
      <div className="flex flex-wrap items-center gap-2 border-b border-encre/10 bg-ivoire-50 px-4 py-3">
        <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-encre/50">Ville</span>
        {CITIES.map((x) => (
          <button
            key={x}
            onClick={() => { setCity(x); setActive(null); }}
            className={`rounded-full px-3 py-1 text-sm transition ${x === city ? "bg-encre text-ivoire" : "bg-white text-encre ring-1 ring-encre/15 hover:ring-encre/40"}`}
          >
            {x}
          </button>
        ))}
        <span className="mx-1 hidden h-5 w-px bg-encre/15 sm:block" />
        <select
          value={trade}
          onChange={(e) => setTrade(e.target.value as TradeFilter)}
          className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-encre/15"
          aria-label="Métier"
        >
          {TRADES.map((t) => (
            <option key={t} value={t}>{t === "tous" ? "Tous les métiers" : TRADE_LABELS[t]}</option>
          ))}
        </select>
        <span className="ml-auto rounded-full bg-cuivre-100 px-2.5 py-1 text-xs font-semibold text-cuivre-800">
          Commerces fictifs
        </span>
      </div>
      <div className="grid md:grid-cols-[1fr_1.05fr]">
        <ul className="max-h-[380px] divide-y divide-encre/5 overflow-y-auto">
          {results.map((r) => (
            <li
              key={r.externalId}
              onMouseEnter={() => setActive(r.externalId)}
              onMouseLeave={() => setActive(null)}
              className={`flex items-start justify-between gap-3 px-4 py-3 transition ${active === r.externalId ? "bg-cuivre-100/60" : ""}`}
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-encre">{r.name}</p>
                <p className="truncate text-sm text-encre/60">{r.activity} · {r.address}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.siteStatus === "aucun" ? "bg-emerald-100 text-emerald-800" : r.siteStatus === "faible" ? "bg-rose-100 text-rose-800" : "bg-encre-100 text-encre-700"}`}>
                {r.siteStatus === "aucun" ? "Aucun site" : r.siteStatus === "faible" ? "Site à améliorer" : "Site correct"}
              </span>
            </li>
          ))}
          {results.length === 0 && <li className="px-4 py-10 text-center text-sm text-encre/50">Aucun résultat dans ce rayon.</li>}
        </ul>
        <div className="relative hidden min-h-[380px] bg-ivoire-200 md:block" aria-hidden>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d="M-5 62 C 20 55, 35 70, 55 58 S 85 40, 105 48" stroke="#9fb0d1" strokeWidth="3.5" fill="none" opacity=".55" />
            {[15, 32, 49, 66, 83].map((v) => (
              <g key={v} stroke="#14213d" strokeOpacity=".06" strokeWidth=".4">
                <line x1={v} y1="0" x2={v} y2="100" />
                <line x1="0" y1={v} x2="100" y2={v} />
              </g>
            ))}
            <circle cx="50" cy="50" r="46" fill="none" stroke="#b8692e" strokeOpacity=".35" strokeDasharray="1.5 1.5" strokeWidth=".5" />
          </svg>
          {results.map((r, i) => {
            const { x, y } = toXY(r.lat, r.lng);
            const on = active === r.externalId;
            return (
              <span
                key={r.externalId}
                style={{ left: `${x}%`, top: `${y}%` }}
                className={`absolute grid h-7 w-7 -translate-x-1/2 -translate-y-full place-items-center rounded-full rounded-bl-none text-[11px] font-semibold text-white shadow-md transition-transform ${r.siteStatus === "aucun" ? "bg-emerald-600" : r.siteStatus === "faible" ? "bg-rose-600" : "bg-slate-500"} ${on ? "z-10 scale-125 ring-4 ring-white" : ""}`}
              >
                {i + 1}
              </span>
            );
          })}
          <div className="absolute bottom-3 left-3 rounded-xl bg-white/90 px-3 py-2 text-xs text-encre shadow backdrop-blur">
            <strong className="text-cuivre-800">{noSite}</strong> commerces sans site à moins de 5 km de {city}
          </div>
        </div>
      </div>
    </div>
  );
}
