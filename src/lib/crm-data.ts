import { stageLabels, stageList } from "./stages";
import "server-only";
import { getRepo } from "./session";
import type { Prospect } from "./types";
import { todayIn } from "./calendar";

export const isOpen = (p: Prospect) => p.status !== "client" && p.status !== "pas_interesse";

/** Données communes aux pages de suivi commercial. En équipe, « mes » prospects sont ceux qui me sont attribués. */
export async function crmData() {
  const { session, repo } = await getRepo();
  const [all, team, settings] = await Promise.all([repo.listProspects(), repo.getTeam(), repo.getSettings().catch(() => ({}) as Awaited<ReturnType<typeof repo.getSettings>>)]);
  const me = team?.members.find((m) => m.userId === session.ownerId) ?? null;
  const mine = team ? all.filter((p) => p.assignedTo === session.ownerId) : all;
  const nameOf = (id: string | null) => team?.members.find((m) => m.userId === id)?.name ?? null;
  return { session, repo, all, mine, team, me, stages: stageList(settings.stages), stageLabel: stageLabels(settings.stages), caller: me?.name ?? "votre conseiller", nameOf, today: todayIn() };
}

/** Tous les appels (hors remarques) d'une liste de prospects, du plus récent au plus ancien. */
export function allCalls(prospects: Prospect[]) {
  return prospects
    .flatMap((p) => p.calls.filter((c) => c.result !== "Remarque").map((c) => ({ ...c, prospect: p })))
    .sort((a, b) => b.at.localeCompare(a.at));
}

/** Date et heure décalées de n jours par rapport à maintenant (négatif : dans le passé), au format ISO. */
export const dayOffset = (n: number) => new Date(Date.now() + n * 864e5).toISOString();
