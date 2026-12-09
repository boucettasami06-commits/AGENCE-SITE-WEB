import { AppNav } from "@/components/app/AppNav";
import { getRepo } from "@/lib/session";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const { session, repo } = await getRepo();
  const prospects = await repo.listProspects();
  const today = new Date().toISOString().slice(0, 10);
  const due = prospects.filter((p) => p.followUpDate && p.followUpDate <= today && p.status !== "client").length;
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AppNav
        demo={session.demo}
        email={session.email}
        backend={session.backend}
        prospectCount={prospects.length}
        dueCount={due}
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
