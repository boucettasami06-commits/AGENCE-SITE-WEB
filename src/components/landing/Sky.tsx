/** Ciel de jour dessiné : halos clairs, éclats scintillants. Purement décoratif. */

// Générateur pseudo-aléatoire à graine fixe : le rendu est identique à chaque fois.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const rnd = seeded(20261224);
const STARS = Array.from({ length: 110 }, () => {
  const big = rnd() > 0.86;
  return {
    left: +(rnd() * 100).toFixed(2),
    top: +(rnd() * 100).toFixed(2),
    size: +(big ? 2.2 + rnd() * 1.6 : 0.8 + rnd() * 1.2).toFixed(1),
    delay: +(rnd() * 6).toFixed(2),
    duration: +(2.2 + rnd() * 4).toFixed(2),
    big,
  };
});

export function Sky({ snow = false }: { snow?: boolean }) {
  return (
    <div className="dv-sky pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Nébuleuses */}
      <div className="animate-drift absolute -top-[20%] left-[8%] h-[70%] w-[55%] rounded-full bg-[#4f74ff]/25 blur-[110px]" />
      <div className="animate-drift absolute top-[10%] right-[-10%] h-[60%] w-[50%] rounded-full bg-[#ff5fa8]/15 blur-[120px] [animation-direction:alternate-reverse]" />
      <div className="absolute top-[38%] left-[30%] h-[40%] w-[40%] rounded-full bg-[#ffb07a]/12 blur-[120px]" />
      {/* Voie lactée */}
      <div className="absolute top-[12%] left-[-10%] h-[38%] w-[120%] -rotate-12 bg-[radial-gradient(ellipse_at_center,rgb(190_205_255/0.16),transparent_65%)]" />

      {STARS.map((s, i) => (
        <span
          key={i}
          className={`dv-star ${s.big ? "dv-star-big" : ""}`}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
      <span className="dv-shooting top-[14%] left-[62%]" />
      <span className="dv-shooting top-[34%] left-[18%] [animation-delay:7s]" />

      {snow && <SnowHills />}
    </div>
  );
}

/** Collines de neige au pied du bloc d'accueil (décor de Noël). */
export function SnowHills() {
  return (
    <svg viewBox="0 0 1440 420" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[40%] w-full">
      <defs>
        <linearGradient id="dv-snow-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c3c80" />
          <stop offset="1" stopColor="#141c44" />
        </linearGradient>
        <linearGradient id="dv-snow-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7f97dd" />
          <stop offset="1" stopColor="#1c2658" />
        </linearGradient>
        <linearGradient id="dv-snow-c" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef3ff" />
          <stop offset="0.3" stopColor="#9db1ea" />
          <stop offset="1" stopColor="#1c2658" />
        </linearGradient>
        <linearGradient id="dv-snow-d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04050c" stopOpacity="0" />
          <stop offset="1" stopColor="#04050c" />
        </linearGradient>
      </defs>
      <path d="M0 150 180 70l150 80 190-120 210 130 190-90 230 110 290-100v390H0z" fill="url(#dv-snow-a)" opacity=".8" />
      <path d="M0 230c160-70 300-60 470-10s300 40 470-30 330-40 500 30v200H0z" fill="url(#dv-snow-b)" />
      <path d="M0 320c220-60 420-40 700 0s520 20 740-30v130H0z" fill="url(#dv-snow-c)" />
      <rect x="0" y="290" width="1440" height="130" fill="url(#dv-snow-d)" />
    </svg>
  );
}
