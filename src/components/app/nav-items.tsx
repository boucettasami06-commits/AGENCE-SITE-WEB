import type { ReactNode } from "react";

/** Icônes au trait de l'espace de travail (24 × 24). */
const I: Record<string, ReactNode> = {
  board: <><rect x="3" y="3" width="8" height="10" rx="1.5" /><rect x="13" y="3" width="8" height="6" rx="1.5" /><rect x="13" y="11" width="8" height="10" rx="1.5" /><rect x="3" y="15" width="8" height="6" rx="1.5" /></>,
  sun: <><path d="M8 3v3M16 3v3M4 9.5h16" /><rect x="4" y="4.500" width="16" height="16" rx="2.500" /><path d="m9 15 2 2 4-4" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20.500 20.500-4.500-4.500" /></>,
  users: <><path d="M4 6h16M4 12h16M4 18h9" /></>,
  phone: <path d="M6.500 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 5.500 5.500l1.500-2 4.500 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200Z" />,
  map: <><path d="M12 21s7-6.200 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21Z" /><circle cx="12" cy="9.500" r="2.500" /></>,
  script: <><path d="M5 4h14v12H10l-5 4V4Z" /><path d="M9 8.500h6M9 12h4" /></>,
  spark: <><path d="M12 3.500 13.900 9l5.600 2-5.600 2L12 18.500 10.100 13l-5.600-2 5.600-2L12 3.500Z" /><path d="M19 16.500v4M17 18.500h4" /></>,
  screen: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8.500 21h7M12 17v4" /></>,
  flow: <><rect x="3.500" y="4" width="4.500" height="16" rx="1.300" /><rect x="9.800" y="4" width="4.500" height="11" rx="1.300" /><rect x="16" y="4" width="4.500" height="7" rx="1.300" /></>,
  chat: <><path d="M4 5h16v11H9l-5 4V5Z" /><path d="M8 9.500h8M8 12.500h5" /></>,
  cal: <><rect x="4" y="5" width="16" height="15" rx="2.500" /><path d="M8 3v4M16 3v4M4 10.500h16" /></>,
  heart: <><path d="M12 3 5 6v5.500c0 4.500 3 8 7 9.500 4-1.500 7-5 7-9.500V6l-7-3Z" /><path d="m9 12 2.200 2.200L15.200 10" /></>,
  doc: <><path d="M6.500 3H14l4.500 4.500V21h-12V3Z" /><path d="M14 3v5h4.500M9.500 12.500h6M9.500 16h6" /></>,
  bolt: <path d="M13 3 5 13.500h6L10 21l8-10.500h-6L13 3Z" />,
  card: <><rect x="3" y="5" width="18" height="14" rx="2.500" /><path d="M3 10h18M7 15h4" /></>,
  coin: <><ellipse cx="12" cy="6.500" rx="7.500" ry="3" /><path d="M4.500 6.500v5.500c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3V6.500M4.500 12v5.500c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3V12" /></>,
  chart: <path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />,
  team: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c.500-3.700 3-5.500 6.500-5.500s6 1.800 6.500 5.500M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.900c2 .700 3.200 2.300 3.500 5.100" /></>,
  percent: <><path d="M18.500 5.500l-13 13" /><circle cx="7.500" cy="7.500" r="2.500" /><circle cx="16.500" cy="16.500" r="2.500" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.500 20.500c.700-4 3.500-6 7.500-6s6.800 2 7.500 6" /></>,
  out: <><path d="M14 4H6v16h8" /><path d="M10.500 12H20m-3.500-3.500L20 12l-3.500 3.500" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  rail: <><rect x="3.500" y="4.500" width="17" height="15" rx="2.500" /><path d="M9.500 4.500v15" /></>,
  lock: <><rect x="5.500" y="10.500" width="13" height="9.500" rx="2" /><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" /></>,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  bell: <><path d="M6 16.500V11a6 6 0 1 1 12 0v5.500l1.500 1.500h-15L6 16.500Z" /><path d="M10 21h4" /></>,
  euro: <path d="M18.500 6.500A7 7 0 1 0 18.500 17.500M3.500 10.500h10M3.500 13.500h9" />,
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
};
export type IconName = keyof typeof I;
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>{I[name]}</svg>;
}

export interface NavItem {
  group: string;
  href: string;
  label: string;
  icon: IconName;
  /** Deuxième touche du raccourci « G puis … ». */
  key?: string;
  /** Mots qui mènent aussi à cette page dans la palette. */
  words?: string;
}

export const NAV: NavItem[] = [
  { group: "", href: "/app/accueil", label: "Vue d'ensemble", icon: "board", key: "t", words: "accueil vue ensemble chiffre affaires ca" },
  { group: "", href: "/app/aujourdhui", label: "Aujourd'hui", icon: "sun", key: "a", words: "taches rappels relances" },
  { group: "", href: "/app/objectifs", label: "Objectifs", icon: "target", key: "o", words: "business plan chiffre affaires" },
  { group: "Prospection", href: "/app/explorer", label: "Explorateur", icon: "search", key: "e", words: "prospection recherche commerces ville" },
  { group: "Prospection", href: "/app/prospects", label: "Prospects", icon: "users", key: "p", words: "fiches liste" },
  { group: "Prospection", href: "/app/carte", label: "Carte", icon: "map", words: "plan" },
  { group: "Prospection", href: "/app/appels", label: "Appels", icon: "phone", key: "l", words: "telephone" },
  { group: "Prospection", href: "/app/scripts", label: "Scripts d'appel", icon: "script", words: "argumentaire" },
  { group: "Sites", href: "/app/modeles", label: "Modèles de sites", icon: "spark", key: "g", words: "generation modeles galerie creer" },
  { group: "Sites", href: "/app/sites", label: "Mes démos", icon: "screen", key: "d", words: "demonstrations sites" },
  { group: "CRM", href: "/app/suivi", label: "Suivi des affaires", icon: "flow", key: "s", words: "crm pipeline colonnes" },
  { group: "CRM", href: "/app/communications", label: "Communications", icon: "chat", words: "messages historique" },
  { group: "CRM", href: "/app/calendrier", label: "Calendrier", icon: "cal", key: "c", words: "agenda rendez-vous" },
  { group: "CRM", href: "/app/clients", label: "Clients", icon: "heart" },
  { group: "CRM", href: "/app/documents", label: "Devis & factures", icon: "doc", key: "f", words: "documents facturation" },
  { group: "CRM", href: "/app/automatisations", label: "Automatisations", icon: "bolt" },
  { group: "Compte", href: "/app/offres", label: "Abonnement", icon: "card", words: "offres tarifs plan starter pro business" },
  { group: "Compte", href: "/app/credits", label: "Mes crédits", icon: "coin", words: "consommation solde" },
  { group: "Équipe", href: "/app/tableau", label: "Tableau de bord", icon: "chart", words: "statistiques chiffres appels" },
  { group: "Équipe", href: "/app/equipe", label: "Équipe", icon: "team", words: "membres" },
  { group: "Équipe", href: "/app/commissions", label: "Commissions", icon: "percent" },
];
