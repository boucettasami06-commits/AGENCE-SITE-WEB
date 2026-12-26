export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-[10px] bg-encre px-5 py-2.5 text-sm font-semibold text-ivoire shadow-sm transition hover:bg-encre-700 disabled:opacity-50",
  copper:
    "inline-flex items-center justify-center gap-2 rounded-[10px] bg-cuivre px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8569ff] hover:shadow-[0_0_26px_-8px_#7657ff] disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-[10px] border border-encre/15 bg-white/60 px-5 py-2.5 text-sm font-semibold text-encre transition hover:border-encre/40 hover:bg-white disabled:opacity-50",
  small:
    "inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-encre/15 bg-white px-3 py-1.5 text-xs font-semibold text-encre transition hover:border-encre/40 disabled:opacity-50",
};

export const input =
  "w-full rounded-xl border border-encre/15 bg-white px-3.5 py-2.5 text-sm text-encre placeholder:text-encre/40 shadow-xs outline-none transition focus:border-cuivre focus:ring-2 focus:ring-cuivre/20";

export const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-encre/60";

export const card = "rounded-2xl border border-encre/10 bg-white shadow-[0_1px_2px_rgb(20_33_61/0.04)]";

/** États commerciaux : teinte discrète sur fond sombre, lisible dans une liste. */
export const STATUS_STYLE = {
  nouveau: "bg-sky-400/14 text-sky-200",
  a_contacter: "bg-slate-300/12 text-slate-200",
  r1: "bg-blue-400/16 text-blue-200",
  r2: "bg-indigo-400/18 text-indigo-200",
  rdv: "bg-violet-400/20 text-violet-200",
  r3: "bg-amber-300/14 text-amber-200",
  client: "bg-emerald-400/14 text-emerald-200",
  pas_interesse: "bg-rose-400/14 text-rose-200",
  a_relancer: "bg-orange-400/14 text-orange-200",
} as const;
