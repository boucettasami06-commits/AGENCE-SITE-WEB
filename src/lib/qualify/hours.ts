/**
 * Horaires d'ouverture : lecture du format OpenStreetMap (« Mo-Fr 09:00-12:00,14:00-19:00; Sa 09:00-12:00 »),
 * statut en direct (ouvert, ferme bientôt…) et compte à rebours, toujours à l'heure locale de l'établissement.
 * Sans horaires fiables, aucun statut ni compte à rebours n'est calculé.
 */

/** Une plage en minutes depuis minuit du jour concerné ; la fin peut dépasser 1440 (ouvert après minuit). */
export type Span = [start: number, end: number];
/** Lundi = 0 … dimanche = 6. */
export type Week = Span[][];

export interface ParsedHours {
  week: Week;
  /** Le texte comporte des parties non lues (saisons, dates précises, « jusqu'à la fermeture »…). */
  uncertain: boolean;
  /** Mentions des jours fériés ou des exceptions, à afficher telles quelles. */
  notes: string[];
}

export const DAY_NAMES = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const OSM_DAYS = ["mo", "tu", "we", "th", "fr", "sa", "su"];

const hm = (s: string): number | null => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h > 48 || min > 59 ? null : h * 60 + min;
};

function parseDays(sel: string): number[] | null {
  const out = new Set<number>();
  for (const part of sel.split(",")) {
    const p = part.trim().toLowerCase();
    const range = /^([a-z]{2})\s*-\s*([a-z]{2})$/.exec(p);
    if (range) {
      const a = OSM_DAYS.indexOf(range[1]);
      const b = OSM_DAYS.indexOf(range[2]);
      if (a < 0 || b < 0) return null;
      for (let d = a; ; d = (d + 1) % 7) {
        out.add(d);
        if (d === b) break;
      }
    } else {
      const d = OSM_DAYS.indexOf(p);
      if (d < 0) return null;
      out.add(d);
    }
  }
  return [...out];
}

function parseTimes(sel: string): Span[] | null {
  const spans: Span[] = [];
  for (const part of sel.split(",")) {
    const m = /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/.exec(part.trim());
    if (!m) return null;
    const a = hm(m[1]);
    let b = hm(m[2]);
    if (a == null || b == null) return null;
    if (b <= a) b += 1440; // ouvert après minuit
    spans.push([a, b]);
  }
  return spans;
}

/** Lit un texte d'horaires OpenStreetMap. Renvoie null si rien d'exploitable n'a pu être lu. */
export function parseOsmHours(raw: string | null | undefined): ParsedHours | null {
  const text = (raw ?? "").trim();
  if (!text) return null;
  if (/^24\/7$/.test(text)) return { week: Array.from({ length: 7 }, () => [[0, 1440]]), uncertain: false, notes: [] };
  const week: Week = Array.from({ length: 7 }, () => []);
  const seen = new Set<number>();
  let uncertain = false;
  let understood = 0;
  const notes: string[] = [];
  for (const ruleRaw of text.split(/\s*(?:;|\|\|)\s*/)) {
    const rule = ruleRaw.trim().replace(/"[^"]*"/g, "").trim();
    if (!rule) continue;
    if (/^PH\b/i.test(rule)) {
      notes.push(/off|closed/i.test(rule) ? "Fermé les jours fériés" : `Jours fériés : ${rule.replace(/^PH\s*/i, "")}`);
      continue;
    }
    if (/^SH\b/i.test(rule) || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|week|easter|\d{4})\b/i.test(rule)) {
      uncertain = true;
      notes.push("Horaires différents selon la période de l'année");
      continue;
    }
    // Un sélecteur de jours suivi d'heures ; sans jours, la règle vaut pour toute la semaine.
    const m = /^((?:[A-Za-z]{2}(?:\s*-\s*[A-Za-z]{2})?)(?:\s*,\s*[A-Za-z]{2}(?:\s*-\s*[A-Za-z]{2})?)*)?(?:\s*,\s*PH)?\s*(.*)$/.exec(rule);
    if (!m) {
      uncertain = true;
      continue;
    }
    const days = m[1] ? parseDays(m[1]) : [0, 1, 2, 3, 4, 5, 6];
    const rest = (m[2] ?? "").trim();
    if (!days) {
      uncertain = true;
      continue;
    }
    if (/^(off|closed)$/i.test(rest)) {
      for (const d of days) {
        week[d] = [];
        seen.add(d);
      }
      understood++;
      continue;
    }
    if (/\+|open end|sunrise|sunset|dawn|dusk/i.test(rest)) {
      uncertain = true;
      continue;
    }
    const spans = parseTimes(rest);
    if (!spans) {
      uncertain = true;
      continue;
    }
    // Une règle plus loin remplace les précédentes pour les mêmes jours (règle OpenStreetMap).
    for (const d of days) {
      week[d] = spans.map((s) => [...s] as Span);
      seen.add(d);
    }
    understood++;
  }
  if (!understood) return null;
  // Les jours jamais cités sont fermés (règle OpenStreetMap).
  return { week, uncertain, notes: [...new Set(notes)] };
}

/** Horaires au format Google Places (periods : open/close { day 0=dimanche, hour, minute }). */
export function weekFromGoogle(periods: { open?: { day?: number; hour?: number; minute?: number }; close?: { day?: number; hour?: number; minute?: number } }[] | undefined): ParsedHours | null {
  if (!periods?.length) return null;
  const week: Week = Array.from({ length: 7 }, () => []);
  for (const p of periods) {
    if (!p.open || p.open.day == null) continue;
    const d = (p.open.day + 6) % 7;
    const a = (p.open.hour ?? 0) * 60 + (p.open.minute ?? 0);
    if (!p.close) {
      week[d].push([0, 1440]); // ouvert 24 h/24
      continue;
    }
    let b = (p.close.hour ?? 0) * 60 + (p.close.minute ?? 0);
    const span = ((p.close.day ?? p.open.day) - p.open.day + 7) % 7;
    b += span * 1440;
    if (b <= a) b += 1440;
    week[d].push([a, b]);
  }
  for (const d of week) d.sort((x, y) => x[0] - y[0]);
  return { week, uncertain: false, notes: [] };
}

/** Texte d'une journée : « 09:00 – 12:00, 14:00 – 19:00 » ou « Fermé ». */
export function dayText(spans: Span[]): string {
  if (!spans.length) return "Fermé";
  if (spans.length === 1 && spans[0][0] === 0 && spans[0][1] >= 1440) return "Ouvert 24 h/24";
  return spans.map(([a, b]) => `${clock(a)} – ${clock(b)}`).join(", ");
}

export const clock = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Fuseau horaire probable d'après la position (les pays servis partagent l'heure d'Europe centrale). */
export function timeZoneAt(lat: number | null, lng: number | null): string {
  if (lat == null || lng == null) return "Europe/Paris";
  if (lng < -50 && lat > 40) return "America/Toronto";
  if (lat < 36 && lat > 27 && lng < 0 && lng > -14) return "Africa/Casablanca";
  return "Europe/Paris";
}

/** Jour (lundi = 0) et minute courants dans un fuseau horaire. */
export function localNow(now: Date, tz: string): { day: number; minute: number } {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
  return { day: day < 0 ? 0 : day, minute: Number(get("hour")) * 60 + Number(get("minute")) };
}

export type OpenState = "ouvert" | "ferme_bientot" | "ouvre_bientot" | "ferme" | "ferme_aujourdhui" | "inconnu";

export interface OpenStatus {
  state: OpenState;
  /** « Ouvert », « Ferme bientôt »… */
  label: string;
  /** Compte à rebours : « Ferme dans 1 h 15 », « Réouverture demain à 09:00 »… (absent si incertain). */
  detail: string | null;
}

/** Durée lisible : « 25 minutes », « 1 h 15 », « 2 heures ». */
export function duration(min: number): string {
  const m = Math.max(1, Math.round(min));
  if (m < 60) return `${m} minute${m > 1 ? "s" : ""}`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!r) return `${h} heure${h > 1 ? "s" : ""}`;
  return `${h} h ${String(r).padStart(2, "0")}`;
}

const SOON = 60;

/** Statut d'ouverture et compte à rebours à partir des vrais horaires de l'établissement. */
export function openStatus(h: ParsedHours | null, now: Date, tz: string): OpenStatus {
  if (!h || h.uncertain) return { state: "inconnu", label: "Horaires indisponibles", detail: null };
  const { day, minute } = localNow(now, tz);
  // Plages de la veille qui débordent après minuit, ramenées sur aujourd'hui.
  const prev = h.week[(day + 6) % 7].filter(([, b]) => b > 1440).map(([a, b]) => [a - 1440, b - 1440] as Span);
  const today = [...prev, ...h.week[day]];
  const cur = today.find(([a, b]) => minute >= a && minute < b);
  if (cur) {
    const left = cur[1] - minute;
    if (cur[0] <= 0 && cur[1] >= 1440 && h.week[day].some(([a, b]) => a === 0 && b >= 1440)) return { state: "ouvert", label: "Ouvert", detail: "Ouvert 24 h/24" };
    if (left <= SOON) return { state: "ferme_bientot", label: "Ferme bientôt", detail: `Ferme dans ${duration(left)}` };
    const since = minute - Math.max(cur[0], 0);
    return { state: "ouvert", label: "Ouvert", detail: since >= 1 ? `Ouvert depuis ${duration(since)} · ferme à ${clock(cur[1])}` : `Ferme à ${clock(cur[1])}` };
  }
  const later = h.week[day].filter(([a]) => a > minute).sort((x, y) => x[0] - y[0])[0];
  if (later) {
    const wait = later[0] - minute;
    if (wait <= SOON) return { state: "ouvre_bientot", label: "Ouvre bientôt", detail: `Ouvre dans ${duration(wait)}` };
    return { state: "ferme", label: "Fermé actuellement", detail: `Ouvre à ${clock(later[0])} (dans ${duration(wait)})` };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const first = [...h.week[d]].sort((x, y) => x[0] - y[0])[0];
    if (first) {
      const when = i === 1 ? "demain" : DAY_NAMES[d].toLowerCase();
      const openedToday = today.length > 0;
      return { state: openedToday ? "ferme" : "ferme_aujourdhui", label: openedToday ? "Fermé actuellement" : "Fermé aujourd'hui", detail: `Réouverture ${when} à ${clock(first[0])}` };
    }
  }
  return { state: "inconnu", label: "Horaires indisponibles", detail: null };
}
