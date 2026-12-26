import type { ReactNode } from "react";

/** Cadre du film de démonstration sous le titre. */
export function HeroMotion({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div className="absolute inset-x-10 -bottom-6 h-24 rounded-full bg-ciel/20 blur-3xl" aria-hidden />
      <div className="relative rounded-[28px] vr-verre p-2 shadow-[0_50px_100px_-40px_rgb(35_48_92/0.45)] sm:rounded-[40px] sm:p-4">
        <div className="relative overflow-hidden rounded-[20px] ring-1 ring-nuit/10 sm:rounded-[26px]">{children}</div>
      </div>
    </div>
  );
}
