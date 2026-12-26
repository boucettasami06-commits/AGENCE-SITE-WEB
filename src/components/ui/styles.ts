const base = "inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:opacity-40";

export const btn = {
  primary: `${base} border border-encre bg-encre px-5 py-2.5 text-sm text-ivoire hover:border-cuivre hover:bg-cuivre`,
  copper: `${base} border border-cuivre bg-cuivre px-5 py-2.5 text-sm text-[#fff] hover:border-encre hover:bg-encre`,
  ghost: `${base} border border-encre bg-ivoire px-5 py-2.5 text-sm text-encre hover:bg-encre hover:text-ivoire`,
  small: `${base} border border-encre/30 bg-ivoire px-3 py-1.5 text-[13px] text-encre hover:border-encre hover:bg-encre hover:text-ivoire`,
};

export const input =
  "w-full border border-encre/35 bg-ivoire px-3 py-2.5 text-sm text-encre placeholder:text-encre/50 outline-none transition-colors hover:border-encre focus:border-cuivre focus:ring-1 focus:ring-cuivre";

export const label = "mb-1.5 block text-[13px] font-medium text-encre/70";

/** Un bloc éditorial : un filet noir en tête, le contenu aligné dessous. Ni cadre, ni ombre. */
export const card = "border-t border-encre bg-ivoire";

/** Statuts : du blanc (nouveau) au noir (signé), le bleu pour le rendez-vous, le rouge pour ce qui demande une relance. */
export const STATUS_STYLE = {
  nouveau: "border border-encre/30 text-encre",
  a_contacter: "border border-encre/30 bg-encre-100 text-encre",
  r1: "border border-cuivre-300 bg-cuivre-100 text-cuivre-800",
  r2: "border border-cuivre bg-ivoire text-cuivre-800",
  rdv: "border border-cuivre bg-cuivre text-[#fff]",
  r3: "border border-cuivre-800 bg-cuivre-800 text-[#fff]",
  client: "border border-encre bg-encre text-ivoire",
  pas_interesse: "border border-encre/20 text-encre/60",
  a_relancer: "border border-alerte text-alerte",
} as const;
