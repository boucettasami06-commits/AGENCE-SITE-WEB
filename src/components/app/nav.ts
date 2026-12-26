/**
 * Menu de l'application : huit entrées, chacune regroupant les pages d'un même sujet.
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
    tabs: [{ href: "/app/prospects", label: "Liste" }, { href: "/app/suivi", label: "Suivi des affaires" }, { href: "/app/carte", label: "Carte" }],
  },
  {
    id: "sites", label: "Sites", icon: "M4 4h7v7H4V4Zm9 0h7v4h-7V4ZM4 13h7v7H4v-7Zm9-3h7v10h-7V10Z",
    tabs: [{ href: "/app/modeles", label: "Modèles de sites" }, { href: "/app/sites", label: "Mes démos" }],
  },
  {
    id: "echanges", label: "Échanges", icon: "M4 4h16v12H8l-4 4V4Zm2 2v9.200L7.200 14H18V6H6Zm2 2h8v2H8V8Zm0 3h5v2H8v-2Z",
    tabs: [{ href: "/app/appels", label: "Appels" }, { href: "/app/communications", label: "Communications" }, { href: "/app/scripts", label: "Scripts d'appel" }],
  },
  {
    id: "gestion", label: "Clients et factures", icon: "M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5L14 3.5ZM8 12v2h8v-2H8Zm0 4v2h8v-2H8Z",
    tabs: [{ href: "/app/documents", label: "Devis & factures" }, { href: "/app/clients", label: "Clients" }],
  },
  {
    id: "equipe", label: "Équipe", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20v-1.5C2 15.9 5.6 14 9 14s7 1.9 7 4.5V20H2Zm16 0v-1.5c0-1.3-.5-2.4-1.4-3.3 2.6.3 5.4 1.5 5.4 3.300V20h-4Z",
    tabs: [{ href: "/app/equipe", label: "Équipe" }, { href: "/app/commissions", label: "Commissions" }, { href: "/app/automatisations", label: "Automatisations" }],
  },
  {
    id: "abonnement", label: "Abonnement", icon: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 2v2h16V7H4Zm0 5v5h16v-5H4Zm2 2h5v1.500H6V14Z",
    tabs: [{ href: "/app/abonnement", label: "Abonnement" }, { href: "/app/credits", label: "Jetons et crédits" }],
  },
];

/** Pages masquées selon le compte : l'équipe hors base partagée, « Jetons et crédits » tant que les offres ne sont pas lancées. */
export const visibleTabs = (g: NavGroup, o: { teamEnabled: boolean; billing: boolean }) =>
  g.tabs.filter((t) => (o.teamEnabled || t.href !== "/app/equipe") && (o.billing || t.href !== "/app/credits"));

const under = (path: string, href: string) => path === href || path.startsWith(href + "/");
/** Le groupe auquel appartient une adresse de l'application (fiches et sous-pages comprises). */
export const groupOf = (path: string) => NAV.find((g) => g.tabs.some((t) => under(path, t.href))) ?? null;
