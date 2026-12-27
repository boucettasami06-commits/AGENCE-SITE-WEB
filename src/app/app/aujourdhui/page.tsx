import { WatchList } from "@/components/app/Watches";
import { isFresh } from "@/lib/types";
import { planAutomations } from "@/lib/billing/server";
import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Kpi, PageHead, Panel } from "@/components/app/CrmUi";
import { DayAgenda, type Suggestion } from "@/components/calendar/DayAgenda";
import { addDays, isClosed } from "@/lib/calendar";
import { calendarData } from "@/lib/calendar-data";
import { hasFeature } from "@/lib/billing/plans";
import { billingView } from "@/lib/billing/server";
import { runAutomations, withDefaults } from "@/lib/crm-auto";
import { btn } from "@/components/ui/styles";
import { nextState, prioRank, PRIORITY_LABEL, PRIORITY_STYLE } from "@/lib/crm";
import { allCalls, crmData, dayOffset, isOpen } from "@/lib/crm-data";

export const metadata: Metadata = { title: "Aujourd'hui" };

export default async function TodayPage() {
  const { mine, me, today, repo, team, session } = await crmData();
  // Automatisations : une fois par jour, à la première ouverture de cette page.
  const settings = await planAutomations(repo, session, withDefaults(await repo.getSettings().catch(() => ({}))));
  if (settings.lastAutoRun !== today) {
    await runAutomations(repo, settings).then(() => repo.saveSettings({ ...settings, lastAutoRun: today })).catch(() => undefined);
  }
  const watches = await repo.listWatches().catch(() => []);
  // Ma journée : événements, prochaines étapes des fiches et rappels, pour moi (en équipe : les miens et les non attribués).
  const [cal, billing, docs] = await Promise.all([calendarData(addDays(today, -365), addDays(today, 7)), billingView(repo, session).catch(() => null), repo.listDocuments().catch(() => [])]);
  const agenda = cal.items.filter((i) => (!team || !i.assignedTo || i.assignedTo === session.ownerId) && (i.day >= addDays(today, -1) || !isClosed(i)));
  const canPlan = !billing?.enforced || hasFeature(billing.plan, "rdv");
  const open = mine.filter(isOpen);
  const todayOpen = agenda.filter((i) => i.day === today && !isClosed(i) && i.kind !== "indispo").length;
  const late = agenda.filter((i) => i.day < today && !isClosed(i) && i.kind !== "indispo").length;
  const doneToday = cal.events.filter((e) => e.doneAt?.slice(0, 10) === today || e.doneDays.includes(today)).length + cal.reminders.filter((r) => r.done && r.doneAt?.slice(0, 10) === today).length;
  const fresh = open.filter((p) => isFresh(p) && !p.followUpDate).sort((a, b) => prioRank(a) - prioRank(b) || b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  // Suggestions quand la journée est vide : uniquement à partir de données réelles.
  const never = open.filter((p) => isFresh(p) && !p.followUpDate).length;
  const noNext = open.filter((p) => !isFresh(p) && !nextState(p, today)).length;
  const staleQuotes = docs.filter((d) => d.kind === "devis" && d.status === "envoye" && (d.data.sentAt ?? d.createdAt).slice(0, 10) <= addDays(today, -7)).length;
  const suggestions: Suggestion[] = [
    ...(never ? [{ text: `${never} commerce${never > 1 ? "s" : ""} jamais contacté${never > 1 ? "s" : ""} dans votre suivi.`, href: "/app/appels", cta: "Lancer les appels" }] : []),
    ...(noNext ? [{ text: `${noNext} prospect${noNext > 1 ? "s" : ""} en cours sans prochaine étape planifiée.`, href: "/app/prospects?statut=actifs", cta: "Les voir" }] : []),
    ...(staleQuotes ? [{ text: `${staleQuotes} devis envoyé${staleQuotes > 1 ? "s" : ""} sans réponse depuis plus de 7 jours.`, href: "/app/documents?type=devis&etat=envoyes", cta: "Relancer" }] : []),
    ...(!never && !noNext && !staleQuotes ? [{ text: "Votre suivi est à jour. Trouvez de nouveaux commerces à contacter.", href: "/app/explorer", cta: "Ouvrir l'explorateur" }] : []),
  ];
  const calls = allCalls(mine);
  const since = dayOffset(-7);
  const day = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" });

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title={me ? `Bonjour ${me.name}` : "Aujourd'hui"} sub={day.charAt(0).toUpperCase() + day.slice(1)}>
        <Link href="/app/appels" className={btn.primary}>☎ Lancer les appels</Link>
      </PageHead>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi href="#a-traiter" label="À faire aujourd'hui" value={todayOpen} hint="Rendez-vous, tâches, relances" />
        <Kpi href={late ? "#en-retard" : "#a-traiter"} label="En retard" value={late} tone={late ? "alerte" : undefined} hint="Dates dépassées" />
        <Kpi href="/app/communications?type=appel&jours=7" label="Appels aujourd'hui" value={calls.filter((c) => c.at.slice(0, 10) === today).length} hint={`${calls.filter((c) => c.at >= since).length} sur 7 jours · ${doneToday} tâche${doneToday > 1 ? "s" : ""} terminée${doneToday > 1 ? "s" : ""} aujourd'hui`} />
        <Kpi href="/app/prospects?statut=en_cours" label="Prospects en cours" value={open.length} hint="Hors signés et refusés" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0 space-y-6">
          <DayAgenda items={agenda} serverToday={today} suggestions={suggestions} canPlan={canPlan} />
          <Panel title="Veilles" hint="Recherches surveillées chaque jour">
            <WatchList watches={watches} />
          </Panel>
        </div>
        <div className="min-w-0 space-y-6">
          <Panel title="À appeler" hint="Jamais contactés, par priorité">
            {fresh.length ? (
              <ul>
                {fresh.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 border-b border-encre/5 py-2.5 last:border-0">
                    <div className="min-w-0 flex-1">
                      <Link href={`/app/appels?p=${p.id}`} className="font-semibold text-encre hover:underline">{p.name}</Link>
                      <p className="truncate text-xs text-encre/55">{p.activity} · {p.city}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${PRIORITY_STYLE[p.priority]}`}>{PRIORITY_LABEL[p.priority]}</span>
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
                    <span className="ml-2 text-xs text-encre/55">{c.result} · {new Date(c.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}</span>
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
