import Link from "next/link";
import type { ReactNode } from "react";

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/**
 * L'objectif de revenus, composé comme une une : le montant encaissé en très grand,
 * puis une règle graduée du montant visé, avec le repère du rythme du mois.
 */
export function GoalHero({ title, cash, goal, expected, money, note, source, action }: {
  title: ReactNode;
  cash: number;
  goal: number;
  /** Montant attendu aujourd'hui pour tenir le rythme du mois. */
  expected: number;
  money: (n: number) => string;
  note: ReactNode;
  source: ReactNode;
  action?: ReactNode;
}) {
  const pct = clamp((cash / goal) * 100);
  const pace = clamp((expected / goal) * 100);
  const marks = [0, 25, 50, 75, 100];
  return (
    <section data-progression>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        {title}
        {action}
      </div>
      <div className="mt-6 grid items-end gap-x-6 gap-y-6 lg:grid-cols-12">
        <p className="font-display text-[clamp(4.25rem,22vw,7.5rem)] lg:text-[clamp(7.5rem,14.5vw,13.5rem)] leading-[0.8]! tracking-[-0.065em]! whitespace-nowrap text-encre lg:col-span-8 -ml-[0.04em]">
          <Link href="/app/documents?type=facture&etat=paye" className="transition-colors hover:text-cuivre" data-kpi-lien aria-label={`Encaissé ce mois-ci : ${money(cash)}. Voir les factures payées`}>{money(cash)}</Link>
        </p>
        <div className="lg:col-span-4">
          <p className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-encre">sur {money(goal)}</p>
          <p className="mt-2 text-[15px] leading-snug text-encre/80">{note}</p>
        </div>
      </div>

      <div className="mt-10" role="progressbar" aria-label="Encaissé ce mois-ci" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(cash, goal)} aria-valuetext={`${money(cash)} sur ${money(goal)}`}>
        <div className="relative h-14 border-y border-encre sm:h-20">
          <span className="ws-regle absolute inset-y-0 left-0 bg-cuivre" style={{ width: `${pct}%` }} />
          {/* Graduations : une tous les 5 %, plus longue tous les 25 %. */}
          {Array.from({ length: 19 }, (_, i) => (i + 1) * 5).map((g) => (
            <span key={g} aria-hidden className={`absolute bottom-0 w-px ${g < pct ? "bg-ivoire/70" : "bg-encre"} ${g % 25 ? "h-2" : "h-5"}`} style={{ left: `${g}%` }} />
          ))}
          {cash < goal && (
            <span className="absolute -top-2 -bottom-2 w-[3px] bg-encre" style={{ left: `calc(${pace}% - 1.5px)` }}>
              <span className={`absolute bottom-full mb-1 text-[13px] leading-tight whitespace-nowrap text-encre ${pace > 60 ? "right-0 text-right" : "left-0"}`}>Rythme du mois : {money(expected)}</span>
            </span>
          )}
        </div>
        <div className="relative mt-2 h-5 text-[13px] text-encre/70 tabular-nums" aria-hidden>
          {marks.map((k) => (
            <span key={k} className={`absolute ${k === 0 ? "" : k === 100 ? "-translate-x-full" : "-translate-x-1/2"} ${k === 25 || k === 75 ? "hidden sm:inline" : ""}`} style={{ left: `${k}%` }}>{money(Math.round((goal * k) / 100))}</span>
          ))}
        </div>
      </div>
      <p className="mt-2 text-[13px] text-encre/60">{source}</p>
    </section>
  );
}
