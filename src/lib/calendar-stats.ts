/**
 * Activité réelle sur une période, à partir de ce qui est enregistré : appels des fiches, démos créées,
 * devis envoyés, factures payées, événements et rappels du calendrier. Aucun chiffre n'est estimé.
 */
import { typeOf, type CalendarEvent } from "./calendar";

export type Metric = "calls" | "contacted" | "followUps" | "demos" | "quotes" | "sales";
export type Period = "day" | "week" | "month";
export type ActivityTargets = Record<Period, Record<Metric, number>>;

export const METRICS: { id: Metric; label: string; hint: string; href: string }[] = [
  { id: "calls", label: "Appels", hint: "Appels enregistrés sur les fiches", href: "/app/communications?type=appel" },
  { id: "contacted", label: "Prospects contactés", hint: "Contactés pour la première fois", href: "/app/prospects?statut=actifs" },
  { id: "followUps", label: "Relances", hint: "Nouvel appel à un prospect déjà contacté, ou tâche de relance terminée", href: "/app/calendrier?vue=commercial" },
  { id: "demos", label: "Démonstrations", hint: "Démos de site créées pour un prospect", href: "/app/sites" },
  { id: "quotes", label: "Devis", hint: "Devis envoyés", href: "/app/documents?type=devis&etat=envoyes" },
  { id: "sales", label: "Ventes", hint: "Factures payées", href: "/app/documents?type=facture&etat=paye" },
];
export const PERIODS: { id: Period; label: string }[] = [
  { id: "day", label: "Aujourd'hui" },
  { id: "week", label: "Cette semaine" },
  { id: "month", label: "Ce mois-ci" },
];

const zero = (): Record<Metric, number> => ({ calls: 0, contacted: 0, followUps: 0, demos: 0, quotes: 0, sales: 0 });
export const emptyTargets = (): ActivityTargets => ({ day: zero(), week: zero(), month: zero() });

/** Objectifs saisis : entiers entre 0 et 9 999, toute autre valeur vaut 0. */
export function cleanTargets(input: unknown): ActivityTargets {
  const out = emptyTargets();
  const src = (input ?? {}) as Partial<Record<Period, Partial<Record<Metric, unknown>>>>;
  for (const p of PERIODS) for (const m of METRICS) {
    const n = Math.round(Number(src[p.id]?.[m.id]));
    out[p.id][m.id] = Number.isFinite(n) ? Math.min(9999, Math.max(0, n)) : 0;
  }
  return out;
}
export const hasTargets = (t: ActivityTargets | null) => Boolean(t && PERIODS.some((p) => METRICS.some((m) => t[p.id][m.id] > 0)));

export interface ActivitySource {
  /** Appels (hors remarques), avec l'identifiant de la fiche. */
  calls: { at: string; prospectId: string }[];
  sites: { prospectId: string | null; createdAt: string }[];
  quotesSent: string[];
  invoicesPaid: string[];
  events: CalendarEvent[];
  reminders: { type: string; done: boolean; doneAt: string | null }[];
}

const inRange = (iso: string | null | undefined, from: string, to: string) => Boolean(iso) && (iso as string).slice(0, 10) >= from && (iso as string).slice(0, 10) <= to;

/** Jours où un événement a été terminé (une série : chaque occurrence cochée). */
export const doneDaysOf = (e: CalendarEvent): string[] => (e.repeat === "aucune" ? (e.status === "termine" ? [(e.doneAt ?? e.day).slice(0, 10)] : []) : e.doneDays);

export function activityCounts(src: ActivitySource, from: string, to: string): Record<Metric, number> {
  const first = new Map<string, string>();
  for (const c of src.calls) if (!first.has(c.prospectId) || c.at < (first.get(c.prospectId) as string)) first.set(c.prospectId, c.at);
  const calls = src.calls.filter((c) => inRange(c.at, from, to));
  const relanceTasks =
    src.events.filter((e) => typeOf(e.type).cat === "relance").reduce((n, e) => n + doneDaysOf(e).filter((d) => d >= from && d <= to).length, 0) +
    src.reminders.filter((r) => r.done && /relanc/i.test(r.type) && inRange(r.doneAt, from, to)).length;
  return {
    calls: calls.length,
    contacted: [...first.values()].filter((at) => inRange(at, from, to)).length,
    followUps: calls.filter((c) => c.at !== first.get(c.prospectId)).length + relanceTasks,
    demos: src.sites.filter((s) => s.prospectId && inRange(s.createdAt, from, to)).length,
    quotes: src.quotesSent.filter((d) => inRange(d, from, to)).length,
    sales: src.invoicesPaid.filter((d) => inRange(d, from, to)).length,
  };
}

export interface PlanningStats {
  planned: number;
  held: number;
  tasksDone: number;
  cancelled: number;
  missed: number;
  moved: number;
  late: number;
  /** Part des rendez-vous échus qui ont eu lieu, en % ; null sans rendez-vous échu. */
  rate: number | null;
}

/** Suivi du calendrier sur une période : ce qui était prévu, ce qui a été fait, ce qui a glissé. */
export function planningStats(events: CalendarEvent[], from: string, to: string, today: string): PlanningStats {
  const rdv = events.filter((e) => e.kind === "rdv" && e.repeat === "aucune" && e.day >= from && e.day <= to);
  const held = events.filter((e) => e.kind === "rdv").reduce((n, e) => n + doneDaysOf(e).filter((d) => d >= from && d <= to).length, 0);
  const due = rdv.filter((e) => e.day <= today && e.status !== "annule");
  const dueHeld = due.filter((e) => e.status === "termine").length;
  return {
    planned: rdv.filter((e) => e.status !== "annule").length,
    held,
    tasksDone: events.filter((e) => e.kind === "tache").reduce((n, e) => n + doneDaysOf(e).filter((d) => d >= from && d <= to).length, 0),
    cancelled: rdv.filter((e) => e.status === "annule").length,
    missed: rdv.filter((e) => e.status === "manque").length,
    moved: events.filter((e) => e.kind !== "indispo" && e.moved > 0 && e.day >= from && e.day <= to).length,
    late: events.filter((e) => e.kind !== "indispo" && e.repeat === "aucune" && e.day >= from && e.day <= to && e.day < today && !["termine", "annule", "manque"].includes(e.status)).length,
    rate: due.length ? Math.round((dueHeld / due.length) * 100) : null,
  };
}
