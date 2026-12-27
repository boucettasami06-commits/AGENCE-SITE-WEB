"use client";

import Link from "next/link";
import { useState } from "react";
import { saveActivityGoals } from "@/app/calendar-actions";
import { btn } from "@/components/ui/styles";
import { emptyTargets, hasTargets, METRICS, PERIODS, type ActivityTargets, type Metric, type Period } from "@/lib/calendar-stats";
import { errorText } from "@/lib/errors";

/** Objectifs d'activité : cibles fixées par l'utilisateur, progression calculée sur ce qui est réellement enregistré. */
export function ActivityGoals({ targets, done, suggested }: { targets: ActivityTargets | null; done: Record<Period, Record<Metric, number>>; suggested: ActivityTargets | null }) {
  const set = hasTargets(targets);
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState<ActivityTargets>(targets ?? suggested ?? emptyTargets());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const shown = targets ?? emptyTargets();

  async function save() {
    setBusy(true);
    setError("");
    try {
      await saveActivityGoals(draft);
      setEdit(false);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-encre/10 bg-white p-5 sm:p-6" data-objectifs-activite>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-encre">Objectifs d&apos;activité</h2>
          <p className="mt-1 text-sm text-encre/60">Vos cibles par jour, par semaine et par mois. La progression vient de ce qui est enregistré dans Websolt, jamais d&apos;une estimation.</p>
        </div>
        {!edit && <button type="button" className={btn.ghost} onClick={() => { setDraft(targets ?? suggested ?? emptyTargets()); setEdit(true); }} data-modifier-objectifs>{set ? "Modifier" : "Fixer mes objectifs d'activité"}</button>}
      </div>

      {edit ? (
        <div className="mt-4">
          {!set && suggested && <p className="mb-3 text-sm text-encre/65">Valeurs proposées à partir de votre objectif de chiffre d&apos;affaires : ajustez-les librement.</p>}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] text-left text-sm">
              <thead className="text-xs font-semibold tracking-wide text-encre/55 uppercase">
                <tr><th className="py-2">Objectif</th>{PERIODS.map((p) => <th key={p.id} className="px-2">{p.id === "day" ? "Par jour" : p.id === "week" ? "Par semaine" : "Par mois"}</th>)}</tr>
              </thead>
              <tbody>
                {METRICS.map((m) => (
                  <tr key={m.id} className="border-t border-encre/5">
                    <td className="py-2 pr-3"><span className="font-semibold text-encre">{m.label}</span><span className="block text-xs text-encre/50">{m.hint}</span></td>
                    {PERIODS.map((p) => (
                      <td key={p.id} className="px-2">
                        <input
                          type="number" min={0} max={9999} inputMode="numeric"
                          aria-label={`${m.label}, ${p.label.toLowerCase()}`}
                          name={`${p.id}-${m.id}`}
                          value={draft[p.id][m.id] || ""}
                          placeholder="0"
                          onChange={(e) => setDraft((d) => ({ ...d, [p.id]: { ...d[p.id], [m.id]: Math.max(0, Math.min(9999, Math.round(Number(e.target.value) || 0))) } }))}
                          className="w-20 rounded-lg border border-encre/15 bg-white px-2 py-1.5 text-sm text-encre tabular-nums"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-encre/50">Laissez 0 pour ne pas suivre un objectif.</p>
          {error && <p role="alert" className="mt-3 rounded-xl bg-alerte/10 px-3 py-2 text-sm text-alerte">{error}</p>}
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={btn.ghost} onClick={() => setEdit(false)}>Annuler</button>
            <button type="button" className={btn.primary} onClick={save} disabled={busy} data-enregistrer-objectifs>{busy ? "Enregistrement…" : "Enregistrer"}</button>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {PERIODS.map((p) => (
            <div key={p.id} className="rounded-xl border border-encre/10 p-4" data-periode={p.id}>
              <h3 className="text-sm font-semibold text-encre">{p.label}</h3>
              <ul className="mt-2 space-y-2.5">
                {METRICS.map((m) => {
                  const target = shown[p.id][m.id];
                  const value = done[p.id][m.id];
                  const ok = target > 0 && value >= target;
                  return (
                    <li key={m.id} data-objectif={m.id}>
                      <Link href={m.href} className="flex items-baseline justify-between gap-2 text-sm hover:underline" title={m.hint}>
                        <span className="text-encre/80">{m.label}</span>
                        <span className={`font-semibold tabular-nums ${ok ? "text-sauge" : "text-encre"}`}>{value}{target > 0 ? ` / ${target}` : ""}{ok ? " ✓" : ""}</span>
                      </Link>
                      {target > 0 && (
                        <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-encre/8" role="progressbar" aria-label={`${m.label}, ${p.label.toLowerCase()}`} aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(value, target)}>
                          <span className={`block h-full rounded-full ${ok ? "bg-sauge" : "bg-cuivre"}`} style={{ width: `${Math.min(100, (value / target) * 100)}%` }} />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
