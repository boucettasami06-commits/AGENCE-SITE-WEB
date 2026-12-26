/**
 * Parrainage : formes des données renvoyées par la base et libellés affichés.
 * Aucune règle n'est décidée ici : la base attribue, valide et annule ; ce module ne fait que présenter.
 * Vocabulaire : parrain, personne invitée, nouveau membre, récompense de parrainage.
 */
export const REFERRAL_COOKIE = "ws_parrain";
/** Durée de vie du lien suivi dans le navigateur de la personne invitée. */
export const REFERRAL_COOKIE_DAYS = 30;
export const validCode = (v: unknown): v is string => typeof v === "string" && /^[A-Z0-9]{6,12}$/.test(v);

export type Grid = Record<string, { generation?: number; prospect?: number }>;

export interface ReferralSettings {
  starter_discount_cents: number;
  pro_discount_cents: number;
  gifts: Grid;
  rewards: Grid;
  validation_days: number;
  bonus_validity_months: number;
  discount_validity_months: number;
  monthly_cap: number;
}

export interface RewardLine {
  id?: string;
  kind: "jetons" | "credits_crm" | "reduction";
  option?: "starter" | "pro" | null;
  amount: number;
  status: "a_choisir" | "en_attente" | "creditee" | "appliquee" | "annulee" | "expiree";
  expires_at?: string | null;
  settled_at?: string | null;
  posted?: boolean;
  code?: string | null;
  cancel_reason?: string | null;
}

export interface ReferralRow {
  id: string;
  label: string;
  test: boolean;
  signed_up_at: string;
  plan: string | null;
  path: "abonnement" | "equipe" | null;
  status: "inscrit" | "paiement_attente" | "confirme" | "valide" | "annule";
  joined_at: string | null;
  validate_after: string | null;
  validated_at: string | null;
  cancel_reason: string | null;
  note: string | null;
  subscription: string | null;
  gift: RewardLine[];
  reward: RewardLine[];
}

export interface HistoryLine {
  at: string;
  role: "parrain" | "invite";
  kind: RewardLine["kind"];
  option: RewardLine["option"];
  amount: number;
  status: RewardLine["status"];
  label: string;
  expires_at: string | null;
  invoice: { gross: number; paid: number; at: string } | null;
}

export interface ReferralOverview {
  eligible: boolean;
  enabled: boolean;
  code: string;
  clicks: number;
  plan: string | null;
  reward_kind: "aucune" | "bonus" | "reduction";
  settings: ReferralSettings;
  referrals: ReferralRow[];
  totals: { discount_applied_cents: number; discount_pending_cents: number; to_choose: number; tokens: number; credits: number };
  validated: number;
  history: HistoryLine[];
  invited: { status: ReferralRow["status"]; path: ReferralRow["path"]; plan: string | null; gift: RewardLine[] } | null;
  team: { seats: number; enabled: boolean } | null;
}

export const euros = (cents: number) => (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace(".", ",")) + " €";
export const PLAN_NAME: Record<string, string> = { starter: "Starter", pro: "Pro", business: "Business" };

/** « 10 jetons bonus et 150 crédits CRM bonus ». */
export function bonusText(g: { generation?: number; prospect?: number } | undefined) {
  const parts: string[] = [];
  if (g?.generation) parts.push(`${g.generation.toLocaleString("fr-FR")} jeton${g.generation > 1 ? "s" : ""} bonus`);
  if (g?.prospect) parts.push(`${g.prospect.toLocaleString("fr-FR")} crédit${g.prospect > 1 ? "s" : ""} CRM bonus`);
  return parts.join(" et ");
}

export type Tone = "neutre" | "attente" | "ok" | "ko";
export interface Shown { label: string; tone: Tone; detail: string | null }

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });

/** Statut affiché d'un parrainage, avec la phrase qui explique où il en est. */
export function shownStatus(r: ReferralRow): Shown {
  const live = r.reward.filter((w) => w.status !== "annulee" && w.status !== "expiree");
  if (r.status === "annule") return { label: "Annulée ou non éligible", tone: "ko", detail: r.cancel_reason };
  if (r.status === "inscrit") {
    return r.path === "equipe"
      ? { label: "Inscription réalisée", tone: "neutre", detail: "A rejoint ton équipe. La récompense démarre à sa première action (un prospect ajouté ou un site créé)." }
      : { label: "Inscription réalisée", tone: "neutre", detail: "Compte créé. La récompense démarre à son premier paiement confirmé, ou quand il rejoint ton équipe." };
  }
  if (r.status === "paiement_attente") return { label: "Abonnement en attente de paiement", tone: "attente", detail: "Paiement commencé mais pas encore confirmé." };
  if (r.status === "confirme") {
    const until = r.validate_after ? ` jusqu'au ${day(r.validate_after)}` : "";
    return { label: r.path === "equipe" ? "Nouveau membre actif" : "Paiement confirmé", tone: "attente", detail: `Récompense en attente de validation${until}${r.note ? ` · ${r.note}` : ""}` };
  }
  // Validé : selon ce que la récompense est devenue.
  if (live.some((w) => w.status === "a_choisir")) return { label: "Récompense en attente de validation", tone: "attente", detail: "Choisis ta récompense ci-dessous." };
  if (live.some((w) => w.status === "en_attente")) return { label: "Récompense en attente de validation", tone: "attente", detail: "Réduction en attente : elle sera déduite de ta facture, pas avant." };
  if (live.some((w) => w.status === "creditee" || w.status === "appliquee")) return { label: "Récompense créditée", tone: "ok", detail: null };
  return { label: "Annulée ou non éligible", tone: "ko", detail: r.note ?? r.reward[0]?.cancel_reason ?? "Aucune récompense pour ce parrainage." };
}

/** Une ligne de récompense en clair : « 10 jetons bonus », « 5 € de réduction sur ta facture Starter ». */
export function rewardText(w: Pick<RewardLine, "kind" | "amount" | "option">) {
  if (w.kind === "jetons") return `${w.amount.toLocaleString("fr-FR")} jeton${w.amount > 1 ? "s" : ""} bonus`;
  if (w.kind === "credits_crm") return `${w.amount.toLocaleString("fr-FR")} crédit${w.amount > 1 ? "s" : ""} CRM bonus`;
  if (!w.option) return "Réduction sur ta facture";
  return w.option === "pro" ? `${euros(w.amount)} de réduction sur le premier mois Pro` : `${euros(w.amount)} de réduction sur la facture Starter`;
}

export const REWARD_STATUS: Record<RewardLine["status"], string> = {
  a_choisir: "à choisir",
  en_attente: "en attente",
  creditee: "créditée",
  appliquee: "appliquée",
  annulee: "annulée",
  expiree: "expirée",
};

/** Liens de partage : ils ouvrent l'application de la personne, Websolt n'envoie rien à sa place. */
export function shareLinks(url: string) {
  const text = `Je prospecte et je crée des sites vitrines avec Websolt. Avec mon lien, tu reçois un cadeau de bienvenue à ton premier abonnement : ${url}`;
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
    email: `mailto:?subject=${encodeURIComponent("Découvre Websolt")}&body=${encodeURIComponent(text)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  };
}
