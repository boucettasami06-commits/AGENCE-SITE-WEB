import type { ReactNode } from "react";

/** Cadre du film de démonstration sous le titre : bord fin, faisceau de lumière au-dessus. */
export function HeroMotion({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div className="absolute inset-x-[8%] -top-16 h-40 bg-[radial-gradient(50%_60%_at_50%_100%,rgb(91_140_255/0.32),rgb(139_108_255/0.12)_55%,transparent_75%)]" aria-hidden />
      <div className="relative rounded-[14px] border border-[#ffffff]/12 bg-[#101114] p-1.5 shadow-[0_60px_120px_-50px_rgb(0_0_0)] sm:rounded-[18px] sm:p-2">
        <div className="wb-beam absolute inset-x-[12%] -top-px h-px" aria-hidden />
        <div className="relative overflow-hidden rounded-[10px] ring-1 ring-[#ffffff]/8 sm:rounded-[12px]">{children}</div>
      </div>
    </div>
  );
}
