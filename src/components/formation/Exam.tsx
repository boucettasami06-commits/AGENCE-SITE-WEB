"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { startExam, submitExam } from "@/app/training-actions";
import { btn, input, label } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";
import type { ExamQuestion, ExamResult } from "@/lib/formation/exam";
import { EXAM_PASS, EXAM_SIZE, type ExamPass } from "@/lib/formation/types";

/** Examen final : sujet tiré et corrigé par le serveur, réponses modifiables jusqu'à la remise de la copie. */
export function Exam({ onQuit, onPassed }: { onQuit: () => void; onPassed: (e: ExamPass) => void }) {
  const [name, setName] = useState("");
  const [sheet, setSheet] = useState<ExamQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [at, setAt] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const begin = () => start(async () => {
    setError(null);
    try { setSheet(await startExam()); setAnswers({}); setAt(0); setResult(null); } catch (e) { setError(errorText(e)); }
  });
  const hand = () => start(async () => {
    setError(null);
    try {
      const r = await submitExam(answers, name);
      setResult(r);
      if (r.passed) onPassed({ score: r.score, at: new Date().toISOString(), name });
    } catch (e) { setError(errorText(e)); }
  });
  const given = Object.keys(answers).length;
  const q = sheet?.[at];

  return (
    <div className="mx-auto max-w-2xl" data-examen>
      <button type="button" onClick={onQuit} className="text-sm font-semibold text-cuivre-800 hover:underline">← Tout le parcours</button>
      <h2 className="mt-5 mb-5 font-display text-3xl text-encre">Examen final</h2>
      {error && <p role="alert" className="mb-4 rounded-xl bg-alerte/10 px-4 py-3 text-alerte">{error}</p>}
      {!sheet && (
        <div className="space-y-5 rounded-2xl border border-encre/10 bg-white p-5 sm:p-7">
          <p className="text-encre/85">{EXAM_SIZE} questions : trois par module et dix cas pratiques. Il faut {EXAM_PASS} % de bonnes réponses. Vous pouvez revenir en arrière avant de rendre votre copie, et repasser l&apos;examen avec un nouveau sujet.</p>
          <label className="block"><span className={label}>Prénom et nom, pour l&apos;attestation</span><input className={input} value={name} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} /></label>
          <button type="button" className={btn.copper} disabled={busy || name.trim().length < 2} onClick={begin} data-commencer-examen>{busy ? "Préparation…" : "Commencer"}</button>
        </div>
      )}
      {q && !result && (
        <div className="space-y-5 rounded-2xl border border-encre/10 bg-white p-5 sm:p-7" data-question={at}>
          <p className="flex justify-between gap-3 text-sm text-encre/65"><span>Question {at + 1} sur {sheet!.length}</span><span>{q.module}</span></p>
          <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-encre/10"><div className="h-full rounded-full bg-cuivre transition-[width]" style={{ width: `${(100 * given) / sheet!.length}%` }} /></div>
          <h3 className="text-xl font-semibold text-encre">{q.q}</h3>
          <div className="space-y-2" role="radiogroup" aria-label="Réponses">
            {q.choices.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={answers[q.id] === c} onClick={() => setAnswers({ ...answers, [q.id]: c })} className={`block w-full rounded-xl border px-4 py-3 text-left text-[15px] text-encre transition ${answers[q.id] === c ? "border-cuivre bg-cuivre/20" : "border-encre/15 hover:border-encre/40 hover:bg-encre/5"}`}>{c}</button>
            ))}
          </div>
          <div className="flex flex-wrap justify-between gap-3">
            <button type="button" className={btn.ghost} disabled={at === 0} onClick={() => setAt(at - 1)}>Précédente</button>
            {at + 1 < sheet!.length ? <button type="button" className={btn.primary} onClick={() => setAt(at + 1)} data-suivante>Suivante</button> : <button type="button" className={btn.copper} disabled={busy || given < sheet!.length} onClick={hand} data-rendre>{busy ? "Correction…" : "Rendre ma copie"}</button>}
          </div>
          {at + 1 === sheet!.length && given < sheet!.length && (
            <p className="text-sm text-encre/75">Il reste {sheet!.length - given} question{sheet!.length - given > 1 ? "s" : ""} sans réponse. <button type="button" className="font-semibold underline underline-offset-4" onClick={() => setAt(sheet!.findIndex((x) => !answers[x.id]))}>Y aller</button></p>
          )}
        </div>
      )}
      {result && (
        <div className="space-y-6 rounded-2xl border border-encre/10 bg-white p-5 sm:p-7" data-examen-score={result.score}>
          <div className="text-center"><p className="font-display text-6xl text-encre tabular-nums">{result.score} %</p><p className="mt-2 text-lg text-encre/85">{result.passed ? "Examen réussi. Félicitations !" : `Il faut ${EXAM_PASS} %. Reprenez les modules les plus fragiles, puis tentez un nouveau sujet.`}</p></div>
          <ul className="space-y-2">
            {result.review.map((r) => <li key={r.id} className="flex items-center justify-between gap-3 border-b border-encre/10 pb-2 text-encre/85"><span>{r.title}</span><span className={`font-semibold tabular-nums ${r.right === r.total ? "text-sauge" : "text-encre"}`}>{r.right}/{r.total}</span></li>)}
          </ul>
          <div className="flex flex-wrap gap-3">
            {result.passed && <Link href="/attestation" className={btn.copper}>Voir mon attestation</Link>}
            <button type="button" className={btn.ghost} disabled={busy} onClick={begin}>Nouveau sujet</button>
          </div>
        </div>
      )}
    </div>
  );
}
