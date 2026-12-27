import "server-only";
import { getRepo } from "./session";

/** Espace d'équipe demandé, vérifié côté serveur : le sien par défaut, un membre, toute l'équipe ou les non attribués. */
export async function pipelineSpace(asked: string | null) {
  const { session, repo } = await getRepo();
  const team = await repo.getTeam();
  const membre = team && asked && (asked === "tous" || asked === "aucun" || team.members.some((m) => m.userId === asked)) ? asked : null;
  const space = team ? (membre ?? session.ownerId) : "tous";
  return { session, repo, team, membre, space, member: space === "tous" ? null : space };
}
