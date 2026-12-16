"use client";

import { errorText } from "@/lib/errors";
import { useStages } from "./Stages";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { addProspect, addRemark, logCall, planNext } from "@/app/actions";
import { btn, input, label } from "@/components/ui/styles";
import { CALL_RESULTS, NEXT_TYPES, PRIORITIES, workDay } from "@/lib/crm";
import { type Priority, type Prospect, type ProspectStatus } from "@/lib/types";

export function Modal({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Fermer" className="absolute inset-0 cursor-default bg-encre/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-encre">{title}</h2>
            {sub && <p className="mt-0.5 text-sm text-encre/60">{sub}</p>}
          </div>
          <button onClick={onClose} aria-label="Fermer" className="rounded-full px-2 text-2xl leading-none text-encre/50 hover:text-encre">×</button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

const TONE = {
  muted: "border-encre/15 text-encre/70",
  warn: "border-cuivre/40 text-cuivre-800",
  ok: "border-sauge/40 text-sauge",
  bad: "border-alerte/30 text-alerte",
} as const;

function Foot({ onClose, busy, text }: { onClose: () => void; busy: boolean; text: string }) {
  return (
    <div className="mt-5 flex justify-end gap-2">
      <button type="button" onClick={onClose} className={btn.ghost}>Annuler</button>
      <button className={btn.primary} disabled={busy}>{busy ? "Enregistrement…" : text}</button>
    </div>
  );
}

function NextFields({
  type,
  date,
  time,
  place,
  set,
}: {
  type: string;
  date: string;
  time: string;
  place: string;
  set: (k: "type" | "date" | "time" | "place", v: string) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <span className={label}>Prochaine étape</span>
        <select className={input} value={type} onChange={(e) => set("type", e.target.value)}>
          {NEXT_TYPES.map((t) => <option key={t}>{t}</option>)}
          <option value="">Aucune</option>
        </select>
      </label>
      {type && (
        <>
          <label className="block">
            <span className={label}>Date</span>
            <input className={input} type="date" value={date} onChange={(e) => set("date", e.target.value)} />
          </label>
          <label className="block">
            <span className={label}>Heure (facultatif)</span>
            <input className={input} type="time" value={time} onChange={(e) => set("time", e.target.value)} />
          </label>
          <label className="block">
            <span className={label}>Lieu ou lien</span>
            <input className={input} value={place} onChange={(e) => set("place", e.target.value)} placeholder="Au salon, visio…" />
          </label>
        </>
      )}
    </div>
  );
}

/** Enregistrer un appel : résultat, notes, prochaine étape et nouvelle étape du suivi. */
export function CallDialog({ p, onClose, onSaved, initial }: { p: Prospect; onClose: () => void; onSaved: (p: Prospect) => void; initial?: string }) {
  const STATUSES = useStages();
  const [res, setRes] = useState("");
  const [note, setNote] = useState("");
  const [next, setNext] = useState({ type: "Rappel", date: workDay(1), time: "", place: "" });
  const [status, setStatus] = useState<ProspectStatus>(p.status);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const pick = (v: string) => {
    setRes(v);
    const r = CALL_RESULTS.find((x) => x.v === v);
    if (!r) return;
    setStatus(r.status ? r.status(p.status) : p.status);
    setNext((n) => ({
      type: r.next ?? "",
      date: r.days ? workDay(r.days) : n.date,
      time: r.next === "RDV sur place" ? "14:00" : "",
      place: r.next === "RDV sur place" && !n.place ? [p.address, p.city].filter(Boolean).join(", ") : n.place,
    }));
  };

  // Résultat choisi avant d'ouvrir la fenêtre (page Appels).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initial) pick(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!res) return setErr("Choisissez comment s'est passé l'appel.");
    if (next.type && !next.date) return setErr("Indiquez la date de la prochaine étape.");
    setBusy(true);
    try {
      onSaved(await logCall(p.id, { result: res, note, status, next: next.type ? { ...next, time: next.time || null } : null }));
      onClose();
    } catch (e2) {
      setErr(errorText(e2, "Enregistrement impossible."));
      setBusy(false);
    }
  };

  return (
    <Modal title="Enregistrer un appel" sub={[p.name, p.contactName, p.phone].filter(Boolean).join(" · ")} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className={label}>Comment ça s&apos;est passé</span>
          <div className="flex flex-wrap gap-2">
            {CALL_RESULTS.map((r) => (
              <button
                type="button"
                key={r.v}
                aria-pressed={res === r.v}
                onClick={() => pick(r.v)}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${res === r.v ? "border-encre bg-encre text-ivoire" : `bg-white hover:border-encre/50 ${TONE[r.tone]}`}`}
              >
                {r.v}
              </button>
            ))}
          </div>
        </div>
        <label className="block">
          <span className={label}>Notes</span>
          <textarea className={input} rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ce qu'il a dit, ses objections, ce qui l'intéresse…" />
        </label>
        <NextFields {...next} set={(k, v) => setNext((n) => ({ ...n, [k]: v }))} />
        <label className="block">
          <span className={label}>Nouvelle étape du suivi</span>
          <select className={input} value={status} onChange={(e) => setStatus(e.target.value as ProspectStatus)}>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
        {err && <p className="text-sm font-semibold text-alerte">{err}</p>}
        <Foot onClose={onClose} busy={busy} text="Enregistrer l'appel" />
      </form>
    </Modal>
  );
}

export function RemarkDialog({ p, onClose, onSaved }: { p: Prospect; onClose: () => void; onSaved: (p: Prospect) => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return setErr("Écrivez la remarque.");
    setBusy(true);
    try {
      onSaved(await addRemark(p.id, note));
      onClose();
    } catch (e2) {
      setErr(errorText(e2, "Enregistrement impossible."));
      setBusy(false);
    }
  };
  return (
    <Modal title="Ajouter une remarque" sub={p.name} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <textarea className={input} rows={4} autoFocus value={note} onChange={(e) => setNote(e.target.value)} placeholder="Passé devant le commerce, le gérant revient lundi…" />
        <p className="text-xs text-encre/50">La remarque s&apos;ajoute à l&apos;historique. Elle ne change ni le statut ni la prochaine étape.</p>
        {err && <p className="text-sm font-semibold text-alerte">{err}</p>}
        <Foot onClose={onClose} busy={busy} text="Ajouter" />
      </form>
    </Modal>
  );
}

export function PlanDialog({ p, onClose, onSaved }: { p: Prospect; onClose: () => void; onSaved: (p: Prospect) => void }) {
  const [next, setNext] = useState({
    type: p.nextType && (NEXT_TYPES as readonly string[]).includes(p.nextType) ? p.nextType : "RDV sur place",
    date: p.followUpDate ?? workDay(2),
    time: p.nextTime ?? "14:00",
    place: p.nextPlace ?? [p.address, p.city].filter(Boolean).join(", "),
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next.type && !next.date) return setErr("Indiquez la date.");
    setBusy(true);
    try {
      onSaved(await planNext(p.id, next.type ? { ...next, time: next.time || null } : null));
      onClose();
    } catch (e2) {
      setErr(errorText(e2, "Enregistrement impossible."));
      setBusy(false);
    }
  };
  return (
    <Modal title="Planifier un RDV ou une relance" sub={p.name} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <NextFields {...next} set={(k, v) => setNext((n) => ({ ...n, [k]: v }))} />
        <p className="text-xs text-encre/50">La prochaine étape apparaît dans la liste des prospects ; le jour venu, elle passe en tête.</p>
        {err && <p className="text-sm font-semibold text-alerte">{err}</p>}
        <Foot onClose={onClose} busy={busy} text="Planifier" />
      </form>
    </Modal>
  );
}

export function AddProspectDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [f, setF] = useState({ name: "", activity: "", city: "", address: "", postalCode: "", phone: "", contactName: "", email: "", priority: "moyenne" as Priority, notes: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr("Le nom du commerce est obligatoire.");
    setBusy(true);
    try {
      const { id } = await addProspect(f);
      router.push(`/app/prospects/${id}`);
    } catch (e2) {
      setErr(errorText(e2, "Ajout impossible."));
      setBusy(false);
    }
  };
  const field = (k: keyof typeof f, text: string, placeholder = "") => (
    <label className="block">
      <span className={label}>{text}</span>
      <input className={input} value={f[k]} onChange={set(k)} placeholder={placeholder} />
    </label>
  );
  return (
    <Modal title="Ajouter un prospect" sub="Un commerce trouvé sur le terrain ou recommandé." onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <label className="block">
          <span className={label}>Nom du commerce</span>
          <input className={input} value={f.name} onChange={set("name")} autoFocus />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          {field("activity", "Métier", "Barbier, pizzeria, plombier…")}
          {field("city", "Ville")}
          {field("phone", "Téléphone")}
          {field("contactName", "Contact", "Nom du gérant")}
          {field("email", "E-mail", "Pour lui envoyer le devis")}
          {field("address", "Adresse")}
          {field("postalCode", "Code postal")}
        </div>
        <label className="block">
          <span className={label}>Priorité</span>
          <select className={input} value={f.priority} onChange={set("priority")}>
            {PRIORITIES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={label}>Notes</span>
          <textarea className={input} rows={3} value={f.notes} onChange={set("notes")} />
        </label>
        {err && <p className="text-sm font-semibold text-alerte">{err}</p>}
        <Foot onClose={onClose} busy={busy} text="Ajouter le prospect" />
      </form>
    </Modal>
  );
}
