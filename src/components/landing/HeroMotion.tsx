import type { ReactNode } from "react";

/** Cadre du film de démonstration sous le titre : l'écran d'un poste de pilotage. */
export function HeroMotion({ children }: { children: ReactNode }) {
  return (
    <div className="gx-hublot">
      <div>{children}</div>
    </div>
  );
}
