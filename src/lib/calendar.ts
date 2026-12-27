/**
 * Calendrier : règles pures (aucun accès aux données), partagées par le serveur, les écrans et les tests.
 * Trois sources sont réunies sans être recopiées : les événements du calendrier, la prochaine étape de chaque
 * prospect et les rappels existants. Chaque élément garde sa source : le modifier ici modifie l'original.
 */

export type EventKind = "rdv" | "tache" | "indispo";
export type EventStatus = "prevu" | "confirme" | "en_cours" | "termine" | "annule" | "manque" | "reporte" | "a_faire";
export type EventPriority = "basse" | "normale" | "haute" | "urgente";
export type Repeat = "aucune" | "jour" | "semaine" | "mois";
export type Category = "appel" | "rdv" | "demo" | "reunion" | "tache" | "relance" | "indispo";

export interface CalendarEvent {
  id: string;
  ownerId: string;
  teamId: string | null;
  prospectId: string | null;
  siteId: string | null;
  kind: EventKind;
  type: string;
  title: string;
  description: string;
  /** « AAAA-MM-JJ », heure murale de l'utilisateur. */
  day: string;
  endDay: string | null;
  /** Minutes depuis minuit ; null : sans heure. */
  startMin: number | null;
  durationMin: number;
  tz: string;
  place: string;
  link: string;
  assignedTo: string | null;
  participants: string[];
  notes: string;
  private: boolean;
  priority: EventPriority;
  status: EventStatus;
  remindMin: number | null;
  repeat: Repeat;
  repeatUntil: string | null;
  skipped: string[];
  doneDays: string[];
  result: string;
  doneAt: string | null;
  moved: number;
  createdAt: string;
}

export type EventInput = Pick<
  CalendarEvent,
  "prospectId" | "siteId" | "kind" | "type" | "title" | "description" | "day" | "endDay" | "startMin" | "durationMin" | "tz" | "place" | "link" | "assignedTo" | "participants" | "notes" | "private" | "priority" | "status" | "remindMin" | "repeat" | "repeatUntil"
>;
export type EventPatch = Partial<EventInput & Pick<CalendarEvent, "skipped" | "doneDays" | "result">>;

export const EVENT_TYPES: { id: string; label: string; kind: EventKind; cat: Category }[] = [
  { id: "appel", label: "Appel commercial", kind: "rdv", cat: "appel" },
  { id: "suivi", label: "Appel de suivi", kind: "rdv", cat: "appel" },
  { id: "rdv_client", label: "Rendez-vous client", kind: "rdv", cat: "rdv" },
  { id: "demo", label: "Présentation de démonstration", kind: "rdv", cat: "demo" },
  { id: "negociation", label: "Négociation commerciale", kind: "rdv", cat: "rdv" },
  { id: "visio", label: "Visioconférence", kind: "rdv", cat: "reunion" },
  { id: "reunion", label: "Réunion d'équipe", kind: "rdv", cat: "reunion" },
  { id: "rdv_pro", label: "Rendez-vous professionnel", kind: "rdv", cat: "rdv" },
  { id: "administratif", label: "Rendez-vous administratif", kind: "rdv", cat: "rdv" },
  { id: "autre", label: "Autre événement", kind: "rdv", cat: "rdv" },
  { id: "tache", label: "Tâche", kind: "tache", cat: "tache" },
  { id: "relance", label: "Relance", kind: "tache", cat: "relance" },
  { id: "absence", label: "Indisponibilité", kind: "indispo", cat: "indispo" },
  { id: "conge", label: "Congé", kind: "indispo", cat: "indispo" },
];
export const typeOf = (id: string) => EVENT_TYPES.find((t) => t.id === id) ?? EVENT_TYPES[9];

export const CATEGORIES: { id: Category; label: string; dot: string; chip: string }[] = [
  { id: "appel", label: "Appels", dot: "bg-sky-400", chip: "border-sky-400/40 bg-sky-400/15 text-sky-100" },
  { id: "rdv", label: "Rendez-vous", dot: "bg-violet-400", chip: "border-violet-400/40 bg-violet-400/15 text-violet-100" },
  { id: "demo", label: "Démonstrations", dot: "bg-fuchsia-400", chip: "border-fuchsia-400/40 bg-fuchsia-400/15 text-fuchsia-100" },
  { id: "reunion", label: "Réunions et visios", dot: "bg-indigo-400", chip: "border-indigo-400/40 bg-indigo-400/15 text-indigo-100" },
  { id: "tache", label: "Tâches", dot: "bg-emerald-400", chip: "border-emerald-400/40 bg-emerald-400/15 text-emerald-100" },
  { id: "relance", label: "Relances", dot: "bg-amber-400", chip: "border-amber-400/40 bg-amber-400/15 text-amber-100" },
  { id: "indispo", label: "Indisponibilités", dot: "bg-slate-400", chip: "border-slate-400/40 bg-slate-400/15 text-slate-200" },
];
export const catOf = (id: Category) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[1];

export const STATUS_LABEL: Record<EventStatus, string> = {
  prevu: "Prévu",
  confirme: "Confirmé",
  en_cours: "En cours",
  termine: "Terminé",
  annule: "Annulé",
  manque: "Manqué",
  reporte: "Reporté",
  a_faire: "À faire",
};
export const RDV_STATUSES: EventStatus[] = ["prevu", "confirme", "en_cours", "termine", "annule", "manque", "reporte"];
export const TASK_STATUSES: EventStatus[] = ["a_faire", "en_cours", "termine", "annule"];
export const PRIORITY_LABEL: Record<EventPriority, string> = { basse: "Basse", normale: "Normale", haute: "Haute", urgente: "Urgente" };
export const REPEAT_LABEL: Record<Repeat, string> = { aucune: "Ne se répète pas", jour: "Tous les jours", semaine: "Toutes les semaines", mois: "Tous les mois" };
export const REMIND_OPTIONS: { min: number; label: string }[] = [
  { min: 5, label: "5 minutes avant" },
  { min: 15, label: "15 minutes avant" },
  { min: 30, label: "30 minutes avant" },
  { min: 60, label: "1 heure avant" },
  { min: 1440, label: "1 jour avant" },
];
const CLOSED: EventStatus[] = ["termine", "annule", "manque"];

/** Élément affiché : une occurrence d'un événement, la prochaine étape d'un prospect ou un rappel. */
export interface CalItem {
  key: string;
  id: string;
  source: "event" | "prospect" | "reminder";
  kind: EventKind;
  type: string;
  typeLabel: string;
  cat: Category;
  title: string;
  day: string;
  time: string | null;
  durationMin: number;
  status: EventStatus;
  done: boolean;
  priority: EventPriority;
  assignedTo: string | null;
  who: string | null;
  prospectId: string | null;
  prospectName: string | null;
  place: string;
  link: string;
  notes: string;
  repeat: Repeat;
  private: boolean;
  /** Plusieurs jours (indisponibilité, congé) : affiché sans heure sur chaque jour couvert. */
  span: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");
/** Fuseau de référence de l'application (jour « d'aujourd'hui » côté serveur, où l'horloge est en UTC). */
export const APP_TZ = "Europe/Paris";
/** Jour courant (AAAA-MM-JJ) dans un fuseau : à minuit et demi à Paris, c'est déjà le lendemain du jour UTC. */
export const todayIn = (tz: string = APP_TZ, at: Date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDay = (s: string) => new Date(`${s}T12:00:00`);
export const addDays = (s: string, n: number) => {
  const d = parseDay(s);
  d.setDate(d.getDate() + n);
  return isoDay(d);
};
export const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
export const validDay = (s: unknown): s is string => typeof s === "string" && DAY_RE.test(s) && !Number.isNaN(parseDay(s).getTime()) && isoDay(parseDay(s)) === s;
export const minToTime = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
export const timeToMin = (t: string | null | undefined) => {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(t ?? "");
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
export const fmtTime = (t: string | null) => (t ? t.replace(":", " h ") : "");
export const fmtDuration = (m: number) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${pad(m % 60)}` : `${m / 60} h`);
/** Lundi de la semaine d'un jour. */
export const weekStart = (s: string) => addDays(s, -((parseDay(s).getDay() + 6) % 7));
/** Les 42 jours d'une grille mensuelle (du lundi précédant le 1er). */
export const monthGrid = (s: string) => {
  const first = `${s.slice(0, 8)}01`;
  const start = weekStart(first);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
};
export const addMonths = (s: string, n: number) => {
  const d = parseDay(`${s.slice(0, 8)}01`);
  d.setMonth(d.getMonth() + n);
  return isoDay(d);
};

/** Jour de la n-ième occurrence d'une série (0 = le premier jour). Mensuel : même quantième, ramené à la fin du mois. */
function nthDay(e: Pick<CalendarEvent, "day" | "repeat">, n: number) {
  if (e.repeat === "jour") return addDays(e.day, n);
  if (e.repeat === "semaine") return addDays(e.day, 7 * n);
  const d = parseDay(e.day);
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1, 12);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d.getDate(), last));
  return isoDay(target);
}

/** Jours où un événement a lieu entre deux dates incluses. Une série reste une seule ligne : elle est dépliée ici. */
export function occurrences(e: Pick<CalendarEvent, "day" | "endDay" | "repeat" | "repeatUntil" | "skipped">, from: string, to: string): string[] {
  const out: string[] = [];
  if (e.repeat === "aucune") {
    const end = e.endDay && e.endDay > e.day ? e.endDay : e.day;
    for (let d = e.day < from ? from : e.day; d <= end && d <= to; d = addDays(d, 1)) out.push(d);
    return out;
  }
  for (let n = 0; n < 800; n++) {
    const d = nthDay(e, n);
    if (d > to || (e.repeatUntil && d > e.repeatUntil)) break;
    if (d >= from && !e.skipped.includes(d)) out.push(d);
  }
  return out;
}

export function eventItems(e: CalendarEvent, from: string, to: string, ctx: { nameOf: (id: string | null) => string | null; prospectName: (id: string | null) => string | null }): CalItem[] {
  const t = typeOf(e.type);
  const span = e.repeat === "aucune" && Boolean(e.endDay && e.endDay > e.day);
  return occurrences(e, from, to).map((day) => {
    const done = e.repeat === "aucune" ? e.status === "termine" : e.doneDays.includes(day);
    return {
      key: `event:${e.id}:${day}`,
      id: e.id,
      source: "event",
      kind: e.kind,
      type: e.type,
      typeLabel: t.label,
      cat: t.cat,
      title: e.title,
      day,
      time: span || e.startMin === null ? null : minToTime(e.startMin),
      durationMin: e.durationMin,
      status: done ? "termine" : e.status === "termine" ? (e.kind === "tache" ? "a_faire" : "prevu") : e.status,
      done,
      priority: e.priority,
      assignedTo: e.assignedTo,
      who: ctx.nameOf(e.assignedTo),
      prospectId: e.prospectId,
      prospectName: ctx.prospectName(e.prospectId),
      place: e.place,
      link: e.link,
      notes: e.notes,
      repeat: e.repeat,
      private: e.private,
      span,
    };
  });
}

const NEXT_CAT: Record<string, Category> = { "Rappel": "relance", "RDV téléphone": "appel", "RDV sur place": "rdv", "Visio": "reunion", "Relance devis": "relance", "Relance": "relance" };

/** Prochaine étape d'un prospect encore ouvert : lue sur la fiche, jamais recopiée. */
export function prospectItem(p: { id: string; name: string; followUpDate: string | null; nextType: string | null; nextTime: string | null; nextPlace: string | null; assignedTo: string | null; priority?: string | null }, who: string | null): CalItem | null {
  if (!p.followUpDate) return null;
  const type = p.nextType ?? "Relance";
  const cat = NEXT_CAT[type] ?? "relance";
  return {
    key: `prospect:${p.id}:${p.followUpDate}`,
    id: p.id,
    source: "prospect",
    kind: cat === "relance" ? "tache" : "rdv",
    type,
    typeLabel: type,
    cat,
    title: p.name,
    day: p.followUpDate,
    time: timeToMin(p.nextTime) === null ? null : p.nextTime,
    durationMin: 30,
    status: cat === "relance" ? "a_faire" : "prevu",
    done: false,
    priority: p.priority === "haute" ? "haute" : p.priority === "basse" ? "basse" : "normale",
    assignedTo: p.assignedTo,
    who,
    prospectId: p.id,
    prospectName: p.name,
    place: p.nextPlace ?? "",
    link: "",
    notes: "",
    repeat: "aucune",
    private: false,
    span: false,
  };
}

/** Rappel existant (dont ceux créés par les automatisations) : affiché comme une tâche. */
export function reminderItem(r: { id: string; title: string; type: string; dueAt: string; notes: string; done: boolean; assignedTo: string | null; prospectId: string | null }, who: string | null, prospectName: string | null): CalItem {
  const day = r.dueAt.slice(0, 10);
  const time = r.dueAt.slice(11, 16);
  return {
    key: `reminder:${r.id}:${day}`,
    id: r.id,
    source: "reminder",
    kind: "tache",
    type: "tache",
    typeLabel: r.type && r.type !== "Autre" ? r.type : "Tâche",
    cat: /relanc/i.test(r.type) ? "relance" : "tache",
    title: r.title,
    day,
    time: timeToMin(time) === null ? null : time,
    durationMin: 15,
    status: r.done ? "termine" : "a_faire",
    done: r.done,
    priority: "normale",
    assignedTo: r.assignedTo,
    who,
    prospectId: r.prospectId,
    prospectName,
    place: "",
    link: "",
    notes: r.notes,
    repeat: "aucune",
    private: false,
    span: false,
  };
}

export const isClosed = (i: Pick<CalItem, "status" | "done">) => i.done || CLOSED.includes(i.status);

/** En retard : ni terminé ni annulé, et la date (ou l'heure de fin, le jour même) est passée. */
export function isLate(i: Pick<CalItem, "status" | "done" | "day" | "time" | "durationMin" | "kind">, today: string, nowMin: number) {
  if (isClosed(i) || i.kind === "indispo") return false;
  if (i.day < today) return true;
  if (i.day > today || !i.time) return false;
  return (timeToMin(i.time) ?? 0) + i.durationMin <= nowMin;
}

export const sortItems = (a: CalItem, b: CalItem) => a.day.localeCompare(b.day) || (a.time ?? "99:99").localeCompare(b.time ?? "99:99") || a.title.localeCompare(b.title);

/**
 * Conflits d'horaires : deux rendez-vous avec heure qui se chevauchent le même jour pour la même personne,
 * ou un rendez-vous posé sur une indisponibilité de cette personne. Renvoie les clés des éléments concernés.
 */
export function conflicts(items: CalItem[]): Set<string> {
  const out = new Set<string>();
  const live = items.filter((i) => !isClosed(i) && (i.kind === "indispo" || (i.kind === "rdv" && i.time)));
  const byDay = new Map<string, CalItem[]>();
  for (const i of live) byDay.set(`${i.day}|${i.assignedTo ?? ""}`, [...(byDay.get(`${i.day}|${i.assignedTo ?? ""}`) ?? []), i]);
  for (const list of byDay.values()) {
    for (let a = 0; a < list.length; a++) {
      for (let b = a + 1; b < list.length; b++) {
        const x = list[a];
        const y = list[b];
        if (x.kind === "indispo" && y.kind === "indispo") continue;
        const [xs, xe] = x.time ? [timeToMin(x.time)!, timeToMin(x.time)! + x.durationMin] : [0, 1440];
        const [ys, ye] = y.time ? [timeToMin(y.time)!, timeToMin(y.time)! + y.durationMin] : [0, 1440];
        if (xs < ye && ys < xe) {
          if (x.kind !== "indispo") out.add(x.key);
          if (y.kind !== "indispo") out.add(y.key);
        }
      }
    }
  }
  return out;
}

/** Le créneau proposé chevauche-t-il un rendez-vous ou une indisponibilité de la même personne ? */
export function clashes(items: CalItem[], slot: { day: string; time: string | null; durationMin: number; assignedTo: string | null; ignoreId?: string }): CalItem[] {
  if (!slot.time) return [];
  const s = timeToMin(slot.time)!;
  const e = s + slot.durationMin;
  return items.filter((i) => {
    if (i.day !== slot.day || isClosed(i) || (i.source === "event" && i.id === slot.ignoreId)) return false;
    if ((i.assignedTo ?? "") !== (slot.assignedTo ?? "")) return false;
    if (i.kind === "indispo") return !i.time || ((timeToMin(i.time) ?? 0) < e && s < (timeToMin(i.time) ?? 0) + i.durationMin);
    if (i.kind !== "rdv" || !i.time) return false;
    const is = timeToMin(i.time)!;
    return is < e && s < is + i.durationMin;
  });
}

export interface ActivityStats {
  calls: number;
  followUps: number;
  meetings: number;
  demos: number;
  quotes: number;
  tasksDone: number;
  postponed: number;
  missed: number;
}

/** Fichier ICS (RFC 5545) des éléments avec heure ou journée entière ; heures murales, sans fuseau imposé. */
export function toIcs(items: CalItem[], stamp = new Date()): string {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const dt = (day: string, min: number) => `${day.replace(/-/g, "")}T${pad(Math.floor(min / 60) % 24)}${pad(min % 60)}00`;
  const now = `${stamp.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Websolt//Calendrier//FR", "CALSCALE:GREGORIAN"];
  for (const i of items) {
    lines.push("BEGIN:VEVENT", `UID:${i.key.replace(/[^a-zA-Z0-9:-]/g, "")}@websolt.app`, `DTSTAMP:${now}`);
    const start = timeToMin(i.time);
    if (start === null) {
      lines.push(`DTSTART;VALUE=DATE:${i.day.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${addDays(i.day, 1).replace(/-/g, "")}`);
    } else {
      const end = start + i.durationMin;
      lines.push(`DTSTART:${dt(i.day, start)}`, `DTEND:${dt(end >= 1440 ? addDays(i.day, 1) : i.day, end % 1440)}`);
    }
    lines.push(`SUMMARY:${esc(i.source === "prospect" ? `${i.typeLabel} · ${i.title}` : i.title)}`);
    if (i.place) lines.push(`LOCATION:${esc(i.place)}`);
    const desc = [i.typeLabel, i.prospectName && i.source !== "prospect" ? `Prospect : ${i.prospectName}` : "", i.link, i.notes].filter(Boolean).join("\n");
    if (desc) lines.push(`DESCRIPTION:${esc(desc)}`);
    if (i.status === "annule") lines.push("STATUS:CANCELLED");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}
