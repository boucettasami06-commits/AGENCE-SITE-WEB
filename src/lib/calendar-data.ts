import "server-only";
import { addDays, eventItems, isoDay, prospectItem, reminderItem, sortItems, todayIn, type CalItem } from "./calendar";
import { crmData, isOpen } from "./crm-data";

export interface Member {
  id: string;
  name: string;
}

/**
 * Tout ce que le calendrier affiche sur une période : événements (séries dépliées), prochaine étape de chaque
 * prospect ouvert et rappels. Les trois sources sont lues là où elles sont enregistrées ; rien n'est recopié.
 */
export async function calendarData(from: string, to: string) {
  const data = await crmData();
  const { all, team, nameOf, repo } = data;
  const [events, reminders] = await Promise.all([
    repo.listEvents({ from, to }).catch((e) => {
      console.error("Calendrier : lecture des événements", (e as Error).message);
      return [];
    }),
    repo.listReminders().catch(() => []),
  ]);
  const names = new Map(all.map((p) => [p.id, p.name]));
  const prospectName = (id: string | null) => (id ? names.get(id) ?? null : null);
  const items: CalItem[] = [
    ...events.flatMap((e) => eventItems(e, from, to, { nameOf, prospectName })),
    ...all
      .filter((p) => p.followUpDate && isOpen(p) && p.followUpDate >= from && p.followUpDate <= to)
      .flatMap((p) => prospectItem(p, nameOf(p.assignedTo)) ?? []),
    ...reminders
      .filter((r) => r.dueAt.slice(0, 10) >= from && r.dueAt.slice(0, 10) <= to)
      .map((r) => reminderItem(r, nameOf(r.assignedTo), prospectName(r.prospectId))),
  ].sort(sortItems);
  const members: Member[] = team?.members.map((m) => ({ id: m.userId, name: m.name })) ?? [];
  return { ...data, events, reminders, items, members };
}

/** Période chargée autour d'un jour : du mois précédent à deux mois plus tard (toutes les vues y tiennent). */
export function windowAround(day: string) {
  const d = new Date(`${day}T12:00:00`);
  return { from: isoDay(new Date(d.getFullYear(), d.getMonth() - 1, 1, 12)), to: isoDay(new Date(d.getFullYear(), d.getMonth() + 3, 0, 12)) };
}

export const todayIso = () => todayIn();
export { addDays };
