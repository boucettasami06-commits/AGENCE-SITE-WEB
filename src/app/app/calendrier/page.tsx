import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { CrmCalendar, type CalEvent } from "@/components/app/CrmCalendar";
import { PageHead } from "@/components/app/CrmUi";
import { crmData, isOpen } from "@/lib/crm-data";

export const metadata: Metadata = { title: "Calendrier" };

export default async function CalendarPage() {
  const lock = await pageLock("rdv");
  if (lock) return <LockedFeature {...lock} />;
  const { all, team, nameOf, repo } = await crmData();
  const reminders = await repo.listReminders().catch(() => []);
  const events: CalEvent[] = all.filter((p) => p.followUpDate && isOpen(p)).map((p): CalEvent => ({
    id: p.id,
    href: `/app/prospects/${p.id}`,
    date: p.followUpDate as string,
    time: p.nextTime,
    type: p.nextType ?? "Relance",
    name: p.name,
    who: nameOf(p.assignedTo),
    place: p.nextPlace,
    closed: false,
  })).concat(
    reminders.filter((r) => !r.done).map((r) => ({
      id: r.id,
      href: r.prospectId ? `/app/prospects/${r.prospectId}` : null,
      date: r.dueAt.slice(0, 10),
      time: r.dueAt.slice(11, 16),
      type: "Rappel à faire",
      name: r.title,
      who: nameOf(r.assignedTo),
      place: all.find((p) => p.id === r.prospectId)?.name ?? null,
      closed: false,
    })),
  );
  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <PageHead title="Calendrier" sub={team ? "Rendez-vous, rappels et relances de toute l'équipe." : "Vos rendez-vous, rappels et relances."} />
      <CrmCalendar events={events} people={team?.members.map((m) => m.name) ?? []} />
    </div>
  );
}
