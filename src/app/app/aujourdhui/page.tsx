import { Icon } from "@/components/ui/Icon";
import { WatchList } from "@/components/app/Watches";
import { isFresh } from "@/lib/types";
import { planAutomations } from "@/lib/billing/server";
import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Kpi, PageHead, Panel } from "@/components/app/CrmUi";
import { ReminderList } from "@/components/app/Reminders";
import { runAutomations, withDefaults } from "@/lib/crm-auto";
import { btn, STATUS_STYLE } from "@/components/ui/styles";
import { fmtWhen, nextState, prioRank, PRIORITY_LABEL, PRIORITY_STYLE } from "@/lib/crm";
import { allCalls, crmData, dayOffset, isOpen } from "@/lib/crm-data";
import { StageName } from "@/components/app/Stages";
import type { Prospect } from "@/lib/types";

export const metadata: Metadata = { title: "Aujourd'hui" };

function Row({ p, today, right }: { p: Prospect; today: string; right?: React.ReactNode }) {
  const n = nextState(p, today);
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-encre/5 py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <Link href={`/app/prospects/${p.id}`} className="font-semibold text-encre hover:text-cuivre-800 hover:underline">{p.name}</Link>
        <p className="truncate text-xs text-encre/55">{[p.activity, p.city, p.phone].filter(Boolean).join(" · ")}</p>
      </div>
      {n && <span className={`text-sm ${n.late ? "font-semibold text-alerte" : "text-encre/70"}`}>{n.late && "En retard · "}{n.type} · {fmtWhen(n.date, n.time, today)}</span>}
      <span className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[p.status]}`}><StageName id={p.status} /></span>
      {right}
    </li>
  );
}

export default async function TodayPage() {
  const { mine, all, me, today, repo, team, session } = await crmData();
  // Automatisations : une fois par jour, à la première ouverture de cette page.
  const settings = await planAutomations(repo, session, withDefaults(await repo.getSettings().catch(() => ({}))));
  if (settings.lastAutoRun !== today) {
    await runAutomations(repo, settings).then(() => repo.saveSettings({ ...settings, lastAutoRun: today })).catch(() => undefined);
  }
  const watches = await repo.listWatches().catch(() => []);
  const reminders = (await repo.listReminders().catch(() => [])).filter((r) => !r.done && (!team || !r.assignedTo || r.assignedTo === session.ownerId));
  const soon = reminders.filter((r) => r.dueAt.slice(0, 10) <= dayOffset(7).slice(0, 10));
  const remDue = reminders.filter((r) => r.dueAt.slice(0, 10) <= today).length;
  const open = mine.filter(isOpen);
  const withNext = open.flatMap((p) => { const n = nextState(p, today); return n ? [{ p, n }] : []; }).sort((a, b) => `${a.n.date}${a.n.time ?? ""}`.localeCompare(`${b.n.date}${b.n.time ?? ""}`));
  const due = withNext.filter((x) => x.n.late || x.n.today);
  const late = due.filter((x) => x.n.late).length;
  const week = dayOffset(7).slice(0, 10);
  const coming = withNext.filter((x) => !x.n.late && !x.n.today && x.n.date <= week);
  const fresh = open.filter((p) => isFresh(p) && !p.followUpDate).sort((a, b) => prioRank(a) - prioRank(b) || b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const calls = allCalls(mine);
  const since = dayOffset(-7);
  const day = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <PageHead title={me ? `Bonjour ${me.name}` : "Aujourd'hui"} sub={day.charAt(0).toUpperCase() + day.slice(1)}>
        <Link href="/app/appels" className={btn.copper}><Icon name="phone" /> Lancer les appels</Link>
      </PageHead>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi href="#a-traiter" label="À faire aujourd'hui" value={due.length + remDue} hint="Rappels, rendez-vous, relances" />
        <Kpi href="#a-traiter" label="En retard" value={late} tone={late ? "alerte" : undefined} hint="Étapes dépassées" />
        <Kpi href="/app/communications?type=appel&jours=7" label="Appels cette semaine" value={calls.filter((c) => c.at >= since).length} hint="Sur 7 jours" />
        <Kpi href="/app/prospects?statut=en_cours" label="Prospects en cours" value={open.length} hint="Hors signés et refusés" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          <Panel id="a-traiter" title="Aujourd'hui et en retard" hint={due.length ? `${due.length} à traiter` : undefined}>
            {due.length ? <ul>{due.map(({ p }) => <Row key={p.id} p={p} today={today} right={<Link href={`/app/appels?p=${p.id}`} className={btn.small}>Appeler</Link>} />)}</ul> : <Empty>Rien de prévu aujourd&apos;hui. Appelez un des commerces ci-contre pour remplir l&apos;agenda.</Empty>}
          </Panel>
          <Panel title="Rappels" hint="Devis à envoyer, maquettes, relances…">
            <ReminderList reminders={soon} prospects={all.map((p) => ({ id: p.id, name: p.name }))} members={team?.members ?? null} meId={session.ownerId} empty="Aucun rappel dans les 7 jours." />
          </Panel>
          <Panel title="Veilles" hint="Recherches surveillées chaque jour">
            <WatchList watches={watches} />
          </Panel>
          <Panel title="Dans les 7 jours">
            {coming.length ? <ul>{coming.map(({ p }) => <Row key={p.id} p={p} today={today} />)}</ul> : <Empty>Aucune étape planifiée cette semaine.</Empty>}
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="À appeler" hint="Jamais contactés, par priorité">
            {fresh.length ? (
              <ul>
                {fresh.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 border-b border-encre/5 py-2.5 last:border-0">
                    <div className="min-w-0 flex-1">
                      <Link href={`/app/appels?p=${p.id}`} className="font-semibold text-encre hover:underline">{p.name}</Link>
                      <p className="truncate text-xs text-encre/55">{p.activity} · {p.city}</p>
                    </div>
                    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${PRIORITY_STYLE[p.priority]}`}>{PRIORITY_LABEL[p.priority]}</span>
                  </li>
                ))}
              </ul>
            ) : <Empty>Aucun nouveau commerce à appeler. <Link href="/app/explorer" className="font-semibold text-cuivre-800 underline">En trouver</Link></Empty>}
          </Panel>
          <Panel title="Derniers appels">
            {calls.length ? (
              <ul>
                {calls.slice(0, 6).map((c, i) => (
                  <li key={i} className="border-b border-encre/5 py-2.5 text-sm last:border-0">
                    <Link href={`/app/prospects/${c.prospect.id}`} className="font-semibold text-encre hover:underline">{c.prospect.name}</Link>
                    <span className="ml-2 text-xs text-encre/55">{c.result} · {new Date(c.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                    {c.note && <p className="mt-0.5 truncate text-xs text-encre/60">{c.note}</p>}
                  </li>
                ))}
              </ul>
            ) : <Empty>Aucun appel enregistré pour l&apos;instant.</Empty>}
          </Panel>
        </div>
      </div>
    </div>
  );
}
