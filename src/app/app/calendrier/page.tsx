import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { CalendarBoard, type View } from "@/components/calendar/CalendarBoard";
import { NewEventButton } from "@/components/calendar/NewEventButton";
import { PageHead } from "@/components/app/CrmUi";
import { validDay } from "@/lib/calendar";
import { calendarData, todayIso, windowAround } from "@/lib/calendar-data";

export const metadata: Metadata = { title: "Calendrier" };

const VIEWS: View[] = ["mois", "semaine", "jour", "agenda", "equipe", "commercial"];

export default async function CalendarPage({ searchParams }: PageProps<"/app/calendrier">) {
  const lock = await pageLock("rdv");
  if (lock) return <LockedFeature {...lock} />;
  const sp = await searchParams;
  const today = todayIso();
  const day = validDay(sp.jour) ? sp.jour : today;
  const view = VIEWS.includes(sp.vue as View) ? (sp.vue as View) : "mois";
  const { from, to } = windowAround(day);
  const { items, members, team, session } = await calendarData(from, to);
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Calendrier" sub={team ? "Rendez-vous, tâches, relances et indisponibilités de toute l'équipe." : "Vos rendez-vous, tâches, relances et indisponibilités."}>
        <NewEventButton />
      </PageHead>
      <CalendarBoard key={`${from}:${to}`} items={items} from={from} to={to} serverToday={today} members={members} meId={team ? session.ownerId : null} initialDay={day} initialView={view} />
    </div>
  );
}
