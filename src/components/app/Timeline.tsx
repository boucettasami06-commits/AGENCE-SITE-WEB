import Link from "next/link";
import type { Entry } from "@/lib/history";

const TZ = "Europe/Paris";
const dayKey = (iso: string) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: TZ });
const part = (key: string, o: Intl.DateTimeFormatOptions) => new Date(`${key}T12:00:00Z`).toLocaleDateString("fr-FR", { ...o, timeZone: "UTC" });

/** Chronologie : la date en marge, comme un agenda, puis les échanges du jour le long d'un filet. */
export function Timeline({ entries, today }: { entries: Entry[]; today: string }) {
  const days: { key: string; list: Entry[] }[] = [];
  for (const e of entries) {
    const key = dayKey(e.at);
    if (days[days.length - 1]?.key === key) days[days.length - 1].list.push(e);
    else days.push({ key, list: [e] });
  }
  return (
    <ol data-chronologie>
      {days.map((d) => (
        <li key={d.key} className="grid grid-cols-[4.5rem_1fr] border-t border-encre/15 first:border-t-0 sm:grid-cols-[8rem_1fr]">
          <p className="py-4 first-letter:uppercase">
            <span className="block font-display text-4xl text-encre tabular-nums sm:text-5xl">{part(d.key, { day: "numeric" })}</span>
            <span className="mt-1 block text-[13px] leading-tight text-encre/70">{d.key === today ? "aujourd'hui" : `${part(d.key, { weekday: "short" })} ${part(d.key, { month: "short" })}`}</span>
          </p>
          <ul className="border-l border-encre py-4">
            {d.list.map((e, i) => (
              <li key={`${e.at}-${i}`} className="relative grid gap-x-6 py-1.5 pl-5 sm:grid-cols-[3.25rem_minmax(0,1fr)_minmax(0,1.3fr)] sm:pl-6">
                <span aria-hidden className={`absolute top-[0.85rem] -left-1 size-[7px] ${e.kind === "document" ? "bg-cuivre" : "bg-encre"}`} />
                <time dateTime={e.at} className="text-[13px] leading-6 text-encre/60 tabular-nums">{new Date(e.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: TZ })}</time>
                <p className="min-w-0 text-[15px] leading-6 text-encre">{e.href ? <Link href={e.href} className="font-semibold transition-colors hover:text-cuivre">{e.prospect}</Link> : <span className="font-semibold">{e.prospect}</span>}</p>
                <p className="min-w-0 text-[15px] leading-6 text-encre/80">{e.title}{e.detail && <span className="block text-[13px] leading-snug text-encre/60">{e.detail}</span>}</p>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
