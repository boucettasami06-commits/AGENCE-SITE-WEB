import type { Repo } from "./store/types";
import { ACTIVE_STATUSES } from "./types";
import type { AutomationRule, CrmSettings } from "./types";
import { todayIn } from "./calendar";

export const REMINDER_TYPES = ["Envoyer le devis", "Envoyer la présentation", "Envoyer la maquette", "Demander photos, logo et textes", "Relancer le client", "Mise en ligne du site", "Autre"];

export const RULES: Record<AutomationRule, { label: string; detail: string; days: number; hasDays: boolean }> = {
  devis_relance: { label: "Relancer un devis envoyé sans réponse", detail: "Devis « Envoyé » depuis N jours : rappel « Relancer le client ».", days: 4, hasDays: true },
  facture_retard: { label: "Relancer une facture en retard", detail: "Facture envoyée et non payée, N jours après l'échéance : rappel pour le responsable du client.", days: 1, hasDays: true },
  affaire_sans_suite: { label: "Affaire chaude sans prochaine étape", detail: "Prospect contacté, intéressé, en rendez-vous, devis envoyé ou à relancer, sans prochaine étape ni contact depuis N jours : rappel « Relancer le client ».", days: 10, hasDays: true },
  signe_demarrage: { label: "Démarrer un projet payé", detail: "Prospect passé en « Client signé » : rappel « Demander photos, logo et textes ».", days: 0, hasDays: false },
};
export const RULE_KEYS = Object.keys(RULES) as AutomationRule[];

export function withDefaults(s: Partial<CrmSettings>): CrmSettings {
  const automations = Object.fromEntries(
    RULE_KEYS.map((k) => {
      const v = s.automations?.[k];
      return [k, { on: v?.on ?? true, days: Number.isFinite(v?.days) ? Math.max(0, Math.min(90, Math.round(v!.days))) : RULES[k].days }];
    }),
  ) as CrmSettings["automations"];
  return { commissions: s.commissions ?? {}, automations, lastAutoRun: s.lastAutoRun ?? null, ...(s.stages && { stages: s.stages }) };
}

const pad = (n: number) => String(n).padStart(2, "0");
const tomorrow9 = () => {
  const d = new Date(Date.now() + 864e5);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T09:00`;
};
const ago = (days: number) => new Date(Date.now() - days * 864e5).toISOString();

/**
 * Exécute les automatisations : elles ne font que créer des rappels (rien n'est jamais envoyé à un client).
 * Chaque rappel porte une marque, pour ne jamais être créé deux fois.
 */
export async function runAutomations(repo: Repo, settings: CrmSettings) {
  const [prospects, docs] = await Promise.all([repo.listProspects(), repo.listDocuments()]);
  const byId = new Map(prospects.map((p) => [p.id, p]));
  const due = tomorrow9();
  const today = todayIn();
  const out: Record<AutomationRule, number> = { devis_relance: 0, facture_retard: 0, affaire_sans_suite: 0, signe_demarrage: 0 };
  const add = async (rule: AutomationRule, key: string, prospectId: string | null, type: string, title: string) => {
    const p = prospectId ? byId.get(prospectId) : undefined;
    const r = await repo.createReminder({ prospectId: p ? p.id : null, assignedTo: p?.assignedTo ?? null, type, title: title.slice(0, 200), dueAt: due, notes: "Créé par une automatisation.", autoKey: `${rule}:${key}` });
    if (r) out[rule]++;
  };
  const A = settings.automations;
  if (A.devis_relance.on) {
    for (const d of docs) if (d.kind === "devis" && d.status === "envoye" && d.updatedAt < ago(A.devis_relance.days)) await add("devis_relance", `${d.id}:${d.updatedAt.slice(0, 10)}`, d.prospectId, "Relancer le client", `Relancer ${d.data.client.name || "le client"} pour le devis ${d.number}`);
  }
  if (A.facture_retard.on) {
    const limit = ago(A.facture_retard.days).slice(0, 10);
    for (const d of docs) if (d.kind === "facture" && d.status === "envoye" && d.data.dueAt && d.data.dueAt < limit) await add("facture_retard", d.id, d.prospectId, "Relancer le client", `Facture ${d.number} en retard (échéance le ${d.data.dueAt.split("-").reverse().join("/")})`);
  }
  if (A.affaire_sans_suite.on) {
    const limit = ago(A.affaire_sans_suite.days);
    for (const p of prospects) {
      if (!ACTIVE_STATUSES.includes(p.status) || (p.followUpDate && p.followUpDate >= today)) continue;
      const last = p.calls[0]?.at ?? p.updatedAt;
      if (last < limit) await add("affaire_sans_suite", `${p.id}:${last.slice(0, 10)}`, p.id, "Relancer le client", `Relancer ${p.name} (sans prochaine étape)`);
    }
  }
  if (A.signe_demarrage.on) {
    for (const p of prospects) if (p.status === "client" && p.updatedAt > ago(30)) await add("signe_demarrage", p.id, p.id, "Demander photos, logo et textes", `Démarrer le site de ${p.name} : demander photos, logo et textes`);
  }
  return out;
}

/** « aujourd'hui à 9 h 00 », « jeu. 18 déc. à 14 h 00 ». */
export const fmtDue = (s: string) => {
  const d = new Date(s);
  const today = new Date();
  const same = d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
  return `${same ? "aujourd'hui" : d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} à ${s.slice(11, 16).replace(":", " h ")}`;
};
