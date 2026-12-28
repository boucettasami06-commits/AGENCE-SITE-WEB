import { CAS } from "./examen";
import { mix } from "./mix";
import { MODULES } from "./parcours";
import { EXAM_PASS } from "./types";

/** Examen final : 3 questions par module et 10 cas pratiques. Tirage et correction se font côté serveur. */
const PER_MODULE = 3;
export interface ExamQuestion { id: string; module: string; q: string; choices: string[] }
export interface ExamResult { score: number; passed: boolean; review: { id: string; title: string; right: number; total: number }[] }

const find = (id: string) => {
  const [m, i] = id.split(":");
  const list = m === "cas" ? CAS : MODULES.find((x) => x.id === m)?.quiz;
  return /^\d{1,2}$/.test(i ?? "") ? (list?.[Number(i)] ?? null) : null;
};

export function drawExam(): ExamQuestion[] {
  const pick = (id: string, title: string, n: number, take: number) => mix([...Array(n).keys()]).slice(0, take).map((i) => ({ id: `${id}:${i}`, module: title }));
  const refs = [...MODULES.flatMap((m) => pick(m.id, m.title, m.quiz.length, PER_MODULE)), ...pick("cas", "Cas pratiques", CAS.length, CAS.length)];
  return mix(refs).map((r) => { const q = find(r.id)!; return { ...r, q: q.q, choices: mix(q.choices) }; });
}

/** Corrige une copie : { identifiant: texte choisi }. Null si le jeu de questions n'est pas celui d'un examen complet. */
export function gradeExam(answers: Record<string, string>): ExamResult | null {
  const ids = Object.keys(answers);
  const groups = [...MODULES.map((m) => ({ id: m.id, title: m.title, total: PER_MODULE })), { id: "cas", title: "Cas pratiques", total: CAS.length }];
  if (ids.length !== groups.reduce((n, g) => n + g.total, 0) || ids.some((id) => !find(id))) return null;
  const review = groups.map((g) => {
    const mine = ids.filter((id) => id.startsWith(`${g.id}:`));
    return { ...g, given: mine.length, right: mine.filter((id) => { const q = find(id)!; return answers[id] === q.choices[q.good]; }).length };
  });
  if (review.some((r) => r.given !== r.total)) return null;
  const score = Math.round((100 * review.reduce((n, r) => n + r.right, 0)) / ids.length);
  return { score, passed: score >= EXAM_PASS, review: review.map(({ id, title, right, total }) => ({ id, title, right, total })) };
}
