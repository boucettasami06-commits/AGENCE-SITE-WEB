import type { ReactNode } from "react";

/** Cadre du film de démonstration sous le titre. */
export function HeroMotion({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full rounded-2xl bg-white p-1.5 shadow-[0_0_0_1px_rgb(22_24_29/0.08),0_30px_60px_-34px_rgb(22_24_29/0.3)] sm:p-2">
      <div className="relative overflow-hidden rounded-xl">{children}</div>
    </div>
  );
}
