"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveScriptText } from "@/app/studio-actions";
import { btn, input } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";
import { fill, type Vars } from "@/lib/studio/text";
import type { Line, Rebuttal } from "@/lib/studio/types";

const WHO = { p: "Prospecteur", c: "Commerce", j: "Jeu, action" } as const;

/** Script complet : les deux voix, les indications de jeu et les réponses de secours. */
export function FullScript({ lines, objections, vars, manager }: { lines: Line[]; objections: Rebuttal[]; vars: Vars; manager: string }) {
  const [only, setOnly] = useState<"tout" | "c" | "j">("tout");
  const shown = lines.filter((l) => only === "tout" || (only === "c" ? l.who === "c" : l.who === "j" || l.play));
  return (
    <div data-script-complet>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Afficher">
        {([["tout", "Tout le dialogue"], ["c", "Réponses du prospect"], ["j", "Indications de jeu"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={only === k} onClick={() => setOnly(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${only === k ? "bg-encre text-ivoire" : "text-encre/80 ring-1 ring-encre/20"}`}>{l}</button>)}
      </div>
      <ol className="mx-auto max-w-3xl space-y-3">
        {shown.map((l, i) => l.who === "j" ? <li key={i} className="px-2 py-1 text-center text-[15px] text-encre/70" data-qui="j">{fill(l.text, vars)}</li> : (
          <li key={i} className={`flex ${l.who === "p" ? "justify-end" : ""}`} data-qui={l.who}>
            <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-encre ${l.who === "p" ? "rounded-br-sm bg-cuivre/25" : "rounded-bl-sm bg-encre/10"}`}>
              <p className="text-xs font-semibold text-encre/65">{l.who === "p" ? vars.prospecteur : manager}</p>
              <p className="mt-0.5 text-[16px] leading-relaxed">{fill(l.text, vars)}</p>
              {l.play && <p className="mt-1.5 border-t border-encre/15 pt-1.5 text-sm text-encre/70">{l.play}</p>}
            </div>
          </li>
        ))}
        {!shown.length && <li className="text-encre/65">Aucune réplique pour l&apos;instant. Ajoutez-les dans « Répliques ».</li>}
      </ol>
      {objections.length > 0 && only === "tout" && (
        <section className="mx-auto mt-8 max-w-3xl"><h3 className="text-lg font-semibold text-encre">Objections et réponses possibles</h3>
          <dl className="mt-3 space-y-4">{objections.map((o, i) => <div key={i}><dt className="font-semibold text-encre">« {o.objection} »</dt><dd className="mt-1 text-encre/85">{o.reply}</dd></div>)}</dl>
        </section>
      )}
    </div>
  );
}

/** Éditeur des répliques et des objections. */
export function LinesEditor({ id, lines: l0, objections: o0 }: { id: string; lines: Line[]; objections: Rebuttal[] }) {
  const router = useRouter();
  const [lines, setLines] = useState(l0);
  const [obj, setObj] = useState(o0);
  const [state, setState] = useState<{ dirty: boolean; text: string | null; bad?: boolean }>({ dirty: false, text: null });
  const [busy, go] = useTransition();
  const touch = (l: Line[]) => { setLines(l); setState({ dirty: true, text: null }); };
  const touchO = (o: Rebuttal[]) => { setObj(o); setState({ dirty: true, text: null }); };
  const put = (i: number, x: Partial<Line>) => touch(lines.map((l, k) => (k === i ? { ...l, ...x } : l)));
  const move = (i: number, d: -1 | 1) => { const n = [...lines]; [n[i], n[i + d]] = [n[i + d], n[i]]; touch(n); };
  const add = (i: number) => touch([...lines.slice(0, i), { who: lines[i - 1]?.who === "p" ? "c" : "p", text: "" }, ...lines.slice(i)]);
  const save = () => go(async () => {
    try { await saveScriptText(id, lines, obj); setState({ dirty: false, text: "Enregistré" }); router.refresh(); } catch (e) { setState({ dirty: true, text: errorText(e), bad: true }); }
  });
  return (
    <div className="space-y-6" data-repliques>
      <p className="text-encre/75">Écrivez <code className="text-encre">{"{contact}"}</code>, <code className="text-encre">{"{nom_gerant}"}</code>, <code className="text-encre">{"{etablissement}"}</code>, <code className="text-encre">{"{ville}"}</code> et <code className="text-encre">{"{prospecteur}"}</code> au lieu des noms : ils suivront la fiche de l&apos;établissement.</p>
      <ol className="space-y-3">
        {lines.map((l, i) => (
          <li key={i} className="grid gap-2 rounded-xl border border-encre/10 bg-white p-3 sm:grid-cols-[9rem_1fr_auto]">
            <select aria-label={`Qui parle, réplique ${i + 1}`} className={input} value={l.who} onChange={(e) => put(i, { who: e.target.value as Line["who"] })}>{Object.entries(WHO).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
            <div className="space-y-2">
              <textarea aria-label={`Texte, réplique ${i + 1}`} rows={2} className={`${input} text-[16px]`} value={l.text} onChange={(e) => put(i, { text: e.target.value })} />
              {l.who !== "j" && <input aria-label={`Jeu, réplique ${i + 1}`} className={input} value={l.play ?? ""} placeholder="Indication de jeu (facultatif)" onChange={(e) => put(i, { play: e.target.value })} />}
            </div>
            <div className="flex gap-1.5 sm:flex-col">
              <button type="button" className={btn.small} aria-label="Monter" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button type="button" className={btn.small} aria-label="Descendre" disabled={i === lines.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button type="button" className={btn.small} onClick={() => add(i + 1)}>Insérer</button>
              <button type="button" className={btn.small} onClick={() => touch(lines.filter((_, k) => k !== i))}>Retirer</button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className={btn.ghost} onClick={() => add(lines.length)} data-ajouter-replique>Ajouter une réplique</button>
      <section>
        <h3 className="text-lg font-semibold text-encre">Objections</h3>
        <ul className="mt-3 space-y-3">{obj.map((o, i) => (
          <li key={i} className="grid gap-2 rounded-xl border border-encre/10 bg-white p-3 sm:grid-cols-[1fr_1.6fr_auto]">
            <input aria-label={`Objection ${i + 1}`} className={input} value={o.objection} placeholder="Ce qu'il dit" onChange={(e) => touchO(obj.map((x, k) => (k === i ? { ...x, objection: e.target.value } : x)))} />
            <textarea aria-label={`Réponse ${i + 1}`} rows={2} className={input} value={o.reply} placeholder="Ce que vous répondez" onChange={(e) => touchO(obj.map((x, k) => (k === i ? { ...x, reply: e.target.value } : x)))} />
            <button type="button" className={btn.small} onClick={() => touchO(obj.filter((_, k) => k !== i))}>Retirer</button>
          </li>))}</ul>
        <button type="button" className={`${btn.ghost} mt-3`} onClick={() => touchO([...obj, { objection: "", reply: "" }])}>Ajouter une objection</button>
      </section>
      <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-3 rounded-2xl p-3 ring-1 ring-encre/20 [background:#0d1430]">
        <button type="button" className={btn.copper} disabled={busy || !state.dirty} onClick={save} data-enregistrer-repliques>{busy ? "Enregistrement…" : "Enregistrer les répliques"}</button>
        {state.text && <p role={state.bad ? "alert" : "status"} className={state.bad ? "text-alerte" : "text-sauge"}>{state.text}</p>}
      </div>
    </div>
  );
}
