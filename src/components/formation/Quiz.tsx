"use client";

import { useMemo, useState } from "react";
import { btn } from "@/components/ui/styles";
import { mix } from "@/lib/formation/mix";
import { PASS, type Question, type Scene } from "@/lib/formation/types";

const choiceCls = "block w-full rounded-xl border px-4 py-3 text-left text-[15px] transition";

/** Quiz d'un module : une question à la fois, réponse expliquée aussitôt, score à la fin. */
export function Quiz({ questions, best, onDone }: { questions: Question[]; best?: number; onDone: (score: number) => void }) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [run, setRun] = useState(0);
  // Ordre des réponses tiré au sort à chaque passage : la bonne ne se devine pas à sa place.
  const orders = useMemo(() => questions.map((q) => mix(q.choices.map((_, i) => i), run)), [questions, run]);
  const total = questions.length;
  if (at >= total) {
    const score = Math.round((100 * right) / total);
    return (
      <div className="space-y-4 text-center" data-quiz-resultat={score}>
        <p className="font-display text-5xl text-encre tabular-nums">{score} %</p>
        <p className="text-encre/75">{score >= PASS ? "Quiz réussi." : `Il faut ${PASS} % pour valider le module. Relisez les leçons, puis recommencez.`}</p>
        <button type="button" className={btn.ghost} onClick={() => { setAt(0); setPicked(null); setRight(0); setRun(run + 1); }}>Recommencer</button>
      </div>
    );
  }
  const q = questions[at];
  const order = orders[at];
  return (
    <div className="space-y-4" data-quiz={at}>
      <p className="flex justify-between text-sm text-encre/60"><span>Question {at + 1} sur {total}</span>{best !== undefined && <span>Meilleur score : {best} %</span>}</p>
      <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-encre/10"><div className="h-full rounded-full bg-cuivre transition-[width] duration-300" style={{ width: `${(100 * at) / total}%` }} /></div>
      <h3 className="text-xl font-semibold text-encre">{q.q}</h3>
      <div className="space-y-2">
        {order.map((i) => {
          const shown = picked !== null;
          const tone = !shown ? "border-encre/15 text-encre hover:border-encre/40 hover:bg-encre/5" : i === q.good ? "border-sauge/60 bg-sauge/15 text-encre" : i === picked ? "border-alerte/50 bg-alerte/10 text-encre" : "border-encre/10 text-encre/50";
          return (
            <button key={i} type="button" disabled={shown} data-bonne={i === q.good || undefined} className={`${choiceCls} ${tone}`} onClick={() => { setPicked(i); if (i === q.good) setRight(right + 1); }}>
              {shown && i === q.good && <span className="mr-2 font-bold text-sauge">✓<span className="sr-only"> Bonne réponse : </span></span>}{q.choices[i]}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="space-y-4" aria-live="polite">
          <p className="text-encre/85"><strong className="text-encre">{picked === q.good ? "Exact. " : "Pas tout à fait. "}</strong>{q.why}</p>
          <button type="button" className={btn.primary} data-suite onClick={() => { if (at + 1 === total) onDone(Math.round((100 * right) / total)); setAt(at + 1); setPicked(null); }}>{at + 1 === total ? "Voir mon score" : "Question suivante"}</button>
        </div>
      )}
    </div>
  );
}

/** Mise en situation : le prospect parle, on choisit sa réponse, chaque choix est commenté. */
export function ScenePlay({ scene, onDone, onQuit }: { scene: Scene; onDone: (score: number) => void; onQuit: () => void }) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [points, setPoints] = useState(0);
  const max = scene.steps.length * 2;
  const end = at >= scene.steps.length;
  const step = scene.steps[at];
  return (
    <div className="space-y-5" data-situation={scene.id}>
      <button type="button" onClick={onQuit} className="text-sm font-semibold text-cuivre-800 hover:underline">← Toutes les situations</button>
      <div><h2 className="font-display text-2xl text-encre">{scene.title}</h2><p className="text-encre/65">{scene.who}</p></div>
      {end ? (
        <div className="space-y-4" data-situation-score={Math.round((100 * points) / max)}>
          <p className="font-display text-4xl text-encre tabular-nums">{Math.round((100 * points) / max)} %</p>
          <p className="text-encre/80">{points === max ? "Vous avez écouté, questionné et fixé une suite à chaque fois." : points >= max * 0.6 ? "Bon échange. Relisez les réponses commentées pour gagner en précision." : "Le prospect s'est refermé. Reprenez en posant plus de questions et en promettant moins."}</p>
          <button type="button" className={btn.ghost} onClick={() => { setAt(0); setPicked(null); setPoints(0); }}>Rejouer</button>
        </div>
      ) : (
        <>
          <p className="max-w-2xl rounded-2xl rounded-bl-sm bg-encre/10 px-5 py-4 text-lg text-encre">« {step.says} »</p>
          <div className="space-y-2">
            {step.choices.map((_, k) => (k + at) % step.choices.length).map((i) => {
              const c = step.choices[i];
              const shown = picked !== null;
              const tone = !shown ? "border-encre/15 text-encre hover:border-encre/40 hover:bg-encre/5" : c.points === 2 ? "border-sauge/60 bg-sauge/15 text-encre" : i === picked ? "border-alerte/50 bg-alerte/10 text-encre" : "border-encre/10 text-encre/60";
              return (
                <button key={i} type="button" disabled={shown} data-points={c.points} className={`${choiceCls} ${tone}`} onClick={() => { setPicked(i); setPoints(points + c.points); }}>
                  {shown && c.points === 2 && <span className="mr-2 font-bold text-sauge">✓<span className="sr-only"> Meilleure réponse : </span></span>}{c.text}
                  {shown && <span className="mt-1.5 block text-sm text-encre/70">{c.note}</span>}
                </button>
              );
            })}
          </div>
          {picked !== null && <button type="button" className={btn.primary} data-suite onClick={() => { if (at + 1 === scene.steps.length) onDone(Math.round((100 * points) / max)); setAt(at + 1); setPicked(null); }}>Continuer</button>}
        </>
      )}
    </div>
  );
}
