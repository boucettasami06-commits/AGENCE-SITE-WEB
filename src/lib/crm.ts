import type { CallEntry, Priority, Prospect, ProspectStatus } from "./types";

export const PRIORITIES: { id: Priority; label: string }[] = [
  { id: "haute", label: "Haute" },
  { id: "moyenne", label: "Moyenne" },
  { id: "basse", label: "Basse" },
];
export const PRIORITY_LABEL: Record<Priority, string> = { haute: "Haute", moyenne: "Moyenne", basse: "Basse" };
export const PRIORITY_STYLE: Record<Priority, string> = {
  haute: "border border-encre bg-encre text-ivoire",
  moyenne: "border border-encre/40 text-encre",
  basse: "border border-encre/15 text-encre/60",
};
export const prioRank = (p: Prospect) => (p.priority === "haute" ? 0 : p.priority === "moyenne" ? 1 : 2);

export const NEXT_TYPES = ["Rappel", "RDV téléphone", "RDV sur place", "Visio", "Relance devis"] as const;

/** Un rendez-vous fixé ne fait jamais reculer un dossier déjà plus avancé (devis envoyé, signé, refusé). */
const toRdv = (s: ProspectStatus): ProspectStatus => (["nouveau", "a_contacter", "r1", "r2", "a_relancer"].includes(s) ? "rdv" : s);
/** Sans réponse ou à rappeler : un prospect pas encore engagé passe en « À relancer ». */
const toRelaunch = (s: ProspectStatus): ProspectStatus => (["nouveau", "a_contacter", "r1"].includes(s) ? "a_relancer" : s);

export interface CallResult {
  v: string;
  /** Statut proposé après l'appel (null : inchangé). */
  status: ((s: ProspectStatus) => ProspectStatus) | null;
  next: (typeof NEXT_TYPES)[number] | null;
  days: number;
  tone: "muted" | "warn" | "ok" | "bad";
}

export const CALL_RESULTS: CallResult[] = [
  { v: "Pas de réponse", status: toRelaunch, next: "Rappel", days: 1, tone: "muted" },
  { v: "Messagerie", status: toRelaunch, next: "Rappel", days: 2, tone: "muted" },
  { v: "À rappeler", status: toRelaunch, next: "Rappel", days: 2, tone: "warn" },
  { v: "Intéressé", status: (s) => (["nouveau", "a_contacter", "r1", "a_relancer"].includes(s) ? "r2" : s), next: "Rappel", days: 3, tone: "ok" },
  { v: "RDV fixé", status: toRdv, next: "RDV sur place", days: 2, tone: "ok" },
  { v: "Devis envoyé", status: (s) => (s === "client" || s === "pas_interesse" ? s : "r3"), next: "Relance devis", days: 4, tone: "ok" },
  { v: "Pas intéressé", status: () => "pas_interesse", next: null, days: 0, tone: "bad" },
  { v: "Mauvais numéro", status: null, next: null, days: 0, tone: "bad" },
];
export const NOTE_RESULT = "Remarque";

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Date ouvrée dans `days` jours (un samedi ou un dimanche glisse au lundi). */
export function workDay(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  if (d.getDay() === 6) d.setDate(d.getDate() + 2);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return isoDay(d);
}

export interface NextState {
  type: string;
  date: string;
  time: string | null;
  late: boolean;
  today: boolean;
}

/** Prochaine étape d'un prospect encore ouvert (null si rien de prévu ou dossier clos). */
export function nextState(p: Prospect, today = isoDay(new Date())): NextState | null {
  if (!p.followUpDate || p.status === "client" || p.status === "pas_interesse") return null;
  return { type: p.nextType ?? "Relance", date: p.followUpDate, time: p.nextTime, late: p.followUpDate < today, today: p.followUpDate === today };
}

const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short" });
export function fmtWhen(date: string, time: string | null, today = isoDay(new Date())) {
  const d = new Date(`${date}T12:00:00`);
  const r = Math.round((d.getTime() - new Date(`${today}T12:00:00`).getTime()) / 864e5);
  const day = r === 0 ? "aujourd'hui" : r === 1 ? "demain" : r === -1 ? "hier" : dayFmt.format(d);
  return time ? `${day} à ${time.replace(":", " h ")}` : day;
}

export const cleanCalls = (v: unknown): CallEntry[] =>
  Array.isArray(v)
    ? v
        .filter((c): c is CallEntry => Boolean(c) && typeof c.at === "string" && typeof c.result === "string")
        .map((c) => ({ at: c.at, by: String(c.by ?? ""), result: c.result, note: String(c.note ?? "") }))
    : [];
