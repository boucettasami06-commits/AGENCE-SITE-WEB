/** En-tête de section : sur-titre numéroté + titre display multi-lignes. */
export default function SectionHead({
  index,
  eyebrow,
  title,
  italic = [1],
  as: Tag = "h2",
  className,
  dark,
  id,
}: {
  id?: string;
  index: string;
  eyebrow: string;
  title: readonly string[];
  italic?: number[];
  as?: "h2" | "h1";
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={className}>
      <p data-reveal className={`eyebrow flex items-center gap-4 ${dark ? "text-nude" : "text-rose-ink"}`}>
        <span>{index}</span>
        <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
        <span>{eyebrow}</span>
      </p>
      <Tag id={id} data-split className="font-display text-giant mt-6 md:mt-8">
        {title.map((line, i) => (
          <span key={i} className={`block ${italic.includes(i) ? `italic ${dark ? "text-nude" : "text-rose-ink"}` : ""}`}>
            {line}
            {/* espace entre les lignes, pour que le titre se lise d’un bloc (SEO) */}
            {i < title.length - 1 && " "}
          </span>
        ))}
      </Tag>
    </div>
  );
}
