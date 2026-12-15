import type { Metadata } from "next";
import { CrmCalendar } from "@/components/app/CrmCalendar";
import { PageHead } from "@/components/app/CrmUi";
import { crmData, isOpen } from "@/lib/crm-data";

export const metadata: Metadata = { title: "Calendrier" };

export default async function CalendarPage() {
  const { all, team, nameOf } = await crmData();
  const events = all.filter((p) => p.followUpDate && isOpen(p)).map((p) => ({
    id: p.id,
    date: p.followUpDate as string,
    time: p.nextTime,
    type: p.nextType ?? "Relance",
    name: p.name,
    who: nameOf(p.assignedTo),
    place: p.nextPlace,
    closed: false,
  }));
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Calendrier" sub={team ? "Rendez-vous, rappels et relances de toute l'équipe." : "Vos rendez-vous, rappels et relances."} />
      <CrmCalendar events={events} people={team?.members.map((m) => m.name) ?? []} />
    </div>
  );
}
