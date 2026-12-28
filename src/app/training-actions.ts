"use server";

import { cleanProgress, examOpen, mergeProgress, type TrainingProgress } from "@/lib/formation";
import { drawExam, gradeExam, type ExamQuestion, type ExamResult } from "@/lib/formation/exam";
import { userError } from "@/lib/errors";
import { allow } from "@/lib/rate-limit";
import { getRepo } from "@/lib/session";

/** Enregistre l'avancement de la personne connectée, sans jamais effacer ce qui était acquis (deux onglets ouverts, par exemple). */
export async function saveTrainingProgress(progress: unknown): Promise<TrainingProgress> {
  const { repo } = await getRepo();
  const next = mergeProgress(cleanProgress(await repo.getTraining()), cleanProgress(progress));
  await repo.saveTraining(next);
  return next;
}

async function ready() {
  const { repo, session } = await getRepo();
  const progress = cleanProgress(await repo.getTraining());
  if (!examOpen(progress)) throw userError("L'examen s'ouvre quand toutes les leçons sont lues et tous les quiz réussis.");
  return { repo, session, progress };
}

/** Tire un sujet d'examen, sans les bonnes réponses. */
export async function startExam(): Promise<ExamQuestion[]> {
  await ready();
  return drawExam();
}

/** Corrige la copie côté serveur. L'attestation n'est enregistrée qu'ici ; un nouvel essai ne fait jamais baisser la note. */
export async function submitExam(answers: unknown, name: unknown): Promise<ExamResult> {
  const { repo, session, progress } = await ready();
  if (!(await allow("examen", session.ownerId))) throw userError("Dix essais par jour au maximum. Reprenez demain.");
  const entries = Object.entries(answers && typeof answers === "object" ? answers : {}).slice(0, 60).filter((e): e is [string, string] => typeof e[1] === "string");
  const result = gradeExam(Object.fromEntries(entries));
  if (!result) throw userError("La copie est incomplète : répondez à toutes les questions.");
  const who = String(name ?? "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, 80);
  if (result.passed && result.score >= (progress.exam?.score ?? 0)) await repo.saveTraining({ ...progress, exam: { score: result.score, at: new Date().toISOString(), name: who } });
  return result;
}
