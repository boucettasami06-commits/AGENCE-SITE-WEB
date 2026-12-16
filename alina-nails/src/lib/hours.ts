import type { DayHours } from "@content/site";

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Heure et jour actuels à Zurich, quel que soit le fuseau du visiteur. */
export function zurichNow(timeZone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return { day: days.indexOf(get("weekday")), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export type OpenStatus =
  | { open: true; closesAt: string; day: number }
  | { open: false; nextLabel: string; nextOpen: string; day: number; laterToday: boolean };

export function openStatus(hours: readonly DayHours[], timeZone: string, date = new Date()): OpenStatus {
  const { day, minutes } = zurichNow(timeZone, date);
  const today = hours.find((h) => h.day === day);
  if (today?.open && today.close) {
    if (minutes >= toMin(today.open) && minutes < toMin(today.close)) {
      return { open: true, closesAt: today.close.replace(":", "h"), day };
    }
    if (minutes < toMin(today.open)) {
      return { open: false, nextLabel: "aujourd'hui", nextOpen: today.open.replace(":", "h"), day, laterToday: true };
    }
  }
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const h = hours.find((x) => x.day === d);
    if (h?.open) {
      return {
        open: false,
        nextLabel: i === 1 ? "demain" : h.label.toLowerCase(),
        nextOpen: h.open.replace(":", "h"),
        day,
        laterToday: false,
      };
    }
  }
  return { open: false, nextLabel: "", nextOpen: "", day, laterToday: false };
}

export const fmtHour = (hhmm: string) => {
  const [h, m] = hhmm.split(":");
  return m === "00" ? `${Number(h)}h` : `${Number(h)}h${m}`;
};
