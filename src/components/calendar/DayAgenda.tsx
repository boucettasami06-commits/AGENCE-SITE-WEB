"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { setItemDone } from "@/app/calendar-actions";
import { Empty, Panel } from "@/components/app/CrmUi";
import { btn } from "@/components/ui/styles";
import { conflicts as findConflicts, fmtDuration, fmtTime, isClosed, isLate, sortItems, type CalItem } from "@/lib/calendar";
import { errorText } from "@/lib/errors";
import { ItemRow, useNow } from "./CalendarBoard";
import { openEvent, openItem } from "./EventDialogs";

export interface Suggestion {
  text: string;
  href: string;
  cta: string;
}

/**
 * Ma journée : ce qui est en retard, ce qui est à faire aujourd'hui (heure par heure), ce qui arrive.
 * Les éléments viennent du calendrier, des fiches prospects et des rappels ; chacun se modifie à sa source.
 */
export function DayAgenda({ items, serverToday, suggestions, canPlan }: { items: CalItem[]; serverToday: string; suggestions: Suggestion[]; canPlan: boolean }) {
  const { today, nowMin } = useNow(serverToday);
  const [error, setError] = useState("");
  const [, start] = useTransition();
  const clash = findConflicts(items);
  const late = items.filter((i) => isLate(i, today, nowMin < 0 ? 0 : nowMin) && i.day < today).sort(sortItems);
  const todays = items.filter((i) => i.day === today).sort(sortItems);
  const coming = items.filter((i) => i.day > today && !isClosed(i)).sort(sortItems);
  const open = todays.filter((i) => !isClosed(i) && i.kind !== "indispo");
  const done = (i: CalItem) =>
    i.done || i.source === "reminder" || (i.kind === "tache" && !i.prospectId)
      ? start(async () => {
          setError("");
          try {
            await setItemDone(i.source, i.id, i.day, !i.done);
          } catch (e) {
            setError(errorText(e));
          }
        })
      : openItem(i);
  const call = (i: CalItem) => (i.source === "prospect" ? <Link href={`/app/appels?p=${i.id}`} className={btn.small}>Appeler</Link> : null);

  return (
    <div className="space-y-6" data-ma-journee>
      {error && <p role="alert" className="rounded-xl bg-alerte/10 px-3 py-2 text-sm text-alerte">{error}</p>}
      {late.length > 0 && (
        <Panel id="en-retard" title="En retard" hint={`${late.length} à rattraper`}>
          <ul className="divide-y divide-encre/5" data-liste-retard>
            {late.map((i) => <ItemRow key={i.key} item={i} late conflict={false} showDay onDone={done} right={call(i)} />)}
          </ul>
        </Panel>
      )}
      <Panel id="a-traiter" title="À effectuer aujourd'hui" hint={todays.length ? `${open.length} à faire · ${todays.filter((i) => i.done).length} fait${todays.filter((i) => i.done).length > 1 ? "s" : ""}` : undefined}>
        {todays.length ? (
          <ul className="divide-y divide-encre/5" data-fil-du-jour>
            {todays.map((i) => (
              <ItemRow
                key={i.key}
                item={i}
                late={isLate(i, today, nowMin < 0 ? 0 : nowMin)}
                conflict={clash.has(i.key)}
                onDone={done}
                right={call(i)}
                left={<span className="w-14 shrink-0 text-right text-xs font-semibold text-encre/60 tabular-nums" data-heure={i.time ?? ""}>{i.time ? fmtTime(i.time) : "Journée"}{i.time && i.kind === "rdv" && <span className="block font-normal text-encre/40">{fmtDuration(i.durationMin)}</span>}</span>}
              />
            ))}
          </ul>
        ) : (
          <Empty>
            Rien de prévu aujourd&apos;hui.
            {suggestions.length > 0 && (
              <span className="mt-3 block space-y-2 text-left" data-suggestions>
                {suggestions.map((s) => (
                  <span key={s.href + s.text} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-encre/10 px-3 py-2">
                    <span className="text-sm text-encre/80">{s.text}</span>
                    <Link href={s.href} className={btn.small}>{s.cta}</Link>
                  </span>
                ))}
              </span>
            )}
          </Empty>
        )}
        <p className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btn.small} onClick={() => openEvent({ type: "tache", day: today })} data-ajouter-tache>+ Tâche</button>
          <button type="button" className={btn.small} onClick={() => openEvent({ type: "relance", day: today })}>+ Relance</button>
          {canPlan && <button type="button" className={btn.small} onClick={() => openEvent({ type: "rdv_client", day: today })} data-ajouter-rdv>+ Rendez-vous</button>}
          {canPlan && <Link href="/app/calendrier?vue=jour" className={btn.small}>Ouvrir le calendrier</Link>}
        </p>
      </Panel>
      <Panel title="À venir" hint="Dans les 7 jours">
        {coming.length ? <ul className="divide-y divide-encre/5" data-liste-a-venir>{coming.map((i) => <ItemRow key={i.key} item={i} late={false} conflict={clash.has(i.key)} showDay onDone={done} />)}</ul> : <Empty>Rien de planifié sur les 7 prochains jours.</Empty>}
      </Panel>
    </div>
  );
}
