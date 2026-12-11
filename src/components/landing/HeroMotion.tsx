import type { ReactNode } from "react";

/** Cadre du motion sous le titre : le film du parcours y joue en boucle. */
export function HeroMotion({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div className="absolute inset-x-10 -bottom-6 h-24 rounded-full bg-ciel/40 blur-3xl" aria-hidden />
      <div className="relative rounded-[28px] bg-white/45 p-2 shadow-[0_50px_100px_-40px_rgb(38_51_122/0.6)] ring-1 ring-white/80 backdrop-blur-md sm:rounded-[40px] sm:p-4">
        <div className="relative overflow-hidden rounded-[20px] ring-1 ring-nuit/10 sm:rounded-[26px]">{children}</div>
      </div>
    </div>
  );
}
