import { testimonials } from "@content/testimonials";

/**
 * Témoignages : alimenté par content/testimonials.ts.
 * Rien n'est affiché tant que la liste est vide (aucun avis inventé).
 */
export default function Testimonials() {
  if (testimonials.length === 0) return null;
  return (
    <ul className="mt-24 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {testimonials.map((t, i) => (
        <li key={i} data-reveal data-delay={(i % 3) * 0.1} className="flex flex-col rounded-[3px] border border-ink/10 bg-ivory/60 p-8 md:p-10">
          <blockquote className="font-display flex-1 text-[1.7rem] leading-[1.2]">
            <span className="text-rose-ink" aria-hidden="true">« </span>
            {t.quote}
            <span className="text-rose-ink" aria-hidden="true"> »</span>
          </blockquote>
          <p className="mt-8 text-sm">
            <span className="font-medium">{t.author}</span>
            {t.service && <span className="text-ink-soft"> · {t.service}</span>}
          </p>
          {(t.source || t.date) && (
            <p className="eyebrow mt-2 text-ink-soft">
              {[t.source, t.date].filter(Boolean).join(" · ")}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
