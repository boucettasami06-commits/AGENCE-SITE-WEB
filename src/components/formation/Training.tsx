"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { saveTrainingProgress } from "@/app/training-actions";
import { btn } from "@/components/ui/styles";
import { examOpen, LESSONS, mergeProgress, moduleDone, MODULES, PASS, percent, SCENES, totalMinutes, totalQuestions, type TrainingProgress } from "@/lib/formation";
import { Exam } from "./Exam";
import { Exercise } from "./Exercise";
import { Quiz, ScenePlay } from "./Quiz";
import { Rich } from "./Rich";

type View = { kind: "accueil" } | { kind: "lecon"; id: string } | { kind: "quiz"; id: string } | { kind: "situations"; id?: string } | { kind: "examen" };
const EMPTY: TrainingProgress = { done: [], scores: {} };

/** Formation : parcours, leçon, quiz et mises en situation sur une seule page. L'avancement est enregistré sur le compte. */
export function Training({ initial, start }: { initial: TrainingProgress; start?: "situations" }) {
  const [view, setView] = useState<View>(start ? { kind: "situations" } : { kind: "accueil" });
  const [progress, setProgress] = useState(initial);
  const [open, setOpen] = useState<string>(() => (MODULES.find((m) => !moduleDone(m, initial)) ?? MODULES[0]).id);
  const [failed, setFailed] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const go = (v: View) => {
    setView(v);
    setTimeout(() => top.current?.scrollIntoView({ block: "start" }), 0);
  };
  const add = (x: Partial<TrainingProgress>) => {
    const next = mergeProgress(progress, { ...EMPTY, ...x });
    setProgress(next);
    saveTrainingProgress(next).then(() => setFailed(false), () => setFailed(true));
  };
  const next = LESSONS.find((l) => !progress.done.includes(l.id));
  const pct = percent(progress);
  const tab = (on: boolean) => `rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-encre text-ivoire" : "text-encre/75 ring-1 ring-encre/20 hover:bg-encre/10"}`;

  return (
    <div ref={top} className="scroll-mt-24" data-formation={view.kind}>
      {failed && <p role="alert" className="mb-4 rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">Votre avancement n&apos;a pas pu être enregistré. Il le sera à la prochaine étape si la connexion revient.</p>}
      {(view.kind === "accueil" || (view.kind === "situations" && !view.id)) && (
        <div className="mb-6 flex flex-wrap gap-2">
          <button type="button" className={tab(view.kind === "accueil")} onClick={() => go({ kind: "accueil" })}>Parcours</button>
          <button type="button" className={tab(view.kind === "situations")} onClick={() => go({ kind: "situations" })} data-vue-situations>Mises en situation</button>
        </div>
      )}

      {view.kind === "accueil" && (
        <div className="space-y-6">
          <section className="rounded-3xl border border-encre/10 bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-6">
              <div className="relative grid size-28 shrink-0 place-items-center" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avancement">
                <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
                  <circle cx="50" cy="50" r="44" fill="none" strokeWidth="8" className="stroke-encre/10" />
                  <circle cx="50" cy="50" r="44" fill="none" strokeWidth="8" strokeLinecap="round" pathLength={100} strokeDasharray={`${pct} 100`} className={`transition-[stroke-dasharray] duration-700 ${pct ? "stroke-cuivre" : "stroke-transparent"}`} />
                </svg>
                <span className="font-display text-2xl text-encre tabular-nums" data-avancement={pct}>{pct} %</span>
              </div>
              <div className="min-w-0 flex-1 basis-64">
                <h2 className="text-xl font-semibold text-encre">Maîtriser la prospection et la vente</h2>
                <p className="mt-1 text-encre/70">{progress.done.length} leçons lues sur {LESSONS.length}, {MODULES.filter((m) => (progress.scores[m.id] ?? 0) >= PASS).length} quiz réussis sur {MODULES.length}.</p>
                {next ? <button type="button" className={`${btn.copper} mt-4 text-left`} onClick={() => go({ kind: "lecon", id: next.id })} data-continuer>{progress.done.length ? "Continuer" : "Commencer"} : {next.title}</button> : <p className="mt-3 font-semibold text-encre">Toutes les leçons sont lues.</p>}
              </div>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-encre/10 pt-5 sm:grid-cols-4">
              {([[`${Math.floor(totalMinutes / 60)} h ${String(totalMinutes % 60).padStart(2, "0")}`, "de leçons"], [totalQuestions, "questions de quiz"], [SCENES.length, "mises en situation"], ["1", "examen final"]] as const).map(([n, l]) => <div key={l}><dd className="font-display text-2xl text-encre tabular-nums">{n}</dd><dt className="text-sm text-encre/65">{l}</dt></div>)}
            </dl>
          </section>
          <ol className="space-y-3">
            {MODULES.map((m, i) => {
              const read = m.lessons.filter((l) => progress.done.includes(l.id)).length;
              const ok = moduleDone(m, progress);
              const shown = open === m.id;
              return (
                <li key={m.id} className="rounded-2xl border border-encre/10 bg-white" data-module={m.id}>
                  <button type="button" aria-expanded={shown} onClick={() => setOpen(shown ? "" : m.id)} className="flex w-full items-center gap-4 p-4 text-left sm:p-5" data-deplier={m.id}>
                    <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full text-lg font-bold ${ok ? "bg-sauge text-white" : "bg-encre/10"}`}>{ok ? "✓" : m.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg leading-snug font-semibold text-encre">{i + 1}. {m.title}</span>
                      <span className="mt-0.5 block text-sm text-encre/65">{m.about}</span>
                    </span>
                    <span className={`shrink-0 text-sm font-semibold tabular-nums ${ok ? "text-sauge" : "text-encre/60"}`}>{ok ? "Validé" : `${read}/${m.lessons.length}`}</span>
                  </button>
                  {shown && (
                    <ul className="space-y-0.5 border-t border-encre/10 p-3 sm:px-5">
                      {m.lessons.map((l) => (
                        <li key={l.id}>
                          <button type="button" onClick={() => go({ kind: "lecon", id: l.id })} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-[15px] text-encre/85 hover:bg-encre/5" data-lecon={l.id}>
                            <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${progress.done.includes(l.id) ? "bg-sauge text-white" : "ring-1 ring-encre/30"}`}>{progress.done.includes(l.id) ? "✓" : ""}</span>
                            <span className="min-w-0 flex-1">{l.title}{progress.done.includes(l.id) && <span className="sr-only"> (lue)</span>}</span>
                            <span className="shrink-0 text-xs text-encre/60">{l.minutes} min</span>
                          </button>
                        </li>
                      ))}
                      <li>
                        <button type="button" onClick={() => go({ kind: "quiz", id: m.id })} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-[15px] font-semibold text-encre hover:bg-encre/5" data-ouvrir-quiz={m.id}>
                          <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${(progress.scores[m.id] ?? 0) >= PASS ? "bg-sauge text-white" : "ring-1 ring-encre/30"}`}>?</span>
                          <span className="flex-1">Quiz du module</span>
                          <span className="text-xs font-normal text-encre/60">{progress.scores[m.id] !== undefined ? `${progress.scores[m.id]} %` : `${m.quiz.length} questions`}</span>
                        </button>
                      </li>
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-encre/15 bg-cuivre/15 p-5 sm:p-7" data-examen-carte>
            <div className="min-w-0 flex-1 basis-72">
              <h2 className="text-xl font-semibold text-encre">Examen final</h2>
              <p className="mt-1 text-encre/80">{progress.exam ? `Réussi avec ${progress.exam.score} %. Votre attestation est prête.` : examOpen(progress) ? "Tout est validé : l'examen vous attend." : "Il s'ouvre quand les dix modules sont validés : 30 questions du parcours et 10 cas pratiques."}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {progress.exam && <Link href="/attestation" className={btn.copper}>Voir mon attestation</Link>}
              <button type="button" disabled={!examOpen(progress)} className={progress.exam ? btn.ghost : btn.copper} onClick={() => go({ kind: "examen" })} data-ouvrir-examen>{progress.exam ? "Repasser l'examen" : "Passer l'examen"}</button>
            </div>
          </section>
        </div>
      )}

      {view.kind === "examen" && <Exam onQuit={() => go({ kind: "accueil" })} onPassed={(exam) => setProgress((p) => ({ ...p, exam: exam.score >= (p.exam?.score ?? 0) ? exam : p.exam }))} />}

      {view.kind === "lecon" && (() => {
        const i = LESSONS.findIndex((l) => l.id === view.id);
        const l = LESSONS[i];
        const m = MODULES.find((x) => x.lessons.includes(l))!;
        const last = m.lessons.at(-1) === l;
        return (
          <article className="mx-auto max-w-2xl" data-lecon-ouverte={l.id}>
            <button type="button" onClick={() => go({ kind: "accueil" })} className="text-sm font-semibold text-cuivre-800 hover:underline">← Tout le parcours</button>
            <p className="mt-5 text-sm text-encre/60">{m.title} · leçon {m.lessons.indexOf(l) + 1} sur {m.lessons.length} · {l.minutes} min</p>
            <h2 className="mt-1 mb-6 font-display text-3xl text-encre">{l.title}</h2>
            <Rich text={l.body} />
            {l.exercise && <Exercise key={l.id} {...l.exercise} />}
            {l.practice && (
              <div className="mt-8 rounded-2xl border border-encre/15 bg-white p-5">
                <h3 className="font-semibold text-encre">Dans Websolt</h3>
                <p className="mt-1 text-encre/80">{l.practice.text}</p>
                {l.practice.href.startsWith("/app/formation") ? <button type="button" className={`${btn.small} mt-3`} onClick={() => go({ kind: "situations" })}>{l.practice.label}</button> : <Link href={l.practice.href} className={`${btn.small} mt-3`}>{l.practice.label}</Link>}
              </div>
            )}
            <div className="mt-8 flex flex-wrap gap-3 border-t border-encre/10 pt-6">
              <button type="button" className={btn.copper} data-terminer onClick={() => { add({ done: [l.id] }); go(last ? { kind: "quiz", id: m.id } : { kind: "lecon", id: LESSONS[i + 1].id }); }}>{last ? "Terminer et passer au quiz" : "Terminer et continuer"}</button>
              {i > 0 && <button type="button" className={btn.ghost} onClick={() => go({ kind: "lecon", id: LESSONS[i - 1].id })}>Leçon précédente</button>}
            </div>
          </article>
        );
      })()}

      {view.kind === "quiz" && (() => {
        const i = MODULES.findIndex((m) => m.id === view.id);
        const m = MODULES[i];
        return (
          <div className="mx-auto max-w-2xl">
            <button type="button" onClick={() => go({ kind: "accueil" })} className="text-sm font-semibold text-cuivre-800 hover:underline">← Tout le parcours</button>
            <h2 className="mt-5 mb-5 font-display text-3xl text-encre">Quiz : {m.title}</h2>
            <div className="rounded-2xl border border-encre/10 bg-white p-5 sm:p-7"><Quiz key={m.id} questions={m.quiz} best={progress.scores[m.id]} onDone={(score) => add({ scores: { [m.id]: score } })} /></div>
            {MODULES[i + 1] && <button type="button" className={`${btn.ghost} mt-5`} onClick={() => go({ kind: "lecon", id: MODULES[i + 1].lessons[0].id })}>Module suivant : {MODULES[i + 1].title}</button>}
          </div>
        );
      })()}

      {view.kind === "situations" && (view.id ? (
        <div className="mx-auto max-w-2xl"><ScenePlay key={view.id} scene={SCENES.find((s) => s.id === view.id)!} onQuit={() => go({ kind: "situations" })} onDone={(score) => add({ scores: { [view.id!]: score } })} /></div>
      ) : (
        <div>
          <p className="max-w-2xl text-encre/70">Un commerçant fictif vous répond. Choisissez vos réponses : chacune est commentée.</p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {SCENES.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => go({ kind: "situations", id: s.id })} data-jouer={s.id} className="h-full w-full rounded-2xl border border-encre/10 bg-white p-5 text-left">
                  <span className="block text-lg font-semibold text-encre">{s.title}</span>
                  <span className="mt-1 block text-encre/65">{s.who}</span>
                  <span className="mt-3 block text-sm font-semibold text-cuivre-800">{progress.scores[s.id] !== undefined ? `Meilleur score : ${progress.scores[s.id]} %` : "Commencer"}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
