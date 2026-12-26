import Link from "next/link";
import type { ReactNode } from "react";

/** Tête de page : un titre de une, le propos et les actions alignés sur la même ligne de base. */
export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pb-4">
      <div className="max-w-4xl">
        <h1 className="font-display text-encre">{title}</h1>
        {sub && <p className="mt-4 max-w-xl text-[17px] leading-snug text-encre/80">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

/** Un chapitre : son titre dans la marge de gauche (3 colonnes), son contenu sur les 9 autres. */
export function Chapter({ title, hint, href, cta, children, id }: { title: string; hint?: ReactNode; href?: string; cta?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-encre pt-4 lg:grid lg:grid-cols-12 lg:gap-x-6">
      <div className="mb-6 lg:col-span-3 lg:mb-0">
        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-encre">{title}</h2>
        {hint && <p className="mt-1.5 max-w-xs text-sm leading-snug text-encre/70">{hint}</p>}
        {href && <Link href={href} className="mt-3 inline-block text-sm font-semibold text-cuivre-800 underline-offset-4 hover:underline">{cta} →</Link>}
      </div>
      <div className="min-w-0 lg:col-span-9 [&_[data-kpi-lien]]:border-t-0 [&_[data-kpi-lien]]:pt-1">{children}</div>
    </section>
  );
}

/** Un chiffre clé, composé comme un chiffre de une. Avec `href`, le bloc entier ouvre la liste détaillée correspondante. */
export function Kpi({ label, value, hint, tone, href }: { label: string; value: ReactNode; hint?: string; tone?: "alerte" | "ok"; href?: string }) {
  // Les montants, plus longs, descendent d'un corps pour rester sur une ligne.
  const long = typeof value === "string" && value.length > 7;
  const body = (
    <>
      <p className="flex items-start justify-between gap-2 text-sm leading-tight font-medium text-encre">
        <span>{label}</span>
        {href && <span aria-hidden className="text-encre/40 transition-colors group-hover:text-cuivre">→</span>}
      </p>
      <p className={`mt-5 font-display whitespace-nowrap tabular-nums ${long ? "text-[clamp(1.6rem,2.6vw,2.5rem)] leading-[1.6]!" : "text-[clamp(2.75rem,4.6vw,4.25rem)]"} ${tone === "alerte" ? "text-alerte" : "text-encre"}`}>{value}</p>
      {hint && <p className="mt-2 text-[13px] leading-snug text-encre/60">{hint}</p>}
    </>
  );
  if (href)
    return (
      <Link href={href} className="group block border-t border-encre pt-2.5 pb-4 transition-colors hover:border-cuivre hover:text-cuivre" data-kpi-lien>
        {body}
      </Link>
    );
  return <div className="border-t border-encre pt-2.5 pb-4">{body}</div>;
}

export function Panel({ title, hint, children, className = "", id }: { title: string; hint?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 border-t border-encre pt-3.5 ${className}`}>
      <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-encre">{title}{hint && <span className="mt-1 block text-sm font-normal tracking-normal text-encre/60">{hint}</span>}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Barres horizontales. Une ligne avec `href` ouvre la liste détaillée correspondante. */
export function Bars({ rows, color = "bg-cuivre" }: { rows: { label: string; value: number; note?: string; href?: string }[]; color?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const cls = "grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 border-b border-encre/15 py-2 text-[15px]";
  return (
    <ul className="border-t border-encre/15">
      {rows.map((r) => {
        const inner = (
          <>
            <span className="truncate text-encre">{r.label}</span>
            <span className="block h-3"><span className={`ws-regle block h-full ${color}`} style={{ width: `${(r.value / max) * 100}%` }} /></span>
            <span className="w-16 text-right font-semibold text-encre tabular-nums">{r.note ?? r.value}</span>
          </>
        );
        return (
          <li key={r.label}>
            {r.href ? (
              <Link href={r.href} className={`${cls} transition-colors hover:border-encre`} data-barre-lien>{inner}</Link>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="border-t border-encre/15 py-5 text-[15px] leading-snug text-encre/70">{children}</p>
);
