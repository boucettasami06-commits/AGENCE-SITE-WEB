/** Ciel dessiné en SVG : dégradé + nuages floutés. Purement décoratif. */
const CLOUDS: { x: number; y: number; s: number; o: number }[] = [
  { x: 60, y: 330, s: 1.5, o: 0.95 },
  { x: 250, y: 520, s: 1.1, o: 0.85 },
  { x: 1180, y: 150, s: 0.8, o: 0.7 },
  { x: 1290, y: 430, s: 1.3, o: 0.9 },
  { x: 820, y: 90, s: 0.5, o: 0.5 },
  { x: 420, y: 120, s: 0.45, o: 0.45 },
  { x: 1040, y: 600, s: 0.9, o: 0.8 },
];

export function Sky({ hills = false }: { hills?: boolean }) {
  return (
    <div className="dv-sky pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        className="animate-drift absolute -inset-x-[4%] inset-y-0 h-full w-[108%]"
      >
        <defs>
          <filter id="dv-cloud" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <linearGradient id="dv-cloud-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#dbe6ff" />
          </linearGradient>
        </defs>
        {CLOUDS.map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`} opacity={c.o} filter="url(#dv-cloud)" fill="url(#dv-cloud-fill)">
            <ellipse cx="0" cy="40" rx="95" ry="34" />
            <ellipse cx="-45" cy="22" rx="42" ry="34" />
            <ellipse cx="8" cy="0" rx="56" ry="48" />
            <ellipse cx="62" cy="24" rx="40" ry="30" />
          </g>
        ))}
      </svg>
      {hills && (
        <svg viewBox="0 0 1440 420" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[46%] w-full">
          <defs>
            <linearGradient id="dv-hill-a" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a9c3f7" />
              <stop offset="1" stopColor="#e6eefe" />
            </linearGradient>
            <linearGradient id="dv-hill-b" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c9dafb" />
              <stop offset="1" stopColor="#fff" />
            </linearGradient>
            <linearGradient id="dv-hill-c" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e9f0ff" />
              <stop offset="0.7" stopColor="#fff" />
            </linearGradient>
          </defs>
          <path d="M0 150 180 70l150 80 190-120 210 130 190-90 230 110 290-100v390H0z" fill="url(#dv-hill-a)" opacity=".75" />
          <path d="M0 230c160-70 300-60 470-10s300 40 470-30 330-40 500 30v200H0z" fill="url(#dv-hill-b)" />
          <path d="M0 320c220-60 420-40 700 0s520 20 740-30v130H0z" fill="url(#dv-hill-c)" />
        </svg>
      )}
      {/* Poussière lumineuse */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgb(255 255 255 / .9) 1px, transparent 1.6px), radial-gradient(circle, rgb(255 255 255 / .6) 1px, transparent 1.4px)",
          backgroundSize: "190px 170px, 130px 210px",
          backgroundPosition: "20px 30px, 90px 120px",
          maskImage: "linear-gradient(180deg, #000 0%, #000 55%, transparent 85%)",
        }}
      />
    </div>
  );
}
