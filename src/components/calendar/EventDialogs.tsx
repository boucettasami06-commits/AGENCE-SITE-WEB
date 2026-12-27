"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { findProspects, loadEvent, moveItem, removeItem, saveEvent, setItemDone, type EventForm } from "@/app/calendar-actions";
import { Modal } from "@/components/app/CrmDialogs";
import { btn, input, label } from "@/components/ui/styles";
import {
  catOf, EVENT_TYPES, fmtDuration, fmtTime, isoDay, minToTime, PRIORITY_LABEL, RDV_STATUSES, REMIND_OPTIONS, REPEAT_LABEL, STATUS_LABEL, TASK_STATUSES, typeOf,
  type CalItem, type EventKind, type EventPriority, type EventStatus, type Repeat,
} from "@/lib/calendar";
import { errorText } from "@/lib/errors";
import { plain, rankSuggestions } from "@/lib/suggest";

export interface Member {
  id: string;
  name: string;
}

/** Ce qu'on sait à l'ouverture du formulaire : un type, une date, un prospect… ou l'identifiant d'un événement à modifier. */
export interface Draft {
  id?: string;
  type?: string;
  title?: string;
  day?: string;
  time?: string | null;
  durationMin?: number;
  prospect?: { id: string; name: string } | null;
  assignedTo?: string | null;
}

const OPEN = "ws:evenement";
const ITEM = "ws:element";
/** Ouvre le formulaire de création ou de modification, depuis n'importe quel écran de l'application. */
export const openEvent = (draft: Draft) => window.dispatchEvent(new CustomEvent(OPEN, { detail: draft }));
/** Ouvre le détail d'un élément du calendrier (terminer, déplacer, modifier, supprimer). */
export const openItem = (item: CalItem) => window.dispatchEvent(new CustomEvent(ITEM, { detail: item }));

const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240, 480];
const blank = (d: Draft, me: string | null): EventForm => {
  const t = typeOf(d.type ?? "rdv_client");
  const now = new Date();
  const next = Math.min(23 * 60, Math.ceil((now.getHours() * 60 + now.getMinutes() + 15) / 30) * 30);
  return {
    kind: t.kind,
    type: t.id,
    title: d.title ?? "",
    description: "",
    day: d.day ?? isoDay(now),
    endDay: null,
    time: d.time === undefined ? (t.kind === "rdv" ? minToTime(d.day && d.day !== isoDay(now) ? 9 * 60 : next) : null) : d.time,
    durationMin: d.durationMin ?? (t.cat === "appel" ? 15 : t.kind === "tache" ? 15 : 60),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Paris",
    place: "",
    link: "",
    assignedTo: d.assignedTo ?? me,
    participants: "",
    notes: "",
    private: false,
    priority: "normale",
    status: t.kind === "tache" ? "a_faire" : "prevu",
    remindMin: t.kind === "rdv" ? 30 : null,
    repeat: "aucune",
    repeatUntil: null,
    prospectId: d.prospect?.id ?? null,
    submitKey: crypto.randomUUID(),
  };
};

/** À monter une fois dans l'application : affiche le formulaire, le détail et la clôture d'un élément. */
export function EventDialogHost({ members, meId, calendar = true }: { members: Member[]; meId: string | null; /** L'offre comprend les rendez-vous : sinon seules les tâches et relances sont proposées. */ calendar?: boolean }) {
  const [form, setForm] = useState<{ value: EventForm; prospect: { id: string; name: string } | null } | null>(null);
  const [item, setItem] = useState<CalItem | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const onOpen = async (e: Event) => {
      const d = (e as CustomEvent<Draft>).detail;
      setError("");
      setItem(null);
      if (!d.id) return setForm({ value: blank(d, members.length ? meId : null), prospect: d.prospect ?? null });
      try {
        const ev = await loadEvent(d.id);
        if (!ev) return setError("Cet événement n'existe plus.");
        setForm({
          value: {
            id: ev.id, kind: ev.kind, type: ev.type, title: ev.title, description: ev.description, day: ev.day, endDay: ev.endDay, time: ev.startMin === null ? null : minToTime(ev.startMin),
            durationMin: ev.durationMin, tz: ev.tz, place: ev.place, link: ev.link, assignedTo: ev.assignedTo, participants: ev.participants.join(", "), notes: ev.notes, private: ev.private,
            priority: ev.priority, status: ev.status, remindMin: ev.remindMin, repeat: ev.repeat, repeatUntil: ev.repeatUntil, prospectId: ev.prospectId,
          },
          prospect: ev.prospectId && d.prospect ? d.prospect : ev.prospectId ? { id: ev.prospectId, name: "Fiche liée" } : null,
        });
      } catch (err) {
        setError(errorText(err));
      }
    };
    const onItem = (e: Event) => {
      setError("");
      setForm(null);
      setItem((e as CustomEvent<CalItem>).detail);
    };
    window.addEventListener(OPEN, onOpen);
    window.addEventListener(ITEM, onItem);
    return () => {
      window.removeEventListener(OPEN, onOpen);
      window.removeEventListener(ITEM, onItem);
    };
  }, [members.length, meId]);

  // Les actions revalident l'espace de travail : la page affichée se met à jour avec leur réponse.
  const done = () => {
    setForm(null);
    setItem(null);
  };
  return (
    <>
      {error && !form && !item && (
        <Modal title="Calendrier" onClose={() => setError("")}>
          <p className="text-sm text-alerte">{error}</p>
        </Modal>
      )}
      {form && <EventFormModal key={form.value.id ?? form.value.submitKey} initial={form.value} prospect={form.prospect} members={members} calendar={calendar} onClose={() => setForm(null)} onSaved={done} />}
      {item && <ItemModal item={item} onClose={() => setItem(null)} onChanged={done} />}
    </>
  );
}

function EventFormModal({ initial, prospect: firstProspect, members, calendar, onClose, onSaved }: { initial: EventForm; prospect: { id: string; name: string } | null; members: Member[]; calendar: boolean; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState(initial);
  const [prospect, setProspect] = useState(firstProspect);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [clash, setClash] = useState<string[] | null>(null);
  const [more, setMore] = useState(Boolean(initial.id));
  const set = <K extends keyof EventForm>(k: K, v: EventForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const t = typeOf(f.type);
  const kind: EventKind = t.kind;
  const statuses = kind === "tache" ? TASK_STATUSES : RDV_STATUSES;
  const customRemind = f.remindMin !== null && !REMIND_OPTIONS.some((o) => o.min === f.remindMin);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await saveEvent({ ...f, kind, prospectId: prospect?.id ?? null });
      if (res.clash.length) setClash(res.clash);
      else onSaved();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  if (clash) {
    return (
      <Modal title="Enregistré, avec un conflit d'horaire" onClose={onSaved}>
        <p className="text-sm text-encre/80" data-conflit>Ce créneau chevauche déjà :</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-encre">{clash.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="mt-3 text-sm text-encre/60">L&apos;événement est enregistré. Vous pouvez le déplacer depuis le calendrier.</p>
        <div className="mt-5 flex justify-end"><button type="button" className={btn.primary} onClick={onSaved}>Compris</button></div>
      </Modal>
    );
  }

  return (
    <Modal title={f.id ? "Modifier" : kind === "tache" ? "Nouvelle tâche" : kind === "indispo" ? "Nouvelle indisponibilité" : "Nouvel événement"} sub="Aucun jeton ni crédit CRM n'est consommé." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" data-formulaire-evenement>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Type</span>
            <select className={input} value={f.type} onChange={(e) => { const n = typeOf(e.target.value); setF((x) => ({ ...x, type: n.id, kind: n.kind, status: n.kind === "tache" ? "a_faire" : "prevu", time: n.kind === "rdv" ? x.time ?? "09:00" : x.time, remindMin: n.kind === "indispo" ? null : x.remindMin })); }} name="type">
              {calendar && <optgroup label="Rendez-vous">{EVENT_TYPES.filter((x) => x.kind === "rdv").map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</optgroup>}
              <optgroup label="Tâches">{EVENT_TYPES.filter((x) => x.kind === "tache").map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</optgroup>
              {calendar && <optgroup label="Indisponibilités">{EVENT_TYPES.filter((x) => x.kind === "indispo").map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</optgroup>}
            </select>
          </label>
          <label className="block">
            <span className={label}>Titre</span>
            <input className={input} name="title" value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={140} required placeholder={kind === "tache" ? "Envoyer le devis" : kind === "indispo" ? "Congés" : "Présentation du site"} autoFocus />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className={label}>{kind === "indispo" ? "Du" : kind === "tache" ? "Échéance" : "Date"}</span>
            <input type="date" className={input} name="day" value={f.day} onChange={(e) => set("day", e.target.value)} required />
          </label>
          {kind === "indispo" && (
            <label className="block">
              <span className={label}>Au (facultatif)</span>
              <input type="date" className={input} name="endDay" value={f.endDay ?? ""} min={f.day} onChange={(e) => set("endDay", e.target.value || null)} />
            </label>
          )}
          {!(kind === "indispo" && f.endDay && f.endDay > f.day) && (
            <label className="block">
              <span className={label}>{kind === "rdv" ? "Heure de début" : "Heure (facultative)"}</span>
              <input type="time" className={input} name="time" value={f.time ?? ""} onChange={(e) => set("time", e.target.value || null)} required={kind === "rdv"} step={300} />
            </label>
          )}
          {kind !== "indispo" || f.time ? (
            <label className="block">
              <span className={label}>Durée</span>
              <select className={input} name="duration" value={f.durationMin} onChange={(e) => set("durationMin", Number(e.target.value))}>
                {[...new Set([...DURATIONS, f.durationMin])].sort((a, b) => a - b).map((d) => <option key={d} value={d}>{fmtDuration(d)}</option>)}
              </select>
            </label>
          ) : null}
        </div>
        {kind !== "indispo" && <ProspectPicker value={prospect} onChange={setProspect} />}
        {members.length > 1 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className={label}>Responsable</span>
              <select className={input} name="assignedTo" value={f.assignedTo ?? ""} onChange={(e) => set("assignedTo", e.target.value || null)}>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            <label className="flex items-end gap-2 pb-2.5 text-sm text-encre/80">
              <input type="checkbox" name="private" checked={f.private} onChange={(e) => set("private", e.target.checked)} />
              Privé : visible seulement de moi et du responsable
            </label>
          </div>
        )}
        {kind === "rdv" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block"><span className={label}>Lieu</span><input className={input} name="place" value={f.place} onChange={(e) => set("place", e.target.value)} maxLength={200} placeholder="Adresse, « chez le client »…" /></label>
            <label className="block"><span className={label}>Lien de visioconférence</span><input className={input} name="link" type="url" value={f.link} onChange={(e) => set("link", e.target.value)} maxLength={400} placeholder="https://…" /></label>
          </div>
        )}
        {kind !== "indispo" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className={label}>Rappel</span>
              <select className={input} name="remind" value={f.remindMin === null ? "" : customRemind ? "autre" : String(f.remindMin)} onChange={(e) => set("remindMin", e.target.value === "" ? null : e.target.value === "autre" ? 120 : Number(e.target.value))}>
                <option value="">Aucun rappel</option>
                <option value="0">À l&apos;heure prévue</option>
                {REMIND_OPTIONS.map((o) => <option key={o.min} value={o.min}>{o.label}</option>)}
                <option value="autre">Autre délai…</option>
              </select>
              {customRemind && <span className="mt-2 flex items-center gap-2 text-sm text-encre/70"><input type="number" min={1} max={43200} className={`${input} w-28`} value={f.remindMin ?? 0} onChange={(e) => set("remindMin", Number(e.target.value))} aria-label="Minutes avant" /> minutes avant</span>}
            </label>
            <label className="block">
              <span className={label}>Priorité</span>
              <select className={input} name="priority" value={f.priority} onChange={(e) => set("priority", e.target.value as EventPriority)}>
                {(Object.keys(PRIORITY_LABEL) as EventPriority[]).map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
              </select>
            </label>
          </div>
        )}
        <button type="button" className="text-sm font-semibold text-cuivre-800 underline" onClick={() => setMore((m) => !m)} aria-expanded={more}>{more ? "Moins d'options" : "Plus d'options : répétition, statut, participants, notes"}</button>
        {more && (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              {!(kind === "indispo" && f.endDay) && (
                <label className="block">
                  <span className={label}>Répétition</span>
                  <select className={input} name="repeat" value={f.repeat} onChange={(e) => set("repeat", e.target.value as Repeat)}>
                    {(Object.keys(REPEAT_LABEL) as Repeat[]).map((r) => <option key={r} value={r}>{REPEAT_LABEL[r]}</option>)}
                  </select>
                </label>
              )}
              {f.repeat !== "aucune" && <label className="block"><span className={label}>Jusqu&apos;au (facultatif)</span><input type="date" className={input} name="repeatUntil" min={f.day} value={f.repeatUntil ?? ""} onChange={(e) => set("repeatUntil", e.target.value || null)} /></label>}
              {kind !== "indispo" && (
                <label className="block">
                  <span className={label}>Statut</span>
                  <select className={input} name="status" value={statuses.includes(f.status) ? f.status : statuses[0]} onChange={(e) => set("status", e.target.value as EventStatus)}>
                    {statuses.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                  </select>
                </label>
              )}
            </div>
            {kind === "rdv" && <label className="block"><span className={label}>Participants (séparés par une virgule)</span><input className={input} name="participants" value={f.participants} onChange={(e) => set("participants", e.target.value)} maxLength={600} /></label>}
            <label className="block"><span className={label}>Description</span><textarea className={input} name="description" rows={2} value={f.description} onChange={(e) => set("description", e.target.value)} maxLength={4000} /></label>
            <label className="block"><span className={label}>Notes privées</span><textarea className={input} name="notes" rows={2} value={f.notes} onChange={(e) => set("notes", e.target.value)} maxLength={4000} /></label>
          </div>
        )}
        {error && <p role="alert" className="rounded-xl bg-alerte/10 px-3 py-2 text-sm text-alerte">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btn.ghost}>Annuler</button>
          <button className={btn.primary} disabled={busy} data-enregistrer-evenement>{busy ? "Enregistrement…" : "Enregistrer"}</button>
        </div>
      </form>
    </Modal>
  );
}

/** Le nom, avec les lettres tapées soulignées là où elles se trouvent (accents ignorés). */
function Marked({ text, q }: { text: string; q: string }) {
  const at = plain(text).indexOf(plain(q).trim());
  // Sans accents, chaque lettre garde sa place : la position trouvée vaut pour le texte d'origine.
  if (at < 0 || !q.trim() || plain(text).length !== text.length) return <>{text}</>;
  const end = at + plain(q).trim().length;
  return <>{text.slice(0, at)}<mark className="bg-transparent text-inherit underline decoration-2 underline-offset-4">{text.slice(at, end)}</mark>{text.slice(end)}</>;
}

/** Rattache l'événement à une fiche du CRM : suggestions dès la première lettre, cherchées par le serveur. */
function ProspectPicker({ value, onChange }: { value: { id: string; name: string } | null; onChange: (v: { id: string; name: string } | null) => void }) {
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string; hits: { id: string; name: string; sub: string }[] } | null>(null);
  const [active, setActive] = useState(0);
  const seq = useRef(0);
  const typed = q.trim();
  useEffect(() => {
    const n = ++seq.current;
    if (!typed) return;
    const timer = setTimeout(() => findProspects(typed).then((hits) => n === seq.current && (setFound({ q: typed, hits }), setActive(0))).catch(() => undefined), 140);
    return () => clearTimeout(timer);
  }, [typed]);
  // Pendant que la réponse arrive, la liste précédente reste affichée, resserrée aux noms qui correspondent encore.
  const shown = !typed || !found ? [] : found.q === typed ? found.hits : rankSuggestions(found.hits, typed, 10);
  const pick = (h: { id: string; name: string }) => { onChange({ id: h.id, name: h.name }); setQ(""); setFound(null); };
  // Sur téléphone, le clavier couvre le bas de l'écran : le champ remonte en haut pour laisser voir les suggestions.
  const box = useRef<HTMLLabelElement>(null);
  const open = shown.length > 0;
  useEffect(() => {
    if (open && window.innerWidth < 700) box.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [open]);
  if (value) {
    return (
      <div>
        <span className={label}>Prospect ou client</span>
        <p className="flex items-center justify-between gap-3 rounded-xl border border-encre/15 px-3.5 py-2.5 text-sm text-encre" data-prospect-lie>
          <Link href={`/app/prospects/${value.id}`} className="font-semibold hover:underline">{value.name}</Link>
          <button type="button" className="text-xs text-encre/60 underline" onClick={() => onChange(null)}>Retirer</button>
        </p>
      </div>
    );
  }
  return (
    <label className="relative block scroll-mt-3" ref={box}>
      <span className={label}>Prospect ou client (facultatif)</span>
      <input
        className={input}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (!shown.length) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a + (e.key === "ArrowDown" ? 1 : shown.length - 1)) % shown.length); }
          else if (e.key === "Enter") { e.preventDefault(); pick(shown[Math.min(active, shown.length - 1)]); }
          else if (e.key === "Escape") { e.stopPropagation(); setQ(""); }
        }}
        placeholder="Tapez les premières lettres du nom"
        name="prospect"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        role="combobox"
        aria-expanded={shown.length > 0}
        aria-controls="prospects-trouves"
        aria-autocomplete="list"
      />
      {shown.length > 0 && (
        <ul id="prospects-trouves" role="listbox" className="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border border-encre/25 p-1 shadow-2xl" style={{ backgroundColor: "#10173a" }} data-prospects-trouves>
          {shown.map((h, k) => (
            <li key={h.id} role="option" aria-selected={k === active}>
              <button type="button" className={`block min-h-11 w-full rounded-lg px-3 py-2 text-left text-sm text-encre hover:bg-encre/5 ${k === active ? "bg-encre/5" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(h)}>
                <span className="font-semibold"><Marked text={h.name} q={typed} /></span>
                {h.sub && <span className="block text-xs text-encre/55">{h.sub}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {typed && found?.q === typed && shown.length === 0 && <p className="mt-1 text-xs text-encre/60" data-prospects-aucun>Aucune fiche du CRM ne correspond à « {typed} ».</p>}
    </label>
  );
}

/** Détail d'un élément : terminer (avec le résultat et la suite à donner), déplacer, modifier, supprimer. */
function ItemModal({ item, onClose, onChanged }: { item: CalItem; onClose: () => void; onChanged: () => void }) {
  const [mode, setMode] = useState<"detail" | "terminer" | "deplacer">("detail");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [day, setDay] = useState(item.day);
  const [time, setTime] = useState(item.time ?? "");
  const cat = catOf(item.cat);
  const run = async (fn: () => Promise<unknown>, after?: () => void) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      onChanged();
      after?.();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const follow = () => openEvent({ type: item.cat === "appel" ? "suivi" : "relance", day: undefined, prospect: item.prospectId && item.prospectName ? { id: item.prospectId, name: item.prospectName } : null, title: item.prospectName ? `Suite : ${item.prospectName}` : "" });
  const when = `${new Date(`${item.day}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}${item.time ? ` à ${fmtTime(item.time)} · ${fmtDuration(item.durationMin)}` : ""}`;
  const closed = item.done || ["termine", "annule", "manque"].includes(item.status);

  return (
    <Modal title={item.title} sub={when} onClose={onClose}>
      <div data-detail-element={item.source}>
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className={`rounded-full border px-2.5 py-1 ${cat.chip}`}>{item.typeLabel}</span>
          <span className="rounded-full bg-encre/10 px-2.5 py-1 text-encre">{STATUS_LABEL[item.status]}</span>
          {item.priority !== "normale" && <span className="rounded-full bg-encre/10 px-2.5 py-1 text-encre">Priorité {PRIORITY_LABEL[item.priority].toLowerCase()}</span>}
          {item.repeat !== "aucune" && <span className="rounded-full bg-encre/10 px-2.5 py-1 text-encre">{REPEAT_LABEL[item.repeat]}</span>}
        </p>
        <dl className="mt-3 space-y-1.5 text-sm text-encre/80">
          {item.prospectId && <div><dt className="inline text-encre/55">Fiche : </dt><dd className="inline"><Link href={`/app/prospects/${item.prospectId}`} className="font-semibold text-encre underline" onClick={onClose} data-ouvrir-fiche>{item.prospectName ?? "Ouvrir la fiche"}</Link></dd></div>}
          {item.who && <div><dt className="inline text-encre/55">Responsable : </dt><dd className="inline">{item.who}</dd></div>}
          {item.place && <div><dt className="inline text-encre/55">Lieu : </dt><dd className="inline">{item.place}</dd></div>}
          {item.link && <div><dt className="inline text-encre/55">Visio : </dt><dd className="inline"><a href={item.link} target="_blank" rel="noreferrer" className="underline">{item.link}</a></dd></div>}
          {item.notes && <div><dt className="inline text-encre/55">Notes : </dt><dd className="inline whitespace-pre-line">{item.notes}</dd></div>}
        </dl>

        {mode === "terminer" && (
          <div className="mt-4 space-y-3">
            <label className="block"><span className={label}>Résultat et notes (facultatif)</span><textarea className={input} rows={3} value={result} onChange={(e) => setResult(e.target.value)} maxLength={2000} placeholder="Ce qui a été dit, ce qui a été décidé…" autoFocus /></label>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className={btn.ghost} disabled={busy} onClick={() => run(() => setItemDone(item.source, item.id, item.day, true, result))} data-terminer-seul>Terminer</button>
              <button type="button" className={btn.primary} disabled={busy} onClick={() => run(() => setItemDone(item.source, item.id, item.day, true, result), follow)} data-terminer-suite>Terminer et planifier la suite</button>
            </div>
          </div>
        )}
        {mode === "deplacer" && (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className={label}>Nouvelle date</span><input type="date" className={input} value={day} onChange={(e) => setDay(e.target.value)} /></label>
              <label className="block"><span className={label}>Heure</span><input type="time" className={input} value={time} onChange={(e) => setTime(e.target.value)} step={300} /></label>
            </div>
            <div className="flex justify-end"><button type="button" className={btn.primary} disabled={busy || !day} onClick={() => run(() => moveItem(item.source, item.id, item.day, day, time || null))} data-confirmer-deplacement>Déplacer</button></div>
          </div>
        )}
        {error && <p role="alert" className="mt-3 rounded-xl bg-alerte/10 px-3 py-2 text-sm text-alerte">{error}</p>}

        {mode === "detail" && (
          <div className="mt-5 flex flex-wrap gap-2">
            {item.source === "prospect" ? (
              <Link href={`/app/prospects/${item.id}`} className={btn.primary} onClick={onClose}>Ouvrir la fiche et enregistrer le résultat</Link>
            ) : closed ? (
              item.done && <button type="button" className={btn.ghost} disabled={busy} onClick={() => run(() => setItemDone(item.source, item.id, item.day, false))}>Rouvrir</button>
            ) : (
              <button type="button" className={btn.primary} onClick={() => (item.kind === "tache" && !item.prospectId ? run(() => setItemDone(item.source, item.id, item.day, true)) : setMode("terminer"))} disabled={busy} data-terminer>Terminer</button>
            )}
            {item.kind !== "indispo" && !closed && <button type="button" className={btn.ghost} onClick={() => setMode("deplacer")} data-deplacer>Déplacer</button>}
            {item.source === "event" && <button type="button" className={btn.ghost} onClick={() => openEvent({ id: item.id, prospect: item.prospectId && item.prospectName ? { id: item.prospectId, name: item.prospectName } : null })} data-modifier>Modifier</button>}
            {item.repeat !== "aucune" ? (
              <>
                <button type="button" className={btn.ghost} disabled={busy} onClick={() => run(() => removeItem(item.source, item.id, item.day, false))}>Supprimer cette fois</button>
                <button type="button" className={btn.ghost} disabled={busy} onClick={() => run(() => removeItem(item.source, item.id, item.day, true))}>Supprimer la série</button>
              </>
            ) : (
              <button type="button" className={btn.ghost} disabled={busy} onClick={() => run(() => removeItem(item.source, item.id, item.day, true))} data-supprimer>{item.source === "prospect" ? "Retirer cette étape" : "Supprimer"}</button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
