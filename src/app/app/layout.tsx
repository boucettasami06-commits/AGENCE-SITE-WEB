import { AppNav } from "@/components/app/AppNav";
import { StagesProvider } from "@/components/app/Stages";
import { SiteCheckRunner } from "@/components/app/SiteCheckRunner";
import { WatchRunner } from "@/components/app/Watches";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { PendingSiteBanner } from "@/components/billing/PendingSite";
import { billingView, discoveryLocked } from "@/lib/billing/server";
import { DiscoveryArea } from "@/components/app/Discovery";
import { hasFeature, type Feature } from "@/lib/billing/plans";
import { googlePhoneEnabled } from "@/lib/config";
import { getRepo, sandbox } from "@/lib/session";
import { needsSiteCheck } from "@/lib/site-check";
import { BackTrail } from "@/components/ui/BackButton";
import { BetaBanner } from "@/components/beta/BetaBanner";
import { adminWaiting } from "@/lib/beta/server";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const { session, repo } = await getRepo();
  const [all, team, settings] = await Promise.all([repo.listProspects(), repo.getTeam(), repo.getSettings().catch(() => ({}) as Awaited<ReturnType<typeof repo.getSettings>>)]);
  const me = team?.members.find((m) => m.userId === session.ownerId) ?? null;
  // En équipe, les compteurs du menu portent sur ses propres prospects.
  const mine = team ? all.filter((p) => p.assignedTo === session.ownerId) : all;
  const prospects = mine.filter((p) => p.status !== "client" && p.status !== "pas_interesse");
  const clientCount = all.filter((p) => p.status === "client").length;
  const today = new Date().toISOString().slice(0, 10);
  const [billing, discovery] = await Promise.all([billingView(repo, session).catch(() => null), discoveryLocked(session)]);
  const PAGE_FEATURE: [string, Feature][] = [["/app/objectifs", "business_plan"], ["/app/tableau", "stats"], ["/app/calendrier", "rdv"], ["/app/clients", "clients"], ["/app/documents", "quotes"], ["/app/automatisations", "automations"], ["/app/equipe", "team"], ["/app/commissions", "team"]];
  const locked = billing?.enforced ? PAGE_FEATURE.filter(([, f]) => !hasFeature(billing.plan, f)).map(([h]) => h) : [];
  // Abonnement actif et site généré encore fermé : on le rappelle (il s'ouvre à la première visite).
  const waiting = billing?.enforced && billing.subscribed ? ((await repo.listSites().catch(() => [])).find((x) => x.content.preview)?.id ?? null) : null;
  const due = prospects.filter((p) => p.followUpDate && p.followUpDate <= today && p.status !== "client").length;
  return (
    <div className="dv-night flex min-h-screen flex-col lg:flex-row">
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <AppNav
        demo={session.demo}
        email={session.email}
        backend={session.backend}
        prospectCount={prospects.length}
        clientCount={clientCount}
        dueCount={due}
        teamEnabled={session.backend === "supabase"}
        teamName={team?.name ?? null}
        memberName={me?.name ?? null}
        billing={Boolean(billing?.enforced)}
        locked={locked}
        discovery={discovery}
      />
      <StagesProvider names={settings.stages ?? null}><div className="min-w-0 flex-1">{session.beta && <BetaBanner profile={session.beta} canReturn={await adminWaiting()} />}<PendingSiteBanner serverSiteId={waiting} />{discovery ? <DiscoveryArea>{children}</DiscoveryArea> : children}</div></StagesProvider>
      <BackTrail />
      <WatchRunner />
      <SiteCheckRunner pending={mine.filter((p) => needsSiteCheck(p, googlePhoneEnabled() && !sandbox(session))).map((p) => p.id)} />
    </div>
  );
}
