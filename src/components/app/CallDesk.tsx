"use client";

import { noSiteLabel } from "@/lib/site-check";
import { isFresh } from "@/lib/types";
import { useStageLabels } from "./Stages";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CallDialog } from "@/components/app/CrmDialogs";
import { btn, STATUS_STYLE } from "@/components/ui/styles";
import { CALL_RESULTS, fmtWhen, nextState, prioRank, PRIORITY_LABEL, PRIORITY_STYLE } from "@/lib/crm";
import { fillScript, pickScript, type CallScript } from "@/lib/script-vars";
import { type Prospect } from "@/lib/types";
import { todayIn } from "@/lib/calendar";

const TONE = { muted: "border-encre/15 text-encre/70", warn: "border-cuivre/40 text-cuivre-800", ok: "border-sauge/40 text-sauge", bad: "border-alerte/30 text-alerte" } as const;

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1800);
      }}
      className="shrink-0 rounded-full border border-encre/15 px-2.5 py-1 text-xs font-semibold text-encre/70 hover:border-encre/40"
    >
      {done ? "Copié" : "Copier"}
    </button>
  );
}

const Block = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="border-t border-encre/10 py-4 first:border-0 first:pt-0">
    <h4 className="mb-2 text-xs font-semibold tracking-wide text-cuivre-800 uppercase">{title}</h4>
    <div className="text-sm leading-relaxed text-encre/85">{children}</div>
  </div>
);

/** File d'appels : qui appeler maintenant, avec la fiche de vente du métier sous les yeux. */
export function CallDesk({ prospects, caller, initialId, scripts }: { prospects: Prospect[]; caller: string; initialId: string | null; /** Trames de vente ; null : non comprises dans l'offre. */ scripts: CallScript[] | null }) {
  const STATUS_LABEL = useStageLabels();
  const [list, setList] = useState(prospects);
  const [filter, setFilter] = useState<"jour" | "rappels" | "nouveaux">("jour");
  const [dialog, setDialog] = useState<string | null>(null);
  const today = todayIn();

  const queue = useMemo(() => {
    const open = list.filter((p) => p.status !== "client" && p.status !== "pas_interesse");
    const due: Prospect[] = [];
    const later: Prospect[] = [];
    const fresh: Prospect[] = [];
    for (const p of open) {
      const n = nextState(p, today);
      if (n && (n.late || n.today)) due.push(p);
      else if (!n && !isFresh(p)) later.push(p);
      else if (!n) fresh.push(p);
    }
    due.sort((a, b) => `${a.followUpDate}${a.nextTime ?? ""}`.localeCompare(`${b.followUpDate}${b.nextTime ?? ""}`));
    fresh.sort((a, b) => prioRank(a) - prioRank(b) || b.createdAt.localeCompare(a.createdAt));
    return { due, later, fresh };
  }, [list, today]);

  const flat = filter === "jour" ? [...queue.due, ...queue.later, ...queue.fresh.slice(0, 15)] : filter === "rappels" ? [...queue.due, ...queue.later] : queue.fresh;
  const [selected, setSelected] = useState<string | null>(initialId);
  const current = list.find((p) => p.id === selected) ?? flat[0] ?? null;
  const idx = current ? flat.findIndex((p) => p.id === current.id) : -1;
  const sc = current && scripts ? pickScript(current, scripts) : null;
  const f = (t: string) => (current ? fillScript(t, current, caller) : t);
  const n = current ? nextState(current, today) : null;

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-encre">Appels</h1>
          <p className="mt-1 text-encre/60">
            {queue.due.length} à rappeler aujourd&apos;hui ou en retard · {queue.later.length} à relancer · {queue.fresh.length} jamais appelés
          </p>
        </div>
        <div className="flex rounded-full border border-encre/15 bg-white p-0.5 text-xs font-semibold" role="group" aria-label="File">
          {([["jour", "Ma journée"], ["rappels", "Rappels"], ["nouveaux", "Nouveaux"]] as const).map(([v, t]) => (
            <button key={v} aria-pressed={filter === v} onClick={() => setFilter(v)} className={`rounded-full px-3 py-1.5 transition ${filter === v ? "bg-encre text-ivoire" : "text-encre/60 hover:text-encre"}`}>{t}</button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[20rem_1fr]">
        <ol className="max-h-[70vh] space-y-2 overflow-y-auto rounded-2xl border border-encre/10 bg-white p-2 lg:sticky lg:top-20 lg:self-start" data-queue>
          {flat.map((p) => {
            const s = nextState(p, today);
            return (
              <li key={p.id}>
                <button onClick={() => setSelected(p.id)} aria-current={current?.id === p.id} className={`w-full rounded-xl px-3 py-2.5 text-left transition ${current?.id === p.id ? "bg-encre text-ivoire" : "hover:bg-encre/5"}`}>
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className={`block truncate text-xs ${current?.id === p.id ? "text-ivoire/70" : "text-encre/55"}`}>
                    {s ? `${s.late ? "⚑ " : ""}${s.type} · ${fmtWhen(s.date, s.time, today)}` : `${p.activity} · ${p.city}`}
                  </span>
                </button>
              </li>
            );
          })}
          {flat.length === 0 && <li className="px-3 py-8 text-center text-sm text-encre/55">Personne à appeler dans cette file.</li>}
        </ol>

        {current ? (
          <div className="space-y-5" data-call-sheet>
            <section className="rounded-2xl border border-encre/10 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl text-encre">{current.name}</h2>
                  <p className="text-sm text-encre/60">{[current.activity, current.city, current.contactName].filter(Boolean).join(" · ")}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className={`rounded-full px-2.5 py-0.5 font-semibold ${STATUS_STYLE[current.status]}`}>{STATUS_LABEL[current.status]}</span>
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${PRIORITY_STYLE[current.priority]}`}>{PRIORITY_LABEL[current.priority]}</span>
                    {n && <span className={n.late ? "font-semibold text-alerte" : "text-encre/60"}>{n.type} · {fmtWhen(n.date, n.time, today)}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {current.phone ? (
                    <a href={`tel:${current.phone.replace(/[^\d+]/g, "")}`} className={btn.copper}>☎ {current.phone}</a>
                  ) : (
                    <Link href={`/app/prospects/${current.id}`} className={btn.ghost}>Numéro à trouver</Link>
                  )}
                  <Link href={`/app/prospects/${current.id}`} className={btn.ghost}>Fiche</Link>
                </div>
              </div>
              <p className="mt-4 mb-2 text-xs font-semibold tracking-wide text-encre/55 uppercase">Résultat de l&apos;appel</p>
              <div className="flex flex-wrap gap-2">
                {CALL_RESULTS.map((r) => (
                  <button key={r.v} onClick={() => setDialog(r.v)} className={`rounded-full border bg-white px-3 py-1.5 text-sm font-semibold transition hover:border-encre/50 ${TONE[r.tone]}`}>{r.v}</button>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-sm">
                <button disabled={idx <= 0} onClick={() => setSelected(flat[idx - 1].id)} className="font-semibold text-encre/60 hover:text-encre disabled:opacity-30">← Précédent</button>
                <span className="text-xs text-encre/50 tabular-nums">{idx + 1} / {flat.length}</span>
                <button disabled={idx < 0 || idx >= flat.length - 1} onClick={() => setSelected(flat[idx + 1].id)} className="font-semibold text-encre/60 hover:text-encre disabled:opacity-30">Suivant →</button>
              </div>
            </section>

            <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
              <div className="space-y-5">
                <section className="rounded-2xl border border-encre/10 bg-white p-5">
                  <h3 className="font-semibold text-encre">Ce qu&apos;on sait <span className="text-xs font-normal text-encre/50">· à confirmer pendant l&apos;appel</span></h3>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between gap-4"><dt className="text-encre/50">Adresse</dt><dd className="text-right">{[current.address, `${current.postalCode} ${current.city}`.trim()].filter(Boolean).join(", ") || "—"}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-encre/50">Site actuel</dt><dd>{current.website ? "Site détecté" : noSiteLabel(current)}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-encre/50">Contact</dt><dd>{current.contactName || "À demander"}</dd></div>
                  </dl>
                  {current.notes && <p className="mt-3 rounded-xl bg-encre/5 p-3 text-sm whitespace-pre-wrap text-encre/80">{current.notes}</p>}
                </section>
                <section className="rounded-2xl border border-encre/10 bg-white p-5">
                  <h3 className="font-semibold text-encre">Derniers échanges</h3>
                  {current.calls.length ? (
                    <ul className="mt-3 space-y-2.5 text-sm">
                      {current.calls.slice(0, 4).map((c, i) => (
                        <li key={i}>
                          <span className="font-semibold text-encre">{c.result}</span>
                          <span className="ml-2 text-xs text-encre/50">{new Date(c.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" })}{c.by ? ` · ${c.by}` : ""}</span>
                          {c.note && <p className="text-encre/70">{c.note}</p>}
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-2 text-sm text-encre/55">Premier appel.</p>}
                </section>
              </div>
              {sc ? (
              <section className="rounded-2xl border border-encre/10 bg-white p-5" data-script>
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-encre">Fiche de vente · {sc.famille}</h3>
                  <Link href="/app/scripts" className="text-xs font-semibold text-cuivre-800 hover:underline">Tous les scripts</Link>
                </div>
                <Block title="Accroche"><div className="flex items-start gap-3 rounded-xl bg-cuivre/10 p-3"><p className="flex-1">{f(sc.accroche)}</p><Copy text={f(sc.accroche)} /></div></Block>
                <Block title="3 problèmes à faire confirmer"><ol className="list-decimal space-y-1.5 pl-5">{sc.problemes.map((t, i) => <li key={i}>{f(t)}</li>)}</ol></Block>
                <Block title="3 arguments"><ol className="list-decimal space-y-1.5 pl-5">{sc.arguments.map((t, i) => <li key={i}>{f(t)}</li>)}</ol></Block>
                <Block title="Questions à poser"><ul className="list-disc space-y-1.5 pl-5">{sc.questions.map((t, i) => <li key={i}>{f(t)}</li>)}</ul></Block>
                <Block title="Objections et réponses">
                  <div className="space-y-2">
                    {sc.objections.map((o, i) => (
                      <details key={i} className="rounded-xl border border-encre/10 px-3 py-2">
                        <summary className="cursor-pointer font-semibold text-encre">{f(o.objection)}</summary>
                        <p className="mt-2 text-encre/80">{f(o.reponse)}</p>
                      </details>
                    ))}
                  </div>
                </Block>
                <Block title="Proposition"><p>{f(sc.proposition)}</p></Block>
                <Block title="Conclusion"><div className="flex items-start gap-3 rounded-xl bg-cuivre/10 p-3"><p className="flex-1">{f(sc.conclusion)}</p><Copy text={f(sc.conclusion)} /></div></Block>
              </section>
              ) : (
              <section className="rounded-2xl border border-encre/10 bg-white p-5" data-script-verrou>
                <h3 className="font-semibold text-encre">Fiche de vente</h3>
                <p className="mt-2 text-encre/75">Les scripts et les réponses aux objections sont réservés aux offres Pro et Business.</p>
                <Link href="/offres" className={`${btn.copper} mt-4`}>Voir les offres</Link>
              </section>
              )}
            </div>
          </div>
        ) : (
          <div className="grid place-items-center rounded-2xl border border-dashed border-encre/20 bg-white/60 px-6 py-20 text-center">
            <div>
              <p className="font-display text-2xl text-encre">Aucun commerce à appeler</p>
              <p className="mt-2 text-encre/60">Enregistrez des commerces depuis l&apos;explorateur : ils arrivent dans cette file.</p>
              <Link href="/app/explorer" className={`${btn.copper} mt-5`}>Ouvrir l&apos;explorateur</Link>
            </div>
          </div>
        )}
      </div>

      {dialog && current && (
        <CallDialog
          key={`${current.id}-${dialog}`}
          p={current}
          initial={dialog}
          onClose={() => setDialog(null)}
          onSaved={(next) => {
            setList((l) => l.map((x) => (x.id === next.id ? next : x)));
            // Appel noté : on passe au commerce suivant de la file.
            const after = flat[idx + 1] ?? flat[idx - 1];
            setSelected(after && after.id !== next.id ? after.id : null);
          }}
        />
      )}
    </div>
  );
}
