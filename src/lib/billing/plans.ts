/**
 * Offres Websolt : quotas, report des crédits prospects et fonctionnalités incluses.
 * Les valeurs de référence sont dans la base (table billing_plans, modifiable par l'admin) ;
 * celles-ci servent tant que la base n'est pas lue, et en mode local.
 */

export type Wallet = "prospect" | "generation";
export type PlanId = "decouverte" | "starter" | "pro" | "business";
export type StyleId = "studio" | "immersif" | "signature";

/**
 * Droits d'une offre. Seules des fonctionnalités réellement développées y figurent :
 * pas d'assistant IA, pas de connexion Gmail, pas d'assistance prioritaire tant qu'elles n'existent pas.
 */
export interface PlanFeatures {
  /** Niveau du CRM : basique (prospects, statuts, notes), complet (rendez-vous, clients, statistiques), avancé (équipe, devis). */
  crm: "basique" | "complet" | "avance";
  /** Business plan : objectif de chiffre d'affaires et plan d'action. */
  businessPlan: boolean;
  /** Automatisations : aucune, limitées (relances du suivi commercial) ou avancées (toutes, devis et factures compris). */
  automations: "aucune" | "limitees" | "avancees";
  /** Devis et factures. */
  quotes: boolean;
  /** Équipe et commissions. */
  team: boolean;
  /** Créer un site à partir d'un prospect enregistré dans le CRM. */
  fromProspect: boolean;
  /** Rendus de modèles accessibles ; null : tous. */
  styles: StyleId[] | null;
  /** Nombre de rendus à choisir parmi « styles » (Starter : 1 au choix parmi 3) ; 0 : tous ceux de la liste. */
  styleChoice: number;
  /** Familles de métiers des modèles (identifiants de src/lib/catalog) ; null : toutes. */
  sectors: string[] | null;
}

export interface Plan {
  id: PlanId;
  name: string;
  priceCents: number;
  currency: string;
  prospectQuota: number;
  generationQuota: number;
  rolloverMonths: number;
  rolloverCapFactor: number;
  features: PlanFeatures;
  whopPlanId: string | null;
}

const ALL_STYLES: StyleId[] = ["studio", "immersif", "signature"];
/** Familles principales des modèles ; Business ouvre tous les métiers (sport, automobile, hébergement, créatifs, services…). */
const MAIN_SECTORS = ["restauration", "beaute", "alimentation", "habitat", "boutiques", "sante"];

export const DEFAULT_FEATURES: PlanFeatures = {
  crm: "basique", businessPlan: false, automations: "aucune", quotes: false, team: false, fromProspect: false, styles: ALL_STYLES, styleChoice: 1, sectors: MAIN_SECTORS,
};

export const DEFAULT_PLANS: Plan[] = [
  {
    id: "decouverte", name: "Sans abonnement", priceCents: 0, currency: "EUR", prospectQuota: 0, generationQuota: 0, rolloverMonths: 0, rolloverCapFactor: 0, whopPlanId: null,
    features: { ...DEFAULT_FEATURES },
  },
  {
    id: "starter", name: "Starter", priceCents: 2900, currency: "EUR", prospectQuota: 100, generationQuota: 20, rolloverMonths: 3, rolloverCapFactor: 2, whopPlanId: null,
    features: { ...DEFAULT_FEATURES },
  },
  {
    id: "pro", name: "Pro", priceCents: 5900, currency: "EUR", prospectQuota: 500, generationQuota: 100, rolloverMonths: 3, rolloverCapFactor: 2, whopPlanId: null,
    features: { crm: "complet", businessPlan: true, automations: "limitees", quotes: false, team: false, fromProspect: true, styles: ALL_STYLES, styleChoice: 0, sectors: MAIN_SECTORS },
  },
  {
    id: "business", name: "Business", priceCents: 9900, currency: "EUR", prospectQuota: 1500, generationQuota: 300, rolloverMonths: 3, rolloverCapFactor: 2, whopPlanId: null,
    features: { crm: "avance", businessPlan: true, automations: "avancees", quotes: true, team: true, fromProspect: true, styles: null, styleChoice: 0, sectors: null },
  },
];

export const PAID_PLANS: PlanId[] = ["starter", "pro", "business"];

export const planById = (plans: Plan[], id: string | null | undefined) => plans.find((p) => p.id === id) ?? plans.find((p) => p.id === "decouverte") ?? DEFAULT_PLANS[0];

/** Rendu accessible : dans la liste de l'offre et, pour une offre « au choix », égal au rendu choisi (ou encore à choisir). */
export const styleAllowed = (plan: Plan, style: string, chosen?: string | null) =>
  (plan.features.styles === null || plan.features.styles.includes(style as StyleId)) && (plan.features.styleChoice < 1 || !chosen || chosen === style);
export const sectorAllowed = (plan: Plan, group: string) => plan.features.sectors === null || plan.features.sectors.includes(group);

/** Fonctionnalités verrouillables : chacune a une page ou des actions contrôlées côté serveur. */
export type Feature = "business_plan" | "stats" | "rdv" | "clients" | "quotes" | "automations" | "team" | "from_prospect";

export const FEATURES: Record<Feature, { label: string; what: string; test: (f: PlanFeatures) => boolean }> = {
  business_plan: { label: "Business plan", what: "Fixez votre objectif de chiffre d'affaires mensuel : Websolt estime les clients à signer et les prospects à contacter, puis suit votre progression.", test: (f) => f.businessPlan },
  stats: { label: "Tableau de bord commercial", what: "Statistiques de conversion, activité par ville et par métier, progression de vos ventes.", test: (f) => f.crm !== "basique" },
  rdv: { label: "Rendez-vous et calendrier", what: "Planifiez vos rendez-vous et relances, et retrouvez-les dans un calendrier.", test: (f) => f.crm !== "basique" },
  clients: { label: "Suivi des clients", what: "Retrouvez vos clients signés, leurs sites et leur historique.", test: (f) => f.crm !== "basique" },
  quotes: { label: "Devis et factures", what: "Créez vos devis et factures avec les mentions légales, suivez leur statut et leur paiement.", test: (f) => f.quotes },
  automations: { label: "Automatisations", what: "Des rappels créés automatiquement pour relancer vos affaires et démarrer vos projets.", test: (f) => f.automations !== "aucune" },
  team: { label: "Équipe et commissions", what: "Invitez vos prospecteurs, répartissez les prospects et suivez les commissions de chacun.", test: (f) => f.team },
  from_prospect: { label: "Site à partir d'un prospect", what: "Créez un site directement depuis la fiche d'un prospect enregistré : ses coordonnées et ses photos sont reprises.", test: (f) => f.fromProspect },
};

export const hasFeature = (plan: Plan, f: Feature) => FEATURES[f].test(plan.features);

/** Offre la moins chère qui donne accès à une fonctionnalité, un rendu ou une famille de métiers. */
export function requiredPlan(plans: Plan[], need: { feature?: Feature; style?: string; sector?: string }): Plan | null {
  const order = PAID_PLANS.map((id) => planById(plans, id));
  return (
    order.find(
      (p) =>
        (need.feature ? hasFeature(p, need.feature) : true) &&
        (need.style ? p.features.styles === null || (p.features.styles.includes(need.style as StyleId) && p.features.styleChoice < 1) : true) &&
        (need.sector ? sectorAllowed(p, need.sector) : true),
    ) ?? null
  );
}

/** Règles d'automatisation accessibles : limitées au suivi commercial ; avancées : celles des devis et factures en plus. */
export const automationAllowed = (plan: Plan, rule: string) =>
  plan.features.automations === "avancees" || (plan.features.automations === "limitees" && (rule === "affaire_sans_suite" || rule === "signe_demarrage"));

/** Report maximal des crédits prospects : quota × facteur (Starter 200, Pro 1 000, Business 3 000). */
export const rolloverCap = (plan: Plan) => Math.floor(plan.prospectQuota * plan.rolloverCapFactor);

export const priceLabel = (cents: number, currency = "EUR") =>
  (cents / 100).toLocaleString("fr-FR", { style: "currency", currency, minimumFractionDigits: cents % 100 ? 2 : 0 });

/** Mention imposée sur chaque carte d'offre. */
export const planLegalLine = (n: number) => `Jusqu'à ${n.toLocaleString("fr-FR")} prospects par mois, selon les critères de recherche et la disponibilité des données.`;

export const WALLET_LABEL: Record<Wallet, string> = { prospect: "Crédits prospects", generation: "Crédits de génération" };
