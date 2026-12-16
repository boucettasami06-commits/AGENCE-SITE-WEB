import { STATUSES, type ProspectStatus } from "./types";

export type StageNames = Partial<Record<ProspectStatus, string>>;

/** Nom d'étape acceptable : court, sans retour à la ligne. */
export const cleanStageName = (v: unknown) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 24);

/** Les étapes du suivi, avec les noms choisis par l'équipe (à défaut, les noms d'origine). */
export function stageList(custom?: StageNames | null) {
  return STATUSES.map((s) => ({ ...s, label: cleanStageName(custom?.[s.id]) || s.label }));
}

export function stageLabels(custom?: StageNames | null): Record<ProspectStatus, string> {
  return Object.fromEntries(stageList(custom).map((s) => [s.id, s.label])) as Record<ProspectStatus, string>;
}
