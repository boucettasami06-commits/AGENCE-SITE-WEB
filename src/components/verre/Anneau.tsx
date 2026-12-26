import type { CSSProperties, ReactNode } from "react";

/**
 * Jauge en anneau. « repere » (même unité que value) pose un trait : la position attendue à cette date, par exemple.
 * Le texte au centre est du HTML ordinaire : il reste lisible par un lecteur d'écran et sélectionnable.
 */
export function Anneau({ value, max, repere, size = 220, epaisseur = 16, couleur = "var(--color-cuivre)", label, children }: { value: number; max: number; repere?: number; size?: number; epaisseur?: number; couleur?: string; label: string; children?: ReactNode }) {
  const r = (size - epaisseur) / 2 - 3;
  const tour = 2 * Math.PI * r;
  const part = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const c = size / 2;
  const angle = repere != null && max > 0 ? Math.min(1, repere / max) * 360 : null;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="absolute inset-0" aria-hidden>
        <circle cx={c} cy={c} r={r} fill="none" stroke="rgb(35 48 92 / 0.09)" strokeWidth={epaisseur} />
        {part > 0 && (
          <circle
            className="vr-arc" cx={c} cy={c} r={r} fill="none" stroke={couleur} strokeWidth={epaisseur} strokeLinecap="round"
            strokeDasharray={tour} strokeDashoffset={tour * (1 - part)} transform={`rotate(-90 ${c} ${c})`} style={{ "--plein": tour } as CSSProperties}
          />
        )}
        {angle != null && <line x1={c} x2={c} y1={c - r - epaisseur / 2 - 2} y2={c - r + epaisseur / 2 + 2} stroke="var(--color-encre)" strokeWidth="3" strokeLinecap="round" transform={`rotate(${angle} ${c} ${c})`} />}
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}
