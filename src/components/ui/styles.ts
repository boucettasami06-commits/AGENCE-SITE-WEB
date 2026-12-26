/* Websolt A : coins légèrement arrondis, une seule couleur d'action, ombres d'un pixel. */
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-encre px-4 py-2 text-sm font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(22_24_29/0.18)] transition hover:bg-encre-700 active:scale-[0.985] disabled:opacity-50",
  copper:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-cuivre px-4 py-2 text-sm font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(36_80_173/0.3)] transition hover:bg-cuivre-700 active:scale-[0.985] disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-encre/12 bg-white px-4 py-2 text-sm font-medium text-encre shadow-[0_1px_2px_rgb(22_24_29/0.04)] transition hover:border-encre/25 hover:bg-ivoire active:scale-[0.985] disabled:opacity-50",
  small:
    "inline-flex items-center justify-center gap-1.5 rounded-md border border-encre/12 bg-white px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-encre shadow-[0_1px_1px_rgb(22_24_29/0.03)] transition hover:border-encre/25 hover:bg-ivoire active:scale-[0.985] disabled:opacity-50",
};

export const input =
  "w-full rounded-lg border border-encre/14 bg-white px-3 py-2 text-sm text-encre placeholder:text-encre/45 shadow-[0_1px_1px_rgb(22_24_29/0.03)] outline-none transition focus:border-cuivre focus:ring-3 focus:ring-cuivre/15";

export const label = "mb-1.5 block text-[13px] font-medium text-encre-600";

export const card = "rounded-xl border border-encre/8 bg-white shadow-[0_1px_2px_rgb(22_24_29/0.035)]";

export const STATUS_STYLE = {
  nouveau: "bg-sky-50 text-sky-800",
  a_contacter: "bg-encre-100 text-encre-700",
  r1: "bg-cuivre-100 text-cuivre-800",
  r2: "bg-cuivre-100 text-cuivre-800",
  rdv: "bg-violet-50 text-violet-800",
  r3: "bg-indigo-50 text-indigo-800",
  client: "bg-sauge-100 text-sauge",
  pas_interesse: "bg-alerte/10 text-alerte",
  a_relancer: "bg-amber-50 text-amber-800",
} as const;
