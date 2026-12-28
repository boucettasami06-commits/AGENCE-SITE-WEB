import { MODULES } from "./parcours";
import { SCENES } from "./scenes";
import { EXAM_PASS, PASS, type Module, type TrainingProgress } from "./types";

export { MODULES, SCENES };
export { EXAM_PASS, EXAM_SIZE, PASS, type ExamPass, type Lesson, type Module, type Question, type Scene, type TrainingProgress } from "./types";

export const LESSONS = MODULES.flatMap((m) => m.lessons);
const LESSON_IDS = new Set(LESSONS.map((l) => l.id));
const SCORE_IDS = new Set([...MODULES.map((m) => m.id), ...SCENES.map((s) => s.id)]);

/** Avancement relu : identifiants connus et scores de 0 à 100 seulement. */
export function cleanProgress(v: unknown): TrainingProgress {
  const x = (v && typeof v === "object" ? v : {}) as Partial<TrainingProgress>;
  const done = Array.isArray(x.done) ? [...new Set(x.done.filter((id): id is string => typeof id === "string" && LESSON_IDS.has(id)))] : [];
  const scores: Record<string, number> = {};
  for (const [k, n] of Object.entries(x.scores && typeof x.scores === "object" ? x.scores : {})) if (SCORE_IDS.has(k) && Number.isFinite(n)) scores[k] = Math.min(100, Math.max(0, Math.round(Number(n))));
  const e = x.exam;
  const exam = e && typeof e === "object" && Number(e.score) >= EXAM_PASS && typeof e.at === "string" && !Number.isNaN(Date.parse(e.at)) ? { score: Math.min(100, Math.round(Number(e.score))), at: e.at, name: String(e.name ?? "").slice(0, 80) } : null;
  return { done, scores, exam };
}
/** Réunit deux avancements : rien de déjà acquis n'est perdu. */
export function mergeProgress(a: TrainingProgress, b: TrainingProgress): TrainingProgress {
  const scores = { ...a.scores };
  for (const [k, n] of Object.entries(b.scores)) scores[k] = Math.max(scores[k] ?? 0, n);
  // L'examen vient toujours du premier avancement (celui déjà enregistré) : le navigateur ne peut pas se l'attribuer.
  return { done: [...new Set([...a.done, ...b.done])], scores, exam: a.exam ?? null };
}
export const moduleDone = (m: Module, p: TrainingProgress) => m.lessons.every((l) => p.done.includes(l.id)) && (p.scores[m.id] ?? 0) >= PASS;
/** Part de la formation accomplie : leçons et quiz comptent chacun pour un. */
export const percent = (p: TrainingProgress) => Math.round((100 * (p.done.length + MODULES.filter((m) => (p.scores[m.id] ?? 0) >= PASS).length)) / (LESSONS.length + MODULES.length));

/** L'examen s'ouvre quand les leçons sont lues et les quiz réussis. */
export const examOpen = (p: TrainingProgress) => MODULES.every((m) => moduleDone(m, p));
export const totalMinutes = LESSONS.reduce((n, l) => n + l.minutes, 0);
export const totalQuestions = MODULES.reduce((n, m) => n + m.quiz.length, 0);
