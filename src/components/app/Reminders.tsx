"use client";

import { errorText } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addReminder, removeReminder, setReminderDone } from "@/app/actions";
import { Modal } from "@/components/app/CrmDialogs";
import { btn, input, label } from "@/components/ui/styles";
import { fmtDue, REMINDER_TYPES } from "@/lib/crm-auto";
import type { Reminder, TeamMember } from "@/lib/types";

const pad = (n: number) => String(n).padStart(2, "0");
const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T09:00`;
};
const nowLocal = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };

export interface ProspectRef {
  id: string;
  name: string;
}

export function ReminderDialog({ prospects, prospectId, members, meId, onClose }: { prospects: ProspectRef[]; prospectId?: string; members: TeamMember[] | null; meId: string; onClose: () => void }) {
  const router = useRouter();
  const [f, setF] = useState({ prospectId: prospectId ?? "", type: REMINDER_TYPES[0], title: REMINDER_TYPES[0], dueAt: inDays(1), assignedTo: members ? meId : "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return setErr("Écrivez ce qu'il faut faire.");
    setBusy(true);
    try {
      await addReminder({ ...f, prospectId: f.prospectId || null, assignedTo: f.assignedTo || null });
      router.refresh();
      onClose();
    } catch (e2) {
      setErr(errorText(e2, "Enregistrement impossible."));
      setBusy(false);
    }
  };
  return (
    <Modal title="Nouveau rappel" sub={prospects.find((p) => p.id === f.prospectId)?.name ?? "Pour vous ou quelqu'un de l'équipe"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={label}>À faire</span>
            <select className={input} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value, title: !f.title || REMINDER_TYPES.includes(f.title) ? (e.target.value === "Autre" ? "" : e.target.value) : f.title })}>
              {REMINDER_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="block">
            <span className={label}>Commerce (facultatif)</span>
            <select className={input} value={f.prospectId} onChange={(e) => setF({ ...f, prospectId: e.target.value })}>
              <option value="">Aucun</option>
              {prospects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        </div>
        <label className="block">
          <span className={label}>Intitulé</span>
          <input className={input} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Ce qu'il faut faire" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Quand</span>
            <input className={input} type="datetime-local" value={f.dueAt} onChange={(e) => setF({ ...f, dueAt: e.target.value })} />
          </label>
          {members && (
            <label className="block">
              <span className={label}>Qui</span>
              <select className={input} value={f.assignedTo} onChange={(e) => setF({ ...f, assignedTo: e.target.value })}>
                {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
              </select>
            </label>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {([["Demain", 1], ["Dans 3 jours", 3], ["Dans 1 semaine", 7]] as const).map(([t, n]) => (
            <button type="button" key={t} onClick={() => setF({ ...f, dueAt: inDays(n) })} className={btn.small}>{t}</button>
          ))}
        </div>
        <label className="block">
          <span className={label}>Notes</span>
          <textarea className={input} rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
        </label>
        {err && <p className="text-sm font-semibold text-alerte">{err}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btn.ghost}>Annuler</button>
          <button className={btn.primary} disabled={busy}>{busy ? "Enregistrement…" : "Créer le rappel"}</button>
        </div>
      </form>
    </Modal>
  );
}

/** Liste de rappels à cocher, avec le bouton pour en créer un. */
export function ReminderList({
  reminders,
  prospects,
  members,
  meId,
  prospectId,
  empty = "Aucun rappel.",
}: {
  reminders: Reminder[];
  prospects: ProspectRef[];
  members: TeamMember[] | null;
  meId: string;
  /** Rappels d'un seul commerce : le commerce est prérempli à la création. */
  prospectId?: string;
  empty?: string;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [hidden, setHidden] = useState<string[]>([]);
  const [, start] = useTransition();
  const now = nowLocal();
  const act = (id: string, fn: () => Promise<void>) => {
    setHidden((h) => [...h, id]);
    start(async () => {
      await fn();
      router.refresh();
    });
  };
  const shown = reminders.filter((r) => !hidden.includes(r.id));
  return (
    <div data-reminders>
      {shown.length ? (
        <ul>
          {shown.map((r) => {
            const p = prospects.find((x) => x.id === r.prospectId);
            const late = !r.done && r.dueAt < now;
            return (
              <li key={r.id} className="flex items-start gap-3 border-b border-encre/5 py-2.5 last:border-0">
                <input type="checkbox" aria-label={`Marquer « ${r.title} » comme fait`} checked={r.done} onChange={() => act(r.id, () => setReminderDone(r.id, !r.done))} className="mt-1 size-4 accent-[#4a85f2]" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold text-encre">{r.title}</p>
                  <p className={`text-xs ${late ? "font-semibold text-alerte" : "text-encre/55"}`}>
                    {late && "En retard · "}{fmtDue(r.dueAt)}
                    {p && !prospectId && <> · <Link href={`/app/prospects/${p.id}`} className="underline">{p.name}</Link></>}
                    {members && r.assignedTo && ` · ${members.find((m) => m.userId === r.assignedTo)?.name ?? ""}`}
                    {r.autoKey && " · automatique"}
                  </p>
                </div>
                <button aria-label={`Supprimer le rappel « ${r.title} »`} onClick={() => act(r.id, () => removeReminder(r.id))} className="px-1 text-lg leading-none text-encre/35 hover:text-alerte">×</button>
              </li>
            );
          })}
        </ul>
      ) : <p className="py-2 text-sm text-encre/55">{empty}</p>}
      <button onClick={() => setAdding(true)} className={`${btn.small} mt-3`}>+ Nouveau rappel</button>
      {adding && <ReminderDialog prospects={prospects} prospectId={prospectId} members={members} meId={meId} onClose={() => setAdding(false)} />}
    </div>
  );
}
