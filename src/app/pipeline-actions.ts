"use server";

import { columnQuery, toCard, type PipelineCard } from "@/lib/pipeline";
import { pipelineSpace } from "@/lib/pipeline-server";
import { STATUSES, type ProspectStatus } from "@/lib/types";

/** La tranche suivante d'une colonne du pipeline (« Afficher la suite »). */
export async function pipelineMore(status: ProspectStatus, page: number, opts: { q?: string; membre?: string | null } = {}): Promise<{ cards: PipelineCard[]; total: number }> {
  if (!STATUSES.some((s) => s.id === status)) return { cards: [], total: 0 };
  const { repo, member } = await pipelineSpace(opts.membre ?? null);
  const res = await repo.pageProspects(columnQuery(status, { q: String(opts.q ?? ""), member, page: Math.min(500, Math.max(1, Number(page) || 1)) }));
  return { cards: res.rows.map(toCard), total: res.total };
}
