import { toIcs, validDay } from "@/lib/calendar";
import { calendarData, todayIso, windowAround } from "@/lib/calendar-data";
import { getSession } from "@/lib/session";

/** Export du calendrier de l'utilisateur connecté (ce qu'il a le droit de voir) au format .ics. */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return new Response("Connexion requise.", { status: 401 });
  const url = new URL(request.url);
  const w = windowAround(todayIso());
  const from = validDay(url.searchParams.get("du")) ? (url.searchParams.get("du") as string) : w.from;
  const to = validDay(url.searchParams.get("au")) ? (url.searchParams.get("au") as string) : w.to;
  // Au plus un an par fichier.
  if (to < from || Date.parse(to) - Date.parse(from) > 370 * 864e5) return new Response("Période invalide.", { status: 400 });
  const { items } = await calendarData(from, to);
  return new Response(toIcs(items.filter((i) => i.status !== "annule")), {
    headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": 'attachment; filename="websolt-calendrier.ics"', "cache-control": "private, no-store" },
  });
}
