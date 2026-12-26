import { AppNav } from "@/components/app/AppNav";
import { StagesProvider } from "@/components/app/Stages";
import { SiteCheckRunner } from "@/components/app/SiteCheckRunner";
import { WatchRunner } from "@/components/app/Watches";
import { GlobalSearch } from "@/components/app/GlobalSearch";
import Link from "next/link";
import { PendingSiteBanner } from "@/components/billing/PendingSite";
import { billingView, discoveryLocked } from "@/lib/billing/server";
import { DiscoveryArea } from "@/components/app/Discovery";
import { hasFeature, type Feature } from "@/lib/billing/plans";
import { googlePhoneEnabled } from "@/lib/config";
import { getRepo, sandbox } from "@/lib/session";
import { BackTrail } from "@/components/ui/BackButton";
import { BetaBanner } from "@/components/beta/BetaBanner";
import { adminWaiting } from "@/lib/beta/server";

/** Date du jour et semaine ISO, pour le bandeau de tête (heure de Paris). */
function folio() {
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
  const d = new Date(`${day}T12:00:00Z`);
  const label = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  // Le jeudi de la semaine donne son année et son numéro.
  const thu = new Date(d);
  thu.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const week = Math.ceil(((thu.getTime() - Date.UTC(thu.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
  return { label, week };
}

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const { session, repo } = await getRepo();
  const [team, settings] = await Promise.all([repo.getTeam(), repo.getSettings().catch(() => ({}) as Awaited<ReturnType<typeof repo.getSettings>>)]);
  const me = team?.members.find((m) => m.userId === session.ownerId) ?? null;
  const today = new Date().toISOString().slice(0, 10);
  // Compteurs du menu calculés par la base (en équipe : sur ses propres prospects), sans relire tout le CRM à chaque page.
  const nav = await repo.navSummary({ member: team ? session.ownerId : null, google: googlePhoneEnabled() && !sandbox(session), today }).catch(() => ({ open: 0, clients: 0, due: 0, siteCheck: [] as string[] }));
  const [billing, discovery] = await Promise.all([billingView(repo, session).catch(() => null), discoveryLocked(session)]);
  const PAGE_FEATURE: [string, Feature][] = [["/app/objectifs", "business_plan"], ["/app/tableau", "stats"], ["/app/calendrier", "rdv"], ["/app/clients", "clients"], ["/app/documents", "quotes"], ["/app/automatisations", "automations"], ["/app/equipe", "team"], ["/app/commissions", "team"]];
  const locked = billing?.enforced ? PAGE_FEATURE.filter(([, f]) => !hasFeature(billing.plan, f)).map(([h]) => h) : [];
  // Abonnement actif et site généré encore fermé : on le rappelle (il s'ouvre à la première visite).
  const waiting = billing?.enforced && billing.subscribed ? ((await repo.listSites().catch(() => [])).find((x) => x.content.preview)?.id ?? null) : null;
  const date = folio();
  return (
    <div className="ws-d flex min-h-screen flex-col lg:flex-row">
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
      />
      <StagesProvider names={settings.stages ?? null}><div className="min-w-0 flex-1">
        {/* Bandeau de tête : recherche, date, compte. */}
        <header className="sticky top-0 z-20 hidden h-[var(--bar)] items-center gap-8 border-b border-encre bg-ivoire px-[var(--marge)] lg:flex" data-bandeau>
          <div className={`w-full max-w-md ${discovery ? "pointer-events-none opacity-30" : ""}`} aria-hidden={discovery || undefined} inert={discovery || undefined}><GlobalSearch /></div>
          <p className="ml-auto text-sm whitespace-nowrap text-encre/70 first-letter:uppercase"><span className="inline-block first-letter:uppercase">{date.label}</span></p>
          <p className="text-sm whitespace-nowrap text-encre/70">Semaine {date.week}</p>
          <Link href="/app/entreprise" className="text-sm font-semibold whitespace-nowrap text-encre underline-offset-4 hover:text-cuivre hover:underline">{me?.name ?? "Mon compte"}</Link>
        </header>
        {session.beta && <BetaBanner profile={session.beta} canReturn={await adminWaiting()} />}<PendingSiteBanner serverSiteId={waiting} />{discovery ? <DiscoveryArea>{children}</DiscoveryArea> : children}</div></StagesProvider>
      <BackTrail />
      <WatchRunner />
      <SiteCheckRunner pending={nav.siteCheck} />
    </div>
  );
}
