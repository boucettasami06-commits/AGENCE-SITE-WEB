"use server";

import { revalidatePath } from "next/cache";
import { requireFeature } from "@/lib/billing/server";
import {
  clashes, eventItems, minToTime, reminderItem, RDV_STATUSES, STATUS_LABEL, TASK_STATUSES, timeToMin, typeOf, validDay,
  type CalItem, type EventInput, type EventKind, type EventPriority, type EventStatus, type Repeat,
} from "@/lib/calendar";
import { cleanTargets } from "@/lib/calendar-stats";
import { NEXT_TYPES, NOTE_RESULT } from "@/lib/crm";
import { userError } from "@/lib/errors";
import { getRepo } from "@/lib/session";
import type { CallEntry } from "@/lib/types";

export interface EventForm {
  id?: string;
  kind: EventKind;
  type: string;
  title: string;
  description: string;
  day: string;
  endDay: string | null;
  time: string | null;
  durationMin: number;
  tz: string;
  place: string;
  link: string;
  assignedTo: string | null;
  participants: string;
  notes: string;
  private: boolean;
  priority: EventPriority;
  status: EventStatus;
  remindMin: number | null;
  repeat: Repeat;
  repeatUntil: string | null;
  prospectId: string | null;
  /** Marque posée à l'ouverture du formulaire : un double envoi ne crée qu'un événement. */
  submitKey?: string;
}

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const PRIORITIES: EventPriority[] = ["basse", "normale", "haute", "urgente"];
const REPEATS: Repeat[] = ["aucune", "jour", "semaine", "mois"];
const refresh = () => revalidatePath("/app", "layout");

async function context() {
  const { session, repo } = await getRepo();
  const team = await repo.getTeam();
  const me = team?.members.find((m) => m.userId === session.ownerId) ?? null;
  return { session, repo, team, author: me?.name ?? "Moi" };
}

/** Ajoute une ligne à l'historique de la fiche (planification, résultat d'un rendez-vous) sans toucher au reste. */
async function note(repo: Awaited<ReturnType<typeof getRepo>>["repo"], prospectId: string | null, author: string, message: string) {
  if (!prospectId) return;
  const p = await repo.getProspect(prospectId).catch(() => null);
  if (!p) return;
  const entry: CallEntry = { at: new Date().toISOString(), by: author, result: NOTE_RESULT, note: message.slice(0, 2000) };
  await repo.updateProspect(prospectId, { calls: [entry, ...p.calls].slice(0, 200) }).catch(() => undefined);
}

const frDay = (d: string) => d.split("-").reverse().join("/");

/**
 * Crée ou modifie un rendez-vous, une tâche ou une indisponibilité. Aucun jeton ni crédit CRM n'est consommé.
 * Renvoie les éléments qui chevauchent le créneau (l'enregistrement est fait : le conflit est signalé, pas bloquant).
 */
export async function saveEvent(form: EventForm): Promise<{ id: string; clash: string[] }> {
  const { session, repo, team, author } = await context();
  const type = typeOf(form.type);
  const kind: EventKind = type.id === form.type ? type.kind : form.kind === "tache" || form.kind === "indispo" ? form.kind : "rdv";
  if (kind !== "tache") await requireFeature(repo, session, "rdv");
  const title = text(form.title, 140);
  if (!title) throw userError("Donnez un titre.");
  if (!validDay(form.day)) throw userError("Choisissez la date.");
  const startMin = kind === "indispo" && form.endDay && form.endDay > form.day ? null : timeToMin(form.time);
  if (kind === "rdv" && startMin === null) throw userError("Indiquez l'heure de début.");
  const endDay = kind === "indispo" && validDay(form.endDay) && form.endDay > form.day ? form.endDay : null;
  const repeat: Repeat = REPEATS.includes(form.repeat) && !endDay ? form.repeat : "aucune";
  const repeatUntil = repeat !== "aucune" && validDay(form.repeatUntil) && form.repeatUntil >= form.day ? form.repeatUntil : null;
  const statuses = kind === "tache" ? TASK_STATUSES : RDV_STATUSES;
  const assignedTo = team ? (team.members.some((m) => m.userId === form.assignedTo) ? form.assignedTo : session.ownerId) : null;
  const prospectId = form.prospectId && (await repo.getProspect(form.prospectId).catch(() => null)) ? form.prospectId : null;
  const remindMin = form.remindMin === null || form.remindMin === undefined ? null : Math.min(43200, Math.max(0, Math.round(Number(form.remindMin)) || 0));
  const input: EventInput = {
    prospectId,
    siteId: null,
    kind,
    type: type.id === form.type ? type.id : kind === "tache" ? "tache" : kind === "indispo" ? "absence" : "autre",
    title,
    description: text(form.description, 4000),
    day: form.day,
    endDay,
    startMin,
    durationMin: Math.min(1440, Math.max(5, Math.round(Number(form.durationMin)) || 30)),
    tz: text(form.tz, 60) || "Europe/Paris",
    place: text(form.place, 200),
    link: /^https?:\/\//i.test(text(form.link, 400)) ? text(form.link, 400) : "",
    assignedTo,
    participants: text(form.participants, 600).split(/[,;\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 20),
    notes: text(form.notes, 4000),
    private: Boolean(form.private) && Boolean(team),
    priority: PRIORITIES.includes(form.priority) ? form.priority : "normale",
    status: statuses.includes(form.status) ? form.status : kind === "tache" ? "a_faire" : "prevu",
    remindMin: kind === "indispo" ? null : remindMin,
    repeat,
    repeatUntil,
  };

  let id = form.id ?? "";
  if (form.id) {
    const before = await repo.getEvent(form.id);
    if (!before) throw userError("Événement introuvable.");
    const moved = before.day !== input.day || before.startMin !== input.startMin;
    const saved = await repo.updateEvent(form.id, input);
    if (!saved) throw userError("Vous ne pouvez pas modifier cet événement : il appartient à un autre membre de l'équipe.");
    if (moved) await note(repo, prospectId, author, `${type.label} déplacé au ${frDay(input.day)}${startMin !== null ? ` à ${minToTime(startMin)}` : ""}`);
  } else {
    const created = await repo.createEvent({ ...input, sourceKey: form.submitKey ? `form:${text(form.submitKey, 80)}` : null });
    // Double envoi du même formulaire : l'événement existe déjà, rien n'est recréé.
    if (!created) {
      refresh();
      return { id: "", clash: [] };
    }
    id = created.id;
    await note(repo, prospectId, author, `${type.label} planifié le ${frDay(input.day)}${startMin !== null ? ` à ${minToTime(startMin)}` : ""}${input.place ? ` · ${input.place}` : ""}`);
  }
  refresh();

  // Conflits : mêmes personne et jour, créneaux qui se chevauchent (les éléments des trois sources comptent).
  let clash: string[] = [];
  if (kind === "rdv" && startMin !== null) {
    const day = await dayItems(repo, input.day);
    clash = clashes(day, { day: input.day, time: minToTime(startMin), durationMin: input.durationMin, assignedTo, ignoreId: id }).map((i) => `${i.time ? `${i.time} ` : ""}${i.title}`);
  }
  return { id, clash };
}

/** Événements et rappels d'un jour (les prochaines étapes des fiches sont comparées à l'écran, dans le calendrier). */
async function dayItems(repo: Awaited<ReturnType<typeof getRepo>>["repo"], day: string): Promise<CalItem[]> {
  const [events, reminders] = await Promise.all([repo.listEvents({ from: day, to: day }), repo.listReminders().catch(() => [])]);
  const none = () => null;
  return [
    ...events.flatMap((e) => eventItems(e, day, day, { nameOf: none, prospectName: none })),
    ...reminders.filter((r) => r.dueAt.slice(0, 10) === day && !r.done).map((r) => reminderItem(r, null, null)),
  ];
}

/**
 * Déplace un élément (glisser-déposer, report). L'original est modifié : l'événement, la prochaine étape de la fiche
 * prospect ou le rappel. Pour une série, seule l'occurrence déplacée change : elle est retirée de la série et
 * enregistrée à part, une seule fois.
 */
export async function moveItem(source: CalItem["source"], id: string, fromDay: string, day: string, time: string | null | undefined) {
  if (!validDay(day) || !validDay(fromDay)) throw userError("Date invalide.");
  const { repo, author } = await context();
  const min = time === undefined ? undefined : timeToMin(time);
  if (source === "prospect") {
    const p = await repo.getProspect(id);
    if (!p) throw userError("Prospect introuvable.");
    const nextTime = min === undefined ? p.nextTime : min === null ? null : minToTime(min);
    const entry: CallEntry = { at: new Date().toISOString(), by: author, result: NOTE_RESULT, note: `${p.nextType ?? "Relance"} déplacé au ${frDay(day)}${nextTime ? ` à ${nextTime}` : ""}` };
    await repo.updateProspect(id, { followUpDate: day, nextTime, nextType: p.nextType ?? (NEXT_TYPES[0] as string), calls: [entry, ...p.calls].slice(0, 200) });
  } else if (source === "reminder") {
    const r = (await repo.listReminders()).find((x) => x.id === id);
    if (!r) throw userError("Tâche introuvable.");
    const t = min === undefined ? r.dueAt.slice(11, 16) || "09:00" : min === null ? "09:00" : minToTime(min);
    await repo.updateReminder(id, { dueAt: `${day}T${t}` });
  } else {
    const e = await repo.getEvent(id);
    if (!e) throw userError("Événement introuvable.");
    const startMin = min === undefined ? e.startMin : min;
    if (e.repeat === "aucune") {
      const shift = e.endDay ? Math.round((Date.parse(`${day}T12:00:00`) - Date.parse(`${e.day}T12:00:00`)) / 864e5) : 0;
      const endDay = e.endDay ? new Date(Date.parse(`${e.endDay}T12:00:00`) + shift * 864e5).toISOString().slice(0, 10) : null;
      const saved = await repo.updateEvent(id, { day, startMin, endDay, ...(e.kind === "rdv" && e.status === "prevu" && (day !== e.day || startMin !== e.startMin) ? { status: "reporte" as const } : {}) });
      if (!saved) throw userError("Vous ne pouvez pas déplacer cet événement : il appartient à un autre membre de l'équipe.");
    } else {
      const saved = await repo.updateEvent(id, { skipped: [...new Set([...e.skipped, fromDay])] });
      if (!saved) throw userError("Vous ne pouvez pas déplacer cet événement : il appartient à un autre membre de l'équipe.");
      await repo.createEvent({
        prospectId: e.prospectId, siteId: e.siteId, kind: e.kind, type: e.type, title: e.title, description: e.description, day, endDay: null, startMin, durationMin: e.durationMin, tz: e.tz,
        place: e.place, link: e.link, assignedTo: e.assignedTo, participants: e.participants, notes: e.notes, private: e.private, priority: e.priority, status: e.kind === "tache" ? "a_faire" : "reporte",
        remindMin: e.remindMin, repeat: "aucune", repeatUntil: null, sourceKey: `serie:${e.id}:${fromDay}`,
      });
    }
    await note(repo, e.prospectId, author, `${typeOf(e.type).label} déplacé au ${frDay(day)}${startMin !== null ? ` à ${minToTime(startMin)}` : ""}`);
  }
  refresh();
}

/** Termine (ou rouvre) un élément. Pour une série, seule l'occurrence du jour est marquée. Le résultat va dans l'historique de la fiche. */
export async function setItemDone(source: CalItem["source"], id: string, day: string, done: boolean, result = "") {
  const { repo, author } = await context();
  if (source === "prospect") throw userError("Ouvrez la fiche pour enregistrer le résultat de cet appel ou de ce rendez-vous.");
  if (source === "reminder") {
    await repo.updateReminder(id, { done: Boolean(done) });
  } else {
    const e = await repo.getEvent(id);
    if (!e) throw userError("Événement introuvable.");
    const res = text(result, 2000);
    const patch =
      e.repeat === "aucune"
        ? { status: (done ? "termine" : e.kind === "tache" ? "a_faire" : "prevu") as EventStatus, result: done ? res : "" }
        : { doneDays: done ? [...new Set([...e.doneDays, day])] : e.doneDays.filter((d) => d !== day), ...(res ? { result: res } : {}) };
    const saved = await repo.updateEvent(id, patch);
    if (!saved) throw userError("Vous ne pouvez pas modifier cet événement : il appartient à un autre membre de l'équipe.");
    if (done) await note(repo, e.prospectId, author, `${typeOf(e.type).label} terminé${res ? ` : ${res}` : ""}`);
  }
  refresh();
}

export async function setEventStatus(id: string, status: EventStatus) {
  const { repo, author } = await context();
  const e = await repo.getEvent(id);
  if (!e) throw userError("Événement introuvable.");
  if (!(e.kind === "tache" ? TASK_STATUSES : RDV_STATUSES).includes(status)) throw userError("Statut inconnu.");
  const saved = await repo.updateEvent(id, { status });
  if (!saved) throw userError("Vous ne pouvez pas modifier cet événement : il appartient à un autre membre de l'équipe.");
  if (status !== e.status && ["annule", "manque", "termine"].includes(status)) await note(repo, e.prospectId, author, `${typeOf(e.type).label} : ${STATUS_LABEL[status].toLowerCase()}`);
  refresh();
}

/** Supprime un élément ; pour une série, « une seule fois » retire seulement l'occurrence du jour. */
export async function removeItem(source: CalItem["source"], id: string, day: string, whole: boolean) {
  const { repo } = await context();
  if (source === "reminder") await repo.deleteReminder(id);
  else if (source === "prospect") await repo.updateProspect(id, { followUpDate: null, nextType: null, nextTime: null, nextPlace: null });
  else {
    const e = await repo.getEvent(id);
    if (!e) return;
    if (e.repeat !== "aucune" && !whole) {
      const saved = await repo.updateEvent(id, { skipped: [...new Set([...e.skipped, day])] });
      if (!saved) throw userError("Vous ne pouvez pas supprimer cet événement : il appartient à un autre membre de l'équipe.");
    } else {
      await repo.deleteEvent(id);
      if (await repo.getEvent(id)) throw userError("Vous ne pouvez pas supprimer cet événement : il appartient à un autre membre de l'équipe.");
    }
  }
  refresh();
}

export async function loadEvent(id: string) {
  const { repo } = await context();
  return repo.getEvent(id);
}

/** Prospects et clients dont le nom contient le texte (pour rattacher un événement à une fiche). */
export async function findProspects(query: string): Promise<{ id: string; name: string; sub: string }[]> {
  const norm = (v: string | null | undefined) => (v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const q = norm(text(query, 60));
  if (q.length < 2) return [];
  const { repo } = await getRepo();
  const page = await repo
    .pageProspects({ status: null, q: text(query, 60), city: "", activity: "", site: null, demo: null, priority: null, member: null, ids: null, sort: "nom", dir: "asc", page: 1, size: 8 })
    .catch(() => null);
  const rows: { id: string; name: string; city?: string | null; activity?: string | null }[] = page ? page.rows : (await repo.listProspects()).filter((p) => norm(p.name).includes(q)).slice(0, 8);
  return rows.map((p) => ({ id: p.id, name: p.name, sub: [p.activity, p.city].filter(Boolean).join(" · ") }));
}

/** Change la durée d'un événement (poignée en bas du bloc, dans les vues avec horaires). */
export async function resizeEvent(id: string, durationMin: number) {
  const { repo } = await context();
  const saved = await repo.updateEvent(id, { durationMin: Math.min(1440, Math.max(15, Math.round(Number(durationMin) / 15) * 15 || 30)) });
  if (!saved) throw userError("Vous ne pouvez pas modifier cet événement : il appartient à un autre membre de l'équipe.");
  refresh();
}

/** Enregistre les objectifs d'activité de l'utilisateur (par jour, semaine et mois). */
export async function saveActivityGoals(input: unknown) {
  const { session, repo } = await getRepo();
  await requireFeature(repo, session, "business_plan");
  await repo.saveActivityGoals(cleanTargets(input));
  revalidatePath("/app/objectifs");
}
