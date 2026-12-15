import type { ReactNode } from "react";

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl text-encre">{title}</h1>
        {sub && <p className="mt-1 text-encre/60">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Kpi({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string; tone?: "alerte" | "ok" }) {
  return (
    <div className="rounded-2xl border border-encre/10 bg-white p-4">
      <p className="text-xs font-semibold tracking-wide text-encre/55 uppercase">{label}</p>
      <p className={`mt-2 font-display text-3xl tabular-nums ${tone === "alerte" ? "text-alerte" : tone === "ok" ? "text-sauge" : "text-encre"}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-encre/50">{hint}</p>}
    </div>
  );
}

export function Panel({ title, hint, children, className = "" }: { title: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-encre/10 bg-white p-5 ${className}`}>
      <h2 className="font-semibold text-encre">{title}{hint && <span className="ml-2 text-xs font-normal text-encre/50">{hint}</span>}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** Barres horizontales simples : une ligne par valeur. */
export function Bars({ rows, color = "bg-cuivre" }: { rows: { label: string; value: number; note?: string }[]; color?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate text-encre/70">{r.label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-encre/5"><span className={`block h-full rounded-full ${color}`} style={{ width: `${(r.value / max) * 100}%` }} /></span>
          <span className="w-16 text-right font-semibold text-encre tabular-nums">{r.note ?? r.value}</span>
        </li>
      ))}
    </ul>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl border border-dashed border-encre/15 px-4 py-6 text-center text-sm text-encre/55">{children}</p>
);
