import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl text-encre sm:text-[2.35rem] sm:leading-[1.1]">{title}</h1>
        {sub && <p className="mt-1 text-encre/60">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

/** Un chiffre clé. Avec `href`, le bloc entier ouvre la liste détaillée correspondante. */
export function Kpi({ label, value, hint, tone, href }: { label: string; value: ReactNode; hint?: string; tone?: "alerte" | "ok"; href?: string }) {
  const body = (
    <>
      <p className="flex items-start justify-between gap-2 text-[13px] font-medium text-encre/70">
        <span>{label}</span>
        {href && <span aria-hidden className="text-encre/35 transition group-hover:translate-x-0.5 group-hover:text-encre/70">→</span>}
      </p>
      <p className={`vr-chiffre mt-2 font-display text-[1.6rem] leading-none whitespace-nowrap tabular-nums sm:text-[2rem] ${tone === "alerte" ? "text-alerte" : tone === "ok" ? "text-sauge" : "text-encre"}`}>{value}</p>
      {hint && <p className="mt-2 text-xs text-encre/50">{hint}</p>}
    </>
  );
  if (href)
    return (
      <Link href={href} className="vr-lueur group block rounded-2xl border border-encre/10 bg-white p-4 focus-visible:outline-2 focus-visible:outline-cuivre" data-kpi-lien>
        {body}
      </Link>
    );
  return <div className="rounded-2xl border border-encre/10 bg-white p-4">{body}</div>;
}

export function Panel({ title, hint, children, className = "", id }: { title: string; hint?: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 rounded-2xl border border-encre/10 bg-white p-5 ${className}`}>
      <h2 className="font-semibold text-encre">{title}{hint && <span className="ml-2 text-xs font-normal text-encre/50">{hint}</span>}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** Barres horizontales simples : une ligne par valeur. */
/** Barres horizontales. Une ligne avec `href` ouvre la liste détaillée correspondante. */
export function Bars({ rows, color = "bg-cuivre" }: { rows: { label: string; value: number; note?: string; href?: string; color?: string }[]; color?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const cls = "grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 text-sm";
  return (
    <ul className="space-y-1">
      {rows.map((r, i) => {
        const inner = (
          <>
            <span className="truncate text-encre/70">{r.label}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-encre/5"><span className={`vr-jauge block h-full rounded-full ${r.color ?? color}`} style={{ width: `${(r.value / max) * 100}%`, "--i": i } as CSSProperties} /></span>
            <span className="w-16 text-right font-semibold text-encre tabular-nums">{r.note ?? r.value}</span>
          </>
        );
        return (
          <li key={r.label}>
            {r.href ? (
              <Link href={r.href} className={`${cls} -mx-2 rounded-lg px-2 py-1 transition hover:bg-encre/5`} data-barre-lien>{inner}</Link>
            ) : (
              <div className={`${cls} py-1`}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl border border-dashed border-encre/15 px-4 py-6 text-center text-sm text-encre/55">{children}</p>
);
