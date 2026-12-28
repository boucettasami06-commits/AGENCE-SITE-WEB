"use client";

import { useState } from "react";
import { btn, input } from "@/components/ui/styles";
import { Rich } from "./Rich";

/** Exercice écrit : on rédige d'abord, puis on compare au corrigé. La réponse reste dans la page, elle n'est pas enregistrée. */
export function Exercise({ task, answer }: { task: string; answer: string }) {
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  return (
    <section className="mt-8 rounded-2xl border border-encre/15 bg-white p-5" data-exercice>
      <h3 className="text-lg font-semibold text-encre">Exercice</h3>
      <p className="mt-2 leading-relaxed text-encre/85">{task}</p>
      <label className="mt-4 block"><span className="sr-only">Votre réponse</span><textarea rows={5} className={`${input} text-[16px]`} value={text} maxLength={3000} onChange={(e) => setText(e.target.value)} placeholder="Écrivez votre réponse avant de lire le corrigé" /></label>
      {shown ? (
        <div className="mt-5 border-t border-encre/10 pt-5" data-corrige><h4 className="mb-3 font-semibold text-encre">Corrigé</h4><Rich text={answer} /></div>
      ) : (
        <button type="button" className={`${btn.ghost} mt-3`} onClick={() => setShown(true)} data-voir-corrige>{text.trim().length > 20 ? "Comparer au corrigé" : "Voir le corrigé"}</button>
      )}
    </section>
  );
}
