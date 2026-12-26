/** Jeu d'icônes de la variante Galactic : trait de 1,6, grille de 24, angles arrondis. */
const P = {
  tableau: "M4 18a8 8 0 1 1 16 0M12 18l4-5M4 18h16",
  prospection: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM15.500 8.500l-2 5-5 2 2-5 5-2Z",
  prospects: "M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM3 19.500c.4-3.300 2.800-5 6-5s5.600 1.700 6 5M16 5a3.300 3.300 0 0 1 0 6.200M18 14.800c1.700.8 2.700 2.300 3 4.700",
  demos: "M3.500 5h17v11h-17zM9 20h6M12 16v4M10.500 8.200v4.600l4-2.300-4-2.300Z",
  sites: "M4 5.500h16v13H4zM4 9.500h16M9 9.500v9M6.500 7.500h.01M9 7.500h.01",
  crm: "M5 5v14M5 6h6v5H5M13 6h6v9h-6zM5 15h4",
  abonnement: "M12 3l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.200l5.900-.8L12 3Z",
  credits: "M12 7c4.400 0 8-1.300 8-2.500S16.400 2.500 12 2.500 4 3.300 4 4.500 7.600 7 12 7ZM4 4.500v7.300c0 1.300 3.600 2.500 8 2.500s8-1.200 8-2.500V4.500M4 11.800v7.200c0 1.300 3.600 2.500 8 2.500s8-1.200 8-2.500v-7.200",
  parametres: "M4 7h9M17 7h3M15 9.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400ZM4 17h3M11 17h9M9 19.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400Z",
  revenus: "M4 17l5.500-5.500 3.500 3.500L20 8M15 8h5v5",
  menu: "M4 7h16M4 12h16M4 17h10",
  fermer: "M6 6l12 12M18 6L6 18",
  verrou: "M7 11V8a5 5 0 0 1 10 0v3M5.500 11h13v9h-13z",
  chevron: "M9 6l6 6-6 6",
} as const;
export type GxIconName = keyof typeof P;
export const GxIcon = ({ name, className }: { name: GxIconName; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={P[name]} /></svg>
);
