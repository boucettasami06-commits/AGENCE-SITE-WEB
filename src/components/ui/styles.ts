export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-encre px-5 py-2.5 text-sm font-semibold text-ivoire shadow-sm transition hover:bg-encre-700 disabled:opacity-50",
  copper:
    "inline-flex items-center justify-center gap-2 rounded-full bg-cuivre px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cuivre-700 disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full border border-encre/15 bg-white/60 px-5 py-2.5 text-sm font-semibold text-encre transition hover:border-encre/40 hover:bg-white disabled:opacity-50",
  small:
    "inline-flex items-center justify-center gap-1.5 rounded-full border border-encre/15 bg-white px-3 py-1.5 text-xs font-semibold text-encre transition hover:border-encre/40 disabled:opacity-50",
};

export const input =
  "w-full rounded-xl border border-encre/15 bg-white px-3.5 py-2.5 text-sm text-encre placeholder:text-encre/40 shadow-xs outline-none transition focus:border-cuivre focus:ring-2 focus:ring-cuivre/20";

export const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-encre/60";

export const card = "rounded-2xl border border-encre/10 bg-white shadow-[0_1px_2px_rgb(20_33_61/0.04)]";

export const STATUS_STYLE = {
  nouveau: "bg-sky-100 text-sky-800",
  a_contacter: "bg-encre-100 text-encre-700",
  r1: "bg-cuivre-100 text-cuivre-800",
  r2: "bg-cuivre-100 text-cuivre-800",
  rdv: "bg-violet-100 text-violet-800",
  r3: "bg-ivoire-300 text-encre",
  client: "bg-sauge-100 text-sauge",
  pas_interesse: "bg-alerte/10 text-alerte",
  a_relancer: "bg-amber-100 text-amber-800",
} as const;
