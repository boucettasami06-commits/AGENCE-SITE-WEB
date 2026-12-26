/**
 * Le cadran de l'objectif du mois.
 * - couronne extérieure : un repère par jour du mois, allumés jusqu'à aujourd'hui ;
 * - orbite intérieure : part de l'objectif déjà encaissée, avec sa balise.
 * On lit d'un coup d'œil si les encaissements avancent plus vite que le calendrier.
 */
export function CadranMission({ percent, day, days, label }: { percent: number | null; day: number; days: number; label: string }) {
  const v = Math.min(100, Math.max(0, percent ?? 0));
  const R = 168;
  return (
    <div className="gx-cadran" role="img" aria-label={label} data-cadran={percent ?? "aucun"}>
      <img src="/galactic/planete.webp" alt="" width={900} height={900} />
      <svg viewBox="0 0 400 400" aria-hidden>
        <defs>
          <linearGradient id="gx-arc" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#438cff" /><stop offset="1" stopColor="#8f74ff" /></linearGradient>
          <filter id="gx-halo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        {Array.from({ length: days }, (_, i) => {
          const a = ((i + 0.5) / days) * 360;
          const past = i + 1 <= day;
          const now = i + 1 === day;
          return <line key={i} x1="200" x2="200" y1={now ? 3 : 8} y2={now ? 18 : 15} transform={`rotate(${a} 200 200)`} stroke={now ? "#fff" : past ? "#8f98d8" : "#3a4270"} strokeWidth={now ? 3 : 1.6} strokeLinecap="round" />;
        })}
        <circle cx="200" cy="200" r={R} fill="none" stroke="rgb(163 169 220 / 0.18)" strokeWidth="2" />
        {v > 0 && (
          <>
            <g transform="rotate(-90 200 200)" fill="none" stroke="url(#gx-arc)" strokeLinecap="round">
              <circle className="gx-arc" cx="200" cy="200" r={R} pathLength="100" strokeWidth="7" opacity=".55" filter="url(#gx-halo)" style={{ "--v": v } as React.CSSProperties} />
              <circle className="gx-arc" cx="200" cy="200" r={R} pathLength="100" strokeWidth="5" style={{ "--v": v } as React.CSSProperties} />
            </g>
            <g className="gx-balise" style={{ "--a": `${v * 3.6}deg` } as React.CSSProperties}>
              <circle cx="200" cy={200 - R} r="15" fill="#7657ff" opacity=".35" />
              <circle cx="200" cy={200 - R} r="7" fill="#fff" />
            </g>
          </>
        )}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        {percent === null ? (
          <p className="max-w-[9.5rem] font-display text-lg leading-snug text-white">Aucun objectif fixé</p>
        ) : (
          <>
            <p className="font-display text-[clamp(3rem,13vw,4.4rem)] leading-none text-white tabular-nums [text-shadow:0_2px_26px_rgb(8_10_22/0.85)]">{percent}<span className="ml-1 text-[0.45em]">%</span></p>
            <p className="mt-2 text-sm font-medium text-white [text-shadow:0_1px_12px_rgb(8_10_22/0.95)]">de l&apos;objectif du mois</p>
          </>
        )}
      </div>
    </div>
  );
}
