"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { saveTrainingProgress } from "@/app/training-actions";
import { btn } from "@/components/ui/styles";
import { LESSONS, mergeProgress, moduleDone, MODULES, PASS, percent, SCENES, type TrainingProgress } from "@/lib/formation";
import { Quiz, ScenePlay } from "./Quiz";
import { Rich } from "./Rich";

type View = { kind: "accueil" } | { kind: "lecon"; id: string } | { kind: "quiz"; id: string } | { kind: "situations"; id?: string };
const EMPTY: TrainingProgress = { done: [], scores: {} };

/** Formation : parcours, leçon, quiz et mises en situation sur une seule page. L'avancement est enregistré sur le compte. */
export function Training({ initial, start }: { initial: TrainingProgress; start?: "situations" }) {
  const [view, setView] = useState<View>(start ? { kind: "situations" } : { kind: "accueil" });
  const [progress, setProgress] = useState(initial);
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
          <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-encre/10 bg-white p-5 sm:p-6">
            <div className="min-w-0 flex-1 basis-72">
              <p className="font-semibold text-encre"><span className="font-display text-3xl tabular-nums" data-avancement={pct}>{pct} %</span> <span className="text-encre/60">du parcours · {progress.done.length} leçons sur {LESSONS.length}</span></p>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-encre/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avancement"><div className="h-full rounded-full bg-cuivre transition-[width] duration-500" style={{ width: `${pct}%` }} /></div>
            </div>
            {next ? <button type="button" className={btn.copper} onClick={() => go({ kind: "lecon", id: next.id })} data-continuer>{progress.done.length ? "Continuer" : "Commencer"} : {next.title}</button> : <p className="font-semibold text-encre">Toutes les leçons sont lues.</p>}
          </section>
          <ol className="grid gap-4 lg:grid-cols-2">
            {MODULES.map((m, i) => {
              const read = m.lessons.filter((l) => progress.done.includes(l.id)).length;
              const ok = moduleDone(m, progress);
              return (
                <li key={m.id} className="rounded-2xl border border-encre/10 bg-white p-5" data-module={m.id}>
                  <div className="flex items-start gap-4">
                    <span aria-hidden className="text-3xl leading-none">{m.icon}</span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-semibold text-encre">{i + 1}. {m.title}</h2>
                      <p className="mt-0.5 text-sm text-encre/65">{m.about}</p>
                    </div>
                    <span className={`shrink-0 text-sm font-semibold tabular-nums ${ok ? "text-sauge" : "text-encre/55"}`}>{ok ? "Validé ✓" : `${read}/${m.lessons.length}`}</span>
                  </div>
                  <ul className="mt-4 space-y-0.5">
                    {m.lessons.map((l) => (
                      <li key={l.id}>
                        <button type="button" onClick={() => go({ kind: "lecon", id: l.id })} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-[15px] text-encre/85 hover:bg-encre/5" data-lecon={l.id}>
                          <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${progress.done.includes(l.id) ? "bg-sauge text-white" : "ring-1 ring-encre/30"}`}>{progress.done.includes(l.id) ? "✓" : ""}</span>
                          <span className="min-w-0 flex-1">{l.title}{progress.done.includes(l.id) && <span className="sr-only"> (lue)</span>}</span>
                          <span className="shrink-0 text-xs text-encre/50">{l.minutes} min</span>
                        </button>
                      </li>
                    ))}
                    <li>
                      <button type="button" onClick={() => go({ kind: "quiz", id: m.id })} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-[15px] font-semibold text-encre hover:bg-encre/5" data-ouvrir-quiz={m.id}>
                        <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${(progress.scores[m.id] ?? 0) >= PASS ? "bg-sauge text-white" : "ring-1 ring-encre/30"}`}>?</span>
                        <span className="flex-1">Quiz du module</span>
                        <span className="text-xs font-normal text-encre/50">{progress.scores[m.id] !== undefined ? `${progress.scores[m.id]} %` : `${m.quiz.length} questions`}</span>
                      </button>
                    </li>
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>
      )}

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
            {l.practice && (
              <div className="mt-8 rounded-2xl border border-encre/15 bg-white p-5">
                <h3 className="font-semibold text-encre">À vous de jouer</h3>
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
