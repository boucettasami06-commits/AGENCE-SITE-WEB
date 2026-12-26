export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-encre px-4 py-2 text-sm font-medium text-ivoire transition hover:bg-encre-700 active:scale-[0.98] disabled:opacity-50",
  copper:
    "wb-accent inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition active:scale-[0.98] disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-encre/12 bg-encre/4 px-4 py-2 text-sm font-medium text-encre transition hover:border-encre/25 hover:bg-encre/8 active:scale-[0.98] disabled:opacity-50",
  small:
    "inline-flex items-center justify-center gap-1.5 rounded-md border border-encre/12 bg-encre/4 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-encre transition hover:border-encre/25 hover:bg-encre/8 disabled:opacity-50",
};

export const input =
  "w-full rounded-lg border border-encre/12 bg-white px-3 py-2 text-sm text-encre placeholder:text-encre/40 outline-none transition focus:border-cuivre focus:ring-2 focus:ring-cuivre/25";

export const label = "mb-1.5 block text-xs font-medium text-encre/70";

export const card = "rounded-2xl border border-encre/10 bg-white";

/** Pastilles de statut : teinte sourde, texte clair, bordure fine. */
export const STATUS_STYLE = {
  nouveau: "bg-sky-400/12 text-sky-300 ring-1 ring-inset ring-sky-400/20",
  a_contacter: "bg-slate-400/12 text-slate-300 ring-1 ring-inset ring-slate-400/20",
  r1: "bg-blue-400/12 text-blue-300 ring-1 ring-inset ring-blue-400/20",
  r2: "bg-indigo-400/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/25",
  rdv: "bg-violet-400/14 text-violet-300 ring-1 ring-inset ring-violet-400/22",
  r3: "bg-amber-300/12 text-amber-200 ring-1 ring-inset ring-amber-300/20",
  client: "bg-emerald-400/12 text-emerald-300 ring-1 ring-inset ring-emerald-400/20",
  pas_interesse: "bg-rose-400/12 text-rose-300 ring-1 ring-inset ring-rose-400/20",
  a_relancer: "bg-orange-400/12 text-orange-300 ring-1 ring-inset ring-orange-400/20",
} as const;
