"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { site } from "@content/site";
import { fmtHour, openStatus, zurichNow, type OpenStatus as S } from "@/lib/hours";

/** Indicateur « Ouvert maintenant / Fermé », calculé en heure de Zurich. */
export function OpenBadge({ dark }: { dark?: boolean }) {
  const [status, setStatus] = useState<S | null>(null);
  useEffect(() => {
    const update = () => setStatus(openStatus(site.hours, site.timeZone));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (!status) return <span className="inline-block h-9" aria-hidden="true" />;
  return (
    <p
      role="status"
      className={`inline-flex h-9 items-center gap-2.5 rounded-full border px-4 text-[0.78rem] ${
        dark ? "border-porcelain/20" : "border-ink/15"
      }`}
    >
      <span className="relative flex size-2">
        {status.open && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-600/60 motion-reduce:animate-none" />}
        <span className={`relative size-2 rounded-full ${status.open ? "bg-emerald-600" : "bg-rose"}`} />
      </span>
      {status.open ? (
        <span>
          <strong className="font-medium">Ouvert maintenant</strong> · jusqu&apos;à {status.closesAt}
        </span>
      ) : (
        <span>
          <strong className="font-medium">Fermé</strong>
          {status.nextOpen && (
            <>
              {" "}· ouvre {status.nextLabel} à {status.nextOpen}
            </>
          )}
        </span>
      )}
    </p>
  );
}

const noop = () => () => {};

/** Tableau des horaires, jour courant mis en évidence (Zurich). */
export function HoursTable() {
  // null côté serveur, jour courant (heure de Zurich) côté client
  const today = useSyncExternalStore(noop, () => zurichNow(site.timeZone).day, () => null);

  return (
    <table className="w-full text-left">
      <caption className="sr-only">Horaires d&apos;ouverture</caption>
      <tbody>
        {site.hours.map((h) => {
          const isToday = today === h.day;
          return (
            <tr key={h.day} className={`border-b border-ink/10 ${isToday ? "text-ink" : "text-ink-soft"}`}>
              <th scope="row" className="py-3.5 font-normal">
                <span className="inline-flex items-center gap-3">
                  <span className={`size-1.5 rounded-full ${isToday ? "bg-rose-ink" : "bg-transparent"}`} aria-hidden="true" />
                  <span className={isToday ? "font-medium" : ""}>{h.label}</span>
                  {isToday && <span className="sr-only">(aujourd&apos;hui)</span>}
                </span>
              </th>
              <td className="py-3.5 text-right tabular-nums">
                {h.open && h.close ? `${fmtHour(h.open)} – ${fmtHour(h.close)}` : "Fermé"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
