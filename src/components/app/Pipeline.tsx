import Link from "next/link";

/**
 * La progression commerciale : une colonne par étape, de même largeur, sur toute la page.
 * La hauteur dit le nombre de prospects ; les étapes conclues se distinguent (signé en bleu, refusé en contour).
 */
export function Pipeline({ rows }: { rows: { id: string; label: string; value: number; href: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const total = rows.reduce((s, r) => s + r.value, 0);
  return (
    <section className="border-t border-encre pt-4" data-progression-commerciale>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-encre">Progression commerciale</h2>
        <p className="text-sm text-encre/70">{total.toLocaleString("fr-FR")} prospect{total > 1 ? "s" : ""}, par étape du suivi</p>
      </div>

      {/* Ordinateur et tablette : colonnes. */}
      <ol className="mt-8 hidden grid-cols-9 gap-x-1.5 md:grid">
        {rows.map((r, i) => (
          <li key={r.id}>
            <Link href={r.href} className="group flex h-full flex-col" data-barre-lien aria-label={`${r.label} : ${r.value} prospect${r.value > 1 ? "s" : ""}`}>
              <span className="flex h-72 flex-col justify-end border-b border-encre">
                <span className="pb-1.5 font-display text-[clamp(2.25rem,4vw,3.75rem)] text-encre tabular-nums transition-colors group-hover:text-cuivre">{r.value}</span>
                <span
                  className={`ws-colonne block transition-colors ${r.id === "client" ? "bg-cuivre group-hover:bg-encre" : r.id === "pas_interesse" ? "bg-encre-100 group-hover:bg-cuivre" : "bg-encre group-hover:bg-cuivre"}`}
                  style={{ height: `${(r.value / max) * 210}px`, animationDelay: `${i * 45}ms` }}
                />
              </span>
              <span className="pt-2 text-sm leading-tight font-medium text-encre group-hover:text-cuivre">{r.label}</span>
            </Link>
          </li>
        ))}
      </ol>

      {/* Téléphone : la même lecture, à l'horizontale. */}
      <ol className="mt-6 border-t border-encre/15 md:hidden">
        {rows.map((r) => (
          <li key={r.id}>
            <Link href={r.href} className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 border-b border-encre/15 py-2.5 text-[15px]">
              <span className="truncate font-medium">{r.label}</span>
              <span className="block h-4"><span className={`ws-regle block h-full ${r.id === "client" ? "bg-cuivre" : r.id === "pas_interesse" ? "bg-ivoire-300" : "bg-encre"}`} style={{ width: `${(r.value / max) * 100}%` }} /></span>
              <span className="text-right text-lg font-semibold tabular-nums">{r.value}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
