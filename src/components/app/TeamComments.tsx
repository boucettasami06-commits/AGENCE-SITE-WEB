"use client";

import { errorText } from "@/lib/errors";
import { useState, useTransition } from "react";
import { addRemark } from "@/app/actions";
import { btn, card } from "@/components/ui/styles";
import { NOTE_RESULT } from "@/lib/crm";
import type { Prospect } from "@/lib/types";

/** Commentaires de l'équipe sur un commerce : chacun écrit, tout le monde lit, avec le nom et la date. */
export function TeamComments({ p, onSaved }: { p: Prospect; onSaved: (p: Prospect) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const comments = p.calls.filter((c) => c.result === NOTE_RESULT);
  const send = () => {
    if (!text.trim()) return;
    setError(null);
    start(async () => {
      try {
        onSaved(await addRemark(p.id, text));
        setText("");
      } catch (e) {
        setError(errorText(e, "Envoi impossible."));
      }
    });
  };
  return (
    <section className={`${card} pt-4`} data-commentaires>
      <h2 className="text-2xl font-semibold tracking-[-0.03em] text-encre">Commentaires de l&apos;équipe</h2>
      <div className="mt-3 flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
          }}
          rows={2}
          maxLength={2000}
          aria-label="Écrire un commentaire"
          placeholder="Une info utile pour l'équipe : ce que le gérant a dit, quand le rappeler, à qui s'adresser…"
          className="min-h-16 flex-1 rounded-xl border border-encre/15 px-3 py-2 text-sm outline-none focus:border-cuivre"
        />
        <button type="button" disabled={pending || !text.trim()} onClick={send} className={btn.copper}>{pending ? "Envoi…" : "Publier"}</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-alerte">{error}</p>}
      {comments.length === 0 ? (
        <p className="mt-3 text-sm text-encre/55">Aucun commentaire pour l&apos;instant.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {comments.map((c, i) => (
            <li key={`${c.at}-${i}`} className="flex gap-3 text-sm">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-encre text-xs font-bold text-ivoire uppercase">{(c.by || "?").slice(0, 1)}</span>
              <div className="min-w-0">
                <p className="text-xs text-encre/50">
                  <strong className="font-semibold text-encre">{c.by || "Quelqu'un"}</strong> · {new Date(c.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </p>
                <p className="mt-0.5 whitespace-pre-wrap text-encre/85">{c.note}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
