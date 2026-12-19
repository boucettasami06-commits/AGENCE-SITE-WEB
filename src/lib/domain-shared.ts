import type { DomainInfo, DomainProblem, DomainStatus } from "./types";

/** En-tête posé sur les réponses servies sur le nom de domaine d'un client : il dit quel site répond. */
export const SITE_HEADER = "x-websolt-site";

/** État d'une demande de nom de domaine, tel que l'interface le reçoit. */
export interface DomainState {
  domain: string | null;
  status: DomainStatus;
  info: DomainInfo;
}

export type DomainStep = "achat" | "dns" | "verification" | "connecte" | "action";

/** Les anciennes fiches « en attente » attendaient leur réglage DNS. */
export const stepOf = (s: DomainStatus): DomainStep | null => (s === "aucun" ? null : s === "en_attente" ? "dns" : s);

export const STEP_LABEL: Record<DomainStep, string> = {
  achat: "En attente d'achat",
  dns: "Configuration DNS requise",
  verification: "Vérification en cours",
  connecte: "Connecté",
  action: "Action requise",
};

/** Ce qu'il reste à faire, selon ce qui bloque. */
export const PROBLEM_TEXT: Record<DomainProblem, string> = {
  site: "Créez le site de ce prospect : le raccordement reprendra dès sa publication.",
  publication: "Publiez le site depuis l'éditeur : le raccordement reprendra aussitôt.",
  hebergeur: "Le raccordement automatique n'est pas activé sur cette installation : l'administrateur doit autoriser Websolt à gérer les domaines chez l'hébergeur.",
  conflit: "Ce domaine est déjà utilisé par un autre projet chez l'hébergeur. Retirez-le de ce projet, puis relancez la vérification.",
  refus: "L'hébergeur refuse ce domaine pour ce compte. Vérifiez que vous en avez bien le contrôle, puis relancez la vérification.",
  delai: "Les DNS sont en place, mais le domaine n'affiche toujours pas le site. Vérifiez qu'aucun autre service (redirection, protection, ancien hébergement) ne répond à sa place, puis relancez la vérification.",
  non_enregistre: "Le registre n'indique pas encore ce domaine comme enregistré. Terminez l'achat chez le fournisseur, puis réessayez.",
};

/** Fournisseurs chez qui acheter un nom de domaine, avec leur recherche préremplie quand elle existe. */
export interface Registrar {
  id: string;
  name: string;
  /** Adresse d'achat ; la recherche y est préremplie si `prefilled`. */
  buy: (domain: string) => string;
  prefilled: boolean;
}

/** Page d'achat OVHcloud avec le nom déjà recherché (vend .fr, .com, .net, .eu, .shop…). */
export function ovhBuyUrl(domain: string) {
  return `https://order.eu.ovhcloud.com/fr/order/webcloud/?#/webCloud/domain/select?domain=${encodeURIComponent(domain)}`;
}

export const REGISTRARS: Registrar[] = [
  { id: "vercel", name: "Vercel", buy: (d) => `https://vercel.com/domains/search?q=${encodeURIComponent(d)}`, prefilled: true },
  // Tunnel de commande OVHcloud : le nom arrive déjà recherché, avec son prix et le bouton « Acheter » (vérifié le 19/12/2026).
  { id: "ovh", name: "OVHcloud", buy: ovhBuyUrl, prefilled: true },
  // Recherche préremplie non vérifiée chez Gandi : le lien ouvre sa page de noms de domaine, le nom est copié.
  { id: "gandi", name: "Gandi", buy: () => "https://www.gandi.net/fr/domain", prefilled: false },
];

export const registrarOf = (id: string | null | undefined) => REGISTRARS.find((r) => r.id === id) ?? null;

/** Proposition de nom de domaine à l'achat. */
export interface DomainOffer {
  domain: string;
  state: "libre" | "pris" | "inconnu";
  /** Prix pour un an chez l'hébergeur, en dollars ; null s'il ne vend pas cette extension ou n'a pas été interrogé. */
  price: { amount: number; renewal: number | null } | null;
}
