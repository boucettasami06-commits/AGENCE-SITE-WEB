import type { Metadata } from "next";
import { headers } from "next/headers";
import { TeamPanel } from "@/components/app/TeamPanel";
import { getRepo } from "@/lib/session";
import { STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Équipe" };

export default async function TeamPage({ searchParams }: PageProps<"/app/equipe">) {
  const { session, repo } = await getRepo();
  const [team, prospects, sp] = await Promise.all([repo.getTeam(), repo.listProspects(), searchParams]);
  const h = await headers();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;

  const count = (userId: string | null) => {
    const mine = prospects.filter((p) => p.assignedTo === userId);
    return { total: mine.length, byStatus: Object.fromEntries(STATUSES.map((s) => [s.id, mine.filter((p) => p.status === s.id).length])) };
  };
  return (
    <TeamPanel
      available={session.backend === "supabase"}
      welcome={sp.bienvenue === "1"}
      meId={session.ownerId}
      team={
        team && {
          name: team.name,
          inviteUrl: `${origin}/rejoindre/${team.inviteToken}`,
          members: team.members.map((m) => ({ ...m, ...count(m.userId) })),
          unassigned: count(null).total,
        }
      }
    />
  );
}
