/**
 * Attente de la recherche de prospects : trois points lumineux tournent en rond au centre,
 * avec le message dans une capsule de verre. Animation en CSS (voir .dv-orbit dans globals.css).
 */
export function SearchLoader() {
  return (
    <div className="flex flex-col items-center gap-5 rounded-[28px] bg-[#070b1f]/90 px-8 py-7 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9),0_0_60px_-20px_rgb(74_133_242/0.6)] ring-1 ring-white/15 backdrop-blur-xl">
      <span className="dv-orbit relative block h-14 w-14" aria-hidden>
        <i className="dv-orbit-dot" />
        <i className="dv-orbit-dot" />
        <i className="dv-orbit-dot" />
      </span>
      <p className="text-center text-base font-semibold tracking-tight text-white sm:text-lg">
        Nous sommes en train de chercher des prospects…
      </p>
    </div>
  );
}
