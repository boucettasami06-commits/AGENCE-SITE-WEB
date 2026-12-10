import { AppNav } from "@/components/app/AppNav";
import { getRepo } from "@/lib/session";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const { session, repo } = await getRepo();
  const [all, team] = await Promise.all([repo.listProspects(), repo.getTeam()]);
  const me = team?.members.find((m) => m.userId === session.ownerId) ?? null;
  // En équipe, les compteurs du menu portent sur ses propres prospects.
  const prospects = team ? all.filter((p) => p.assignedTo === session.ownerId) : all;
  const today = new Date().toISOString().slice(0, 10);
  const due = prospects.filter((p) => p.followUpDate && p.followUpDate <= today && p.status !== "client").length;
  return (
    <div className="dv-night flex min-h-screen flex-col lg:flex-row">
      <AppNav
        demo={session.demo}
        email={session.email}
        backend={session.backend}
        prospectCount={prospects.length}
        dueCount={due}
        teamEnabled={session.backend === "supabase"}
        teamName={team?.name ?? null}
        memberName={me?.name ?? null}
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
