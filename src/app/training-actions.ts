"use server";

import { cleanProgress, mergeProgress, type TrainingProgress } from "@/lib/formation";
import { getRepo } from "@/lib/session";

/** Enregistre l'avancement de la personne connectée, sans jamais effacer ce qui était acquis (deux onglets ouverts, par exemple). */
export async function saveTrainingProgress(progress: unknown): Promise<TrainingProgress> {
  const { repo } = await getRepo();
  const next = mergeProgress(cleanProgress(await repo.getTraining()), cleanProgress(progress));
  await repo.saveTraining(next);
  return next;
}
