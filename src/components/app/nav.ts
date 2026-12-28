/**
 * Menu de l'application : chaque entrée regroupe les pages d'un même sujet.
 * Les pages d'un groupe restent toutes accessibles, en onglets en haut de page (SectionTabs).
 */
export interface NavTab { href: string; label: string }
export interface NavGroup { id: string; label: string; icon: string; tabs: NavTab[] }

export const NAV: NavGroup[] = [
  {
    id: "journee", label: "Ma journée", icon: "M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm-2 8h14v10H5V10Zm2 2v2h4v-2H7Z",
    tabs: [{ href: "/app/objectifs", label: "Objectifs" }, { href: "/app/aujourdhui", label: "Aujourd'hui" }, { href: "/app/calendrier", label: "Calendrier" }, { href: "/app/tableau", label: "Tableau de bord" }],
  },
  { id: "explorer", label: "Explorateur", icon: "M11 4a7 7 0 1 0 4.2 12.6L20 21.4 21.4 20l-4.8-4.8A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z", tabs: [{ href: "/app/explorer", label: "Explorateur" }] },
  {
    id: "prospects", label: "Prospects", icon: "M4 5h16v2H4zm0 6h16v2H4zm0 6h10v2H4z",
    tabs: [{ href: "/app/prospects", label: "Liste" }, { href: "/app/pipeline", label: "Pipeline" }, { href: "/app/suivi", label: "Suivi des affaires" }, { href: "/app/carte", label: "Carte" }],
  },
  {
    id: "sites", label: "Sites", icon: "M4 4h7v7H4V4Zm9 0h7v4h-7V4ZM4 13h7v7H4v-7Zm9-3h7v10h-7V10Z",
    tabs: [{ href: "/app/modeles", label: "Modèles de sites" }, { href: "/app/sites", label: "Mes démos" }],
  },
  {
    id: "echanges", label: "Échanges", icon: "M4 4h16v12H8l-4 4V4Zm2 2v9.200L7.200 14H18V6H6Zm2 2h8v2H8V8Zm0 3h5v2H8v-2Z",
    tabs: [{ href: "/app/appels", label: "Appels" }, { href: "/app/communications", label: "Communications" }],
  },
  {
    id: "formation", label: "Formation", icon: "M12 3 1 9l11 6 9-4.900V17h2V9L12 3Zm0 2.300L18.800 9 12 12.700 5.200 9 12 5.300ZM5 13.200V17c0 1.700 3.100 3 7 3s7-1.300 7-3v-3.800l-2 1.100V17c-.300.300-1.900 1-5 1s-4.700-.700-5-1v-2.700l-2-1.100Z",
    tabs: [{ href: "/app/formation", label: "Formation" }, { href: "/app/outils", label: "Outils" }],
  },
  { id: "scripts", label: "Scripts commerciaux", icon: "M5 3h11l4 4v14H5V3Zm2 2v14h11V8h-3V5H7Zm2 5h7v1.600H9V10Zm0 3.500h7v1.600H9v-1.600Z", tabs: [{ href: "/app/scripts", label: "Scripts commerciaux" }] },
  {
    id: "gestion", label: "Clients et factures", icon: "M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5L14 3.5ZM8 12v2h8v-2H8Zm0 4v2h8v-2H8Z",
    tabs: [{ href: "/app/documents", label: "Devis & factures" }, { href: "/app/clients", label: "Clients" }],
  },
  {
    id: "equipe", label: "Équipe", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20v-1.5C2 15.9 5.6 14 9 14s7 1.9 7 4.5V20H2Zm16 0v-1.5c0-1.3-.5-2.4-1.4-3.3 2.6.3 5.4 1.5 5.4 3.300V20h-4Z",
    tabs: [{ href: "/app/equipe", label: "Équipe" }, { href: "/app/commissions", label: "Commissions" }, { href: "/app/automatisations", label: "Automatisations" }],
  },
  { id: "parrainage", label: "Parrainage", icon: "M20 7h-2.200A3 3 0 0 0 12 4.800 3 3 0 0 0 6.200 7H4a1 1 0 0 0-1 1v3h1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8h1V8a1 1 0 0 0-1-1ZM9 5.500a1.500 1.500 0 0 1 1.500 1.500H9a.750.750 0 0 1 0-1.500Zm6 0a.750.750 0 0 1 0 1.500h-1.500A1.500 1.500 0 0 1 15 5.500ZM5 9h6v2H5V9Zm8 0h6v2h-6V9Zm-7 4h5v5H6v-5Zm7 0h5v5h-5v-5Z", tabs: [{ href: "/app/parrainage", label: "Parrainage" }] },
  {
    id: "abonnement", label: "Mes achats", icon: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 2v2h16V7H4Zm0 5v5h16v-5H4Zm2 2h5v1.500H6V14Z",
    tabs: [{ href: "/app/abonnement", label: "Mes achats" }, { href: "/app/credits", label: "Jetons et crédits" }],
  },
];

/**
 * Espace des fondateurs : affiché aux seuls comptes administrateurs de Websolt. Masquer le menu n'est pas la protection :
 * chaque page vérifie elle-même le droit d'accès, et la base aussi.
 */
export const FOUNDERS: NavGroup = {
  id: "fondateurs", label: "Espace fondateurs", icon: "M12 2 4 5v6c0 5 3.400 9.700 8 11 4.600-1.300 8-6 8-11V5l-8-3Zm0 2.100 6 2.300V11c0 4-2.600 7.700-6 8.900-3.400-1.200-6-4.900-6-8.900V6.400l6-2.300Zm-1 10.300 5-5-1.400-1.400L11 11.600 9.400 10 8 11.400l3 3Z",
  tabs: [{ href: "/app/admin", label: "Pilotage" }, { href: "/app/admin/studio", label: "Studio de tournage" }, { href: "/app/admin/couts", label: "Coûts" }, { href: "/app/admin/maintenance", label: "Maintenance" }, { href: "/app/beta", label: "Comptes de test" }],
};

/** Pages masquées selon le compte : l'équipe et le parrainage hors base partagée, « Jetons et crédits » tant que les offres ne sont pas lancées. */
export const visibleTabs = (g: NavGroup, o: { teamEnabled: boolean; billing: boolean }) =>
  g.tabs.filter((t) => (o.teamEnabled || (t.href !== "/app/equipe" && t.href !== "/app/parrainage")) && (o.billing || t.href !== "/app/credits"));

const under = (path: string, href: string) => path === href || path.startsWith(href + "/");
/** Le groupe auquel appartient une adresse de l'application (fiches et sous-pages comprises). */
export const groupOf = (path: string) => [...NAV, FOUNDERS].find((g) => g.tabs.some((t) => under(path, t.href))) ?? null;
