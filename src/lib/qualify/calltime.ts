/**
 * « Meilleur moment pour appeler » : croise les horaires officiels de l'établissement (quand on les a)
 * avec les habitudes connues de son métier. C'est une estimation : les horaires ne disent rien de
 * l'affluence réelle ni de la disponibilité du gérant, la confiance n'est donc jamais « élevée ».
 */
import { activityGroup } from "../activity-groups";
import { clock, DAY_NAMES, duration, localNow, type ParsedHours, type Span } from "./hours";

interface Rule {
  windows: Span[];
  /** Jours à privilégier (lundi = 0), dans l'ordre de préférence. */
  days: number[];
  why: string;
}

const RULES: Record<string, Rule> = {
  restauration: { windows: [[15 * 60, 17 * 60 + 30], [10 * 60, 11 * 60 + 30]], days: [1, 2, 3, 0, 4], why: "En restauration, on évite les services du midi (11 h 30 – 14 h 30) et du soir (à partir de 18 h 30) : l'équipe est alors en cuisine et en salle." },
  beaute: { windows: [[14 * 60, 16 * 60], [9 * 60 + 30, 11 * 60]], days: [1, 2, 3, 0, 4], why: "Dans un salon, le début d'après-midi en semaine est souvent plus calme ; le samedi et les fins de journée sont généralement les plus chargés." },
  alimentation: { windows: [[14 * 60 + 30, 16 * 60 + 30], [10 * 60, 11 * 60 + 30]], days: [1, 2, 3, 0, 4], why: "Dans un commerce alimentaire, on évite l'heure du déjeuner, la sortie des bureaux et le samedi." },
  boutiques: { windows: [[10 * 60, 11 * 60 + 30], [14 * 60 + 30, 16 * 60 + 30]], days: [1, 2, 3, 0, 4], why: "En boutique, la matinée et le milieu d'après-midi en semaine sont en général entre deux affluences ; le samedi est à éviter." },
  habitat: { windows: [[8 * 60, 9 * 60], [17 * 60 + 30, 19 * 60]], days: [0, 1, 2, 3, 4], why: "Un artisan est souvent en intervention dans la journée : il est plus joignable tôt le matin ou en fin de journée." },
  sante: { windows: [[13 * 60, 14 * 60], [8 * 60 + 30, 9 * 60 + 30]], days: [0, 1, 2, 3, 4], why: "Un cabinet consulte sur rendez-vous : le créneau du déjeuner ou l'ouverture sont les moments les moins interrompus." },
  sport: { windows: [[10 * 60, 12 * 60], [14 * 60, 16 * 60]], days: [0, 1, 2, 3, 4], why: "Une salle ou un club est surtout fréquenté tôt le matin, le midi et le soir : le milieu de matinée ou d'après-midi est plus calme." },
  hebergement: { windows: [[10 * 60 + 30, 12 * 60], [14 * 60, 16 * 60 + 30]], days: [0, 1, 2, 3, 4], why: "À l'accueil d'un hôtel, on évite les heures des départs (le matin) et des arrivées (à partir de 17 h)." },
  default: { windows: [[9 * 60 + 30, 11 * 60 + 30], [14 * 60, 16 * 60 + 30]], days: [0, 1, 2, 3, 4], why: "Pour une entreprise de services, les matinées et les débuts d'après-midi en semaine sont les plus propices." },
};

export interface CallSlot {
  /** « Mardi 15:00 – 17:30 » */
  label: string;
  /** Le créneau est en cours. */
  now: boolean;
  /** Minutes avant le début du créneau (0 s'il est en cours) ; null sans horaires officiels. */
  minutesUntil: number | null;
  /** Ce qui reste avant le créneau, en clair ; null sans horaires officiels (pas de compte à rebours). */
  countdown: string | null;
  confidence: "moyenne" | "faible";
  why: string[];
}

function intersect(a: Span, b: Span): Span | null {
  const s = Math.max(a[0], b[0]);
  const e = Math.min(a[1], b[1]);
  return e - s >= 20 ? [s, e] : null;
}

/** Prochain créneau d'appel recommandé dans les 7 jours. */
export function bestCallSlot(activity: string, hours: ParsedHours | null, now: Date, tz: string): CallSlot | null {
  const group = activityGroup(activity).id;
  const rule = RULES[group] ?? RULES.default;
  const known = Boolean(hours && !hours.uncertain);
  const { day, minute } = localNow(now, tz);
  const candidates: { d: number; offset: number; span: Span }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = (day + i) % 7;
    if (!rule.days.includes(d)) continue;
    const open = known ? hours!.week[d] : [[0, 1440] as Span];
    for (const w of rule.windows) {
      for (const o of open) {
        const x = intersect(w, o);
        if (!x) continue;
        if (i === 0 && x[1] - 15 <= minute) continue; // créneau déjà passé aujourd'hui
        candidates.push({ d, offset: i, span: x });
      }
    }
  }
  // Aucun créneau du métier pendant les heures d'ouverture (restaurant ouvert seulement aux services…) :
  // on vise la préparation, juste avant l'ouverture, avec une confiance faible.
  let beforeOpening = false;
  if (!candidates.length && known) {
    for (let i = 0; i < 7; i++) {
      const d = (day + i) % 7;
      for (const o of hours!.week[d]) {
        if (o[0] < 9 * 60 || o[0] >= 1440) continue;
        const x: Span = [o[0] - 60, o[0] - 15];
        if (i === 0 && x[1] <= minute) continue;
        candidates.push({ d, offset: i, span: x });
      }
    }
    beforeOpening = candidates.length > 0;
  }
  if (!candidates.length) return null;
  // Le plus proche dans le temps, puis le jour le plus favorable.
  candidates.sort((a, b) => a.offset * 1440 + a.span[0] - (b.offset * 1440 + b.span[0]) || rule.days.indexOf(a.d) - rule.days.indexOf(b.d));
  const c = candidates[0];
  const startAbs = c.offset * 1440 + c.span[0];
  const inNow = c.offset === 0 && minute >= c.span[0];
  const wait = inNow ? 0 : startAbs - minute;
  const dayLabel = c.offset === 0 ? "Aujourd'hui" : c.offset === 1 ? "Demain" : DAY_NAMES[c.d];
  const why = [rule.why];
  if (beforeOpening) why.push("L'établissement n'ouvre qu'aux heures de forte activité : le créneau proposé est juste avant l'ouverture, pendant la préparation. Il peut ne pas décrocher.");
  else why.push(known ? "Le créneau tient compte des horaires d'ouverture officiels de l'établissement." : "Horaires de l'établissement inconnus : créneau déduit uniquement des habitudes du métier.");
  return {
    label: `${dayLabel} ${clock(c.span[0])} – ${clock(c.span[1])}`,
    now: inNow,
    minutesUntil: known ? wait : null,
    countdown: known ? (inNow ? "C'est le moment" : wait >= 1440 ? `Dans ${Math.floor(wait / 1440)} j ${Math.floor((wait % 1440) / 60)} h` : `Dans ${duration(wait)}`) : null,
    confidence: known && !beforeOpening ? "moyenne" : "faible",
    why,
  };
}
