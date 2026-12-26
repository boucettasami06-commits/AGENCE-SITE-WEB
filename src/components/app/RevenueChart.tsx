/**
 * Encaissé cumulé du mois, jour par jour, face au rythme nécessaire pour atteindre l'objectif.
 * Uniquement des factures marquées « payée » : aucune projection.
 */
export function RevenueChart({ daily, goal, today, days, format }: { daily: number[]; goal: number; today: number; days: number; format: (n: number) => string }) {
  const W = 600;
  const H = 190;
  const cum: number[] = [];
  daily.slice(0, today).forEach((n) => cum.push((cum[cum.length - 1] ?? 0) + n));
  const max = Math.max(goal, cum[cum.length - 1] ?? 0) * 1.06 || 1;
  const x = (d: number) => ((d - 1) / Math.max(1, days - 1)) * W;
  const y = (v: number) => H - (v / max) * H;
  // Une marche par jour d'encaissement : la courbe dit exactement quand l'argent est entré.
  const pts = cum.flatMap((v, i) => (i && v !== cum[i - 1] ? [`${x(i + 1)},${y(cum[i - 1])}`, `${x(i + 1)},${y(v)}`] : [`${x(i + 1)},${y(v)}`]));
  const last = cum[cum.length - 1] ?? 0;
  const ticks = [1, 8, 15, 22, days].filter((d, i, a) => i === 0 || d - a[i - 1] > 2);
  return (
    <figure className="min-w-0" data-courbe-mois>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-40 w-full overflow-visible sm:h-[190px]" role="img" aria-label={`Encaissé cumulé du mois : ${format(last)} au jour ${today}, pour un objectif de ${format(goal)}.`}>
          {[0.5, 1].map((k) => (
            <line key={k} x1="0" x2={W} y1={y(goal * k)} y2={y(goal * k)} stroke="#16181d" strokeOpacity={k === 1 ? 0.22 : 0.07} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1="0" x2={W} y1={H} y2={H} stroke="#16181d" strokeOpacity="0.1" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <line x1="0" y1={y(goal / days)} x2={W} y2={y(goal)} stroke="#a5a9b2" strokeWidth="1.5" strokeDasharray="2 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          {pts.length > 1 && <polygon points={`0,${H} ${pts.join(" ")} ${x(today)},${H}`} fill="#2a63d6" fillOpacity="0.07" className="cp-fade" />}
          <polyline points={pts.join(" ")} fill="none" stroke="#2a63d6" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          {cum.map((v, i) => (
            <rect key={i} x={x(i + 1) - W / days / 2} y="0" width={W / days} height={H} fill="transparent">
              <title>{`Jour ${i + 1} : ${format(v)} encaissés`}</title>
            </rect>
          ))}
        </svg>
        <span aria-hidden className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cuivre ring-[3px] ring-white" style={{ left: `${(x(today) / W) * 100}%`, top: `${(y(last) / H) * 100}%` }} />
        <span aria-hidden className="absolute left-0 -translate-y-[calc(100%+3px)] text-xs text-encre-500 tabular-nums" style={{ top: `${(y(goal) / H) * 100}%` }}>{format(goal)}</span>
      </div>
      <div className="relative mt-2 h-4 text-xs text-encre-500 tabular-nums" aria-hidden>
        {ticks.map((d, i) => (
          <span key={d} className={`absolute ${i === 0 ? "" : d === days ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${(x(d) / W) * 100}%` }}>{d}</span>
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-encre-500">
        <span className="flex items-center gap-2"><i className="h-0.5 w-4 rounded bg-cuivre" />Encaissé</span>
        <span className="flex items-center gap-2"><i className="w-4 border-t-2 border-dotted border-encre-300" />Rythme pour atteindre l&apos;objectif</span>
      </figcaption>
    </figure>
  );
}
