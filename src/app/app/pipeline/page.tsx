import type { Metadata } from "next";
import { Pipeline } from "@/components/app/Pipeline";
import { pipelineSpace } from "@/lib/pipeline-server";
import { columnQuery, toCard, type PipelineColumn } from "@/lib/pipeline";
import { todayIn } from "@/lib/calendar";
import { STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Pipeline" };

/**
 * Pipeline : une colonne par étape du suivi. Chaque colonne est comptée et chargée par la base
 * (les premières fiches seulement), jamais tout le CRM dans le navigateur.
 */
export default async function PipelinePage({ searchParams }: PageProps<"/app/pipeline">) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : null);
  const q = (one(sp.q) ?? "").trim().slice(0, 80);
  const { session, repo, team, membre, space, member } = await pipelineSpace(one(sp.membre));
  const pages = await Promise.all(STATUSES.map((s) => repo.pageProspects(columnQuery(s.id, { q, member, page: 1 }))));
  const columns: PipelineColumn[] = STATUSES.map((s, i) => ({ id: s.id, total: pages[i].total, cards: pages[i].rows.map(toCard) }));
  return (
    <Pipeline
      columns={columns}
      q={q}
      membre={membre}
      space={space}
      meId={session.ownerId}
      members={team?.members.map((m) => ({ userId: m.userId, name: m.name })) ?? null}
      today={todayIn()}
    />
  );
}
