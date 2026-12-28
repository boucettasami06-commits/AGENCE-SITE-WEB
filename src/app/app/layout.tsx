import { AppNav } from "@/components/app/AppNav";
import { SectionTabs } from "@/components/app/SectionTabs";
import { StagesProvider } from "@/components/app/Stages";
import { SiteCheckRunner } from "@/components/app/SiteCheckRunner";
import { WatchRunner } from "@/components/app/Watches";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { PendingSiteBanner } from "@/components/billing/PendingSite";
import { billingView, discoveryLocked, offersFor, publicPacks, publicPlans } from "@/lib/billing/server";
import { activePromo } from "@/lib/billing/promo";
import { CreditsShell, type CreditsInfo } from "@/components/billing/CreditsBar";
import { DiscoveryArea } from "@/components/app/Discovery";
import { hasFeature, type Feature } from "@/lib/billing/plans";
import { getRepo } from "@/lib/session";
import { BackTrail } from "@/components/ui/BackButton";
import { AccountBar } from "@/components/beta/AccountBar";
import { billingAdmin } from "@/lib/billing/admin";
import { scriptsAccess } from "@/lib/studio/db";
import { adminWaiting } from "@/lib/beta/server";
import { NoticeBell } from "@/components/referral/ReferralUi";
import { EventDialogHost } from "@/components/calendar/EventDialogs";
import { notifications } from "@/lib/referral/server";
import { todayIn } from "@/lib/calendar";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const { session, repo } = await getRepo();
  const [team, settings] = await Promise.all([repo.getTeam(), repo.getSettings().catch(() => ({}) as Awaited<ReturnType<typeof repo.getSettings>>)]);
  const me = team?.members.find((m) => m.userId === session.ownerId) ?? null;
  const today = todayIn();
  // Compteurs du menu calculés par la base (en équipe : sur ses propres prospects), sans relire tout le CRM à chaque page.
  const nav = await repo.navSummary({ member: team ? session.ownerId : null, google: false, today }).catch(() => ({ open: 0, clients: 0, due: 0, siteCheck: [] as string[] }));
  const [scripts, admin, billing, discovery, notices] = await Promise.all([scriptsAccess().catch(() => "bientot" as const), billingAdmin().then(Boolean, () => false), billingView(repo, session).catch(() => null), discoveryLocked(session), notifications().catch(() => ({ unread: 0, items: [] }))]);
  const { plans, ready } = offersFor(await publicPlans(), session);
  const credits: CreditsInfo = {
    counted: Boolean(billing?.enforced),
    tokens: billing?.balance.generation.total ?? 0,
    credits: billing?.balance.prospect.total ?? 0,
    renewal: billing?.renewal ?? null,
    planId: billing?.subscribed ? billing.plan.id : null,
    planName: billing?.subscribed ? billing.plan.name : null,
    member: Boolean(billing?.member),
    demo: session.demo,
    plans,
    packs: await publicPacks(),
    ready,
    beta: Boolean(session.beta),
    // Le prix de lancement ne concerne qu'un nouvel abonnement.
    promo: billing?.subscribed ? null : activePromo(),
  };
  const PAGE_FEATURE: [string, Feature][] = [["/app/objectifs", "business_plan"], ["/app/tableau", "stats"], ["/app/calendrier", "rdv"], ["/app/clients", "clients"], ["/app/documents", "quotes"], ["/app/automatisations", "automations"], ["/app/equipe", "team"], ["/app/commissions", "team"]];
  const locked = billing?.enforced ? PAGE_FEATURE.filter(([, f]) => !hasFeature(billing.plan, f)).map(([h]) => h) : [];
  if (scripts === "offre") locked.push("/app/scripts");
  // Abonnement actif et site généré encore fermé : on le rappelle (il s'ouvre à la première visite).
  const waiting = billing?.enforced && billing.subscribed ? ((await repo.listSites().catch(() => [])).find((x) => x.content.preview)?.id ?? null) : null;
  return (
    <div className="dv-night flex min-h-screen flex-col lg:flex-row">
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <AppNav
        demo={session.demo}
        email={session.email}
        backend={session.backend}
        prospectCount={nav.open}
        clientCount={nav.clients}
        dueCount={nav.due}
        teamEnabled={session.backend === "supabase"}
        teamName={team?.name ?? null}
        memberName={me?.name ?? null}
        billing={Boolean(billing?.enforced)}
        locked={locked}
        discovery={discovery}
        planName={credits.planName}
        admin={admin}
        scriptsSoon={scripts === "bientot"}
      />
      <StagesProvider names={settings.stages ?? null}><div className="min-w-0 flex-1" style={{ "--dv-top": session.beta || admin ? "5.95rem" : "2.75rem" } as React.CSSProperties}><CreditsShell info={credits} bell={session.backend === "supabase" && !session.demo ? <NoticeBell unread={notices.unread} items={notices.items} /> : null}>{(session.beta || admin) && <AccountBar profile={session.beta ?? null} canReturn={session.beta ? await adminWaiting() : false} />}<PendingSiteBanner serverSiteId={waiting} />{!discovery && <SectionTabs admin={admin} teamEnabled={session.backend === "supabase"} billing={Boolean(billing?.enforced)} locked={locked} />}{discovery ? <DiscoveryArea>{children}</DiscoveryArea> : children}{!discovery && <EventDialogHost members={team?.members.map((m) => ({ id: m.userId, name: m.name })) ?? []} meId={team ? session.ownerId : null} calendar={!locked.includes("/app/calendrier")} />}</CreditsShell></div></StagesProvider>
      <BackTrail />
      <WatchRunner />
      <SiteCheckRunner pending={nav.siteCheck} />
    </div>
  );
}
