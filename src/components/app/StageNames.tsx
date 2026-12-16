"use client";

import { errorText } from "@/lib/errors";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveStageNames } from "@/app/actions";
import { btn, input, label } from "@/components/ui/styles";
import { STATUSES, type ProspectStatus } from "@/lib/types";
import { Modal } from "./CrmDialogs";
import { useStageLabels } from "./Stages";

/** Renommer les étapes du suivi : seul le nom change, les prospects restent à leur place. */
export function StageNamesButton() {
  const router = useRouter();
  const current = useStageLabels();
  const [open, setOpen] = useState(false);
  const [names, setNames] = useState(current);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" onClick={() => { setNames(current); setError(null); setOpen(true); }} className="rounded-full border border-encre/15 bg-white px-3 py-1.5 text-xs font-semibold text-encre/70 hover:text-encre" data-renommer>
        Renommer les étapes
      </button>
      {open && (
        <Modal title="Renommer les étapes" sub="Donnez à chaque étape le nom que vous utilisez. Les prospects ne bougent pas." onClose={() => setOpen(false)}>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              start(async () => {
                try {
                  await saveStageNames(names);
                  setOpen(false);
                  router.refresh();
                } catch (err) {
                  setError(errorText(err, "Enregistrement impossible."));
                }
              });
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {STATUSES.map((s) => (
                <label key={s.id} className="block">
                  <span className={label}>{s.label} <span className="font-normal normal-case opacity-60">— {s.hint.toLowerCase()}</span></span>
                  <input className={input} maxLength={24} value={names[s.id]} placeholder={s.label} onChange={(e) => setNames((n) => ({ ...n, [s.id as ProspectStatus]: e.target.value }))} />
                </label>
              ))}
            </div>
            {error && <p role="alert" className="text-sm text-alerte">{error}</p>}
            <div className="flex flex-wrap justify-between gap-2 pt-1">
              <button type="button" className={btn.ghost} onClick={() => setNames(Object.fromEntries(STATUSES.map((s) => [s.id, s.label])) as typeof names)}>Remettre les noms d&apos;origine</button>
              <button disabled={pending} className={btn.copper}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
