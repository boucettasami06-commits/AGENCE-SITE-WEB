/** Monogramme « AN » — A et N entrelacés dans un cercle, traits fins. */
export default function Monogram({
  className,
  title,
  strokeWidth = 1.1,
}: {
  className?: string;
  title?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* A */}
      <path pathLength={1} d="M30 72 L50 26 L70 72" />
      {/* barre du A */}
      <path pathLength={1} d="M37.4 55 L62.6 55" />
      {/* N : deux jambages — la diagonale est celle du A */}
      <path pathLength={1} d="M50 72 L50 26 M70 72 L70 26" />
      <circle pathLength={1} cx="50" cy="50" r="44" strokeWidth={strokeWidth * 0.7} />
    </svg>
  );
}
