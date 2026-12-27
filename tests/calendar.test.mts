import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, clashes, conflicts, eventItems, isLate, monthGrid, occurrences, prospectItem, reminderItem, toIcs, todayIn, validDay, weekStart, type CalendarEvent, type CalItem } from "../src/lib/calendar";

const ev = (over: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id: "e1", ownerId: "u1", teamId: null, prospectId: null, siteId: null, kind: "rdv", type: "rdv_client", title: "Rendez-vous", description: "", day: "2027-01-12", endDay: null,
  startMin: 600, durationMin: 60, tz: "Europe/Paris", place: "", link: "", assignedTo: null, participants: [], notes: "", private: false, priority: "normale", status: "prevu",
  remindMin: 30, repeat: "aucune", repeatUntil: null, skipped: [], doneDays: [], result: "", doneAt: null, moved: 0, createdAt: "2027-01-01T00:00:00Z", ...over,
});
const ctx = { nameOf: () => null, prospectName: () => null };
const items = (e: CalendarEvent, from = "2027-01-01", to = "2027-03-31") => eventItems(e, from, to, ctx);

test("dates : semaine, grille du mois, jours valides", () => {
  assert.equal(weekStart("2027-01-13"), "2027-01-11");
  assert.equal(weekStart("2027-01-17"), "2027-01-11");
  const g = monthGrid("2027-02-15");
  assert.equal(g.length, 42);
  assert.equal(g[0], "2027-02-01");
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
  assert.ok(validDay("2028-02-29"));
  assert.ok(!validDay("2027-02-29"));
  assert.ok(!validDay("12/01/2027"));
});

test("un événement simple a lieu une seule fois, dans la période seulement", () => {
  assert.deepEqual(occurrences(ev(), "2027-01-01", "2027-01-31"), ["2027-01-12"]);
  assert.deepEqual(occurrences(ev(), "2027-02-01", "2027-02-28"), []);
});

test("une série reste une ligne : elle est dépliée sans doublon", () => {
  const weekly = ev({ repeat: "semaine" });
  assert.deepEqual(occurrences(weekly, "2027-01-01", "2027-02-02"), ["2027-01-12", "2027-01-19", "2027-01-26", "2027-02-02"]);
  assert.deepEqual(occurrences(ev({ repeat: "jour", repeatUntil: "2027-01-14" }), "2027-01-01", "2027-01-31"), ["2027-01-12", "2027-01-13", "2027-01-14"]);
  // Mensuelle un 31 : ramenée au dernier jour des mois courts, sans dériver ensuite.
  assert.deepEqual(occurrences(ev({ day: "2027-01-31", repeat: "mois" }), "2027-01-01", "2027-04-30"), ["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30"]);
  const keys = items(weekly).map((i) => i.key);
  assert.equal(new Set(keys).size, keys.length);
});

test("occurrence retirée ou terminée : seule celle-là change", () => {
  const e = ev({ repeat: "semaine", skipped: ["2027-01-19"], doneDays: ["2027-01-12"] });
  const list = items(e, "2027-01-01", "2027-01-31");
  assert.deepEqual(list.map((i) => i.day), ["2027-01-12", "2027-01-26"]);
  assert.equal(list[0].done, true);
  assert.equal(list[1].done, false);
});

test("indisponibilité de plusieurs jours : présente chaque jour, sans heure", () => {
  const list = items(ev({ kind: "indispo", type: "conge", day: "2027-01-12", endDay: "2027-01-14", startMin: null }));
  assert.deepEqual(list.map((i) => i.day), ["2027-01-12", "2027-01-13", "2027-01-14"]);
  assert.ok(list.every((i) => i.span && i.time === null));
});

test("conflits : chevauchement pour la même personne seulement", () => {
  const a = items(ev({ id: "a", assignedTo: "u1" }))[0];
  const b = items(ev({ id: "b", assignedTo: "u1", startMin: 630 }))[0];
  const other = items(ev({ id: "c", assignedTo: "u2", startMin: 630 }))[0];
  const after = items(ev({ id: "d", assignedTo: "u1", startMin: 690 }))[0];
  const task = items(ev({ id: "t", assignedTo: "u1", kind: "tache", type: "tache", startMin: 610, status: "a_faire" }))[0];
  const set = conflicts([a, b, other, after, task]);
  assert.deepEqual([...set].sort(), [a.key, b.key].sort());
  // Un rendez-vous annulé ne bloque plus le créneau.
  assert.equal(conflicts([a, { ...b, status: "annule" }]).size, 0);
});

test("conflits : un rendez-vous sur une indisponibilité est signalé", () => {
  const off = items(ev({ id: "o", kind: "indispo", type: "absence", assignedTo: "u1", startMin: null }))[0];
  const a = items(ev({ id: "a", assignedTo: "u1" }))[0];
  assert.deepEqual([...conflicts([off, a])], [a.key]);
  assert.equal(clashes([off, a], { day: "2027-01-12", time: "15:00", durationMin: 30, assignedTo: "u1" }).length, 1);
  assert.equal(clashes([a], { day: "2027-01-12", time: "10:30", durationMin: 30, assignedTo: "u1", ignoreId: "a" }).length, 0);
  assert.equal(clashes([a], { day: "2027-01-12", time: "11:00", durationMin: 30, assignedTo: "u1" }).length, 0);
});

test("en retard : date passée, ou heure de fin passée le jour même", () => {
  const i = items(ev())[0];
  assert.equal(isLate(i, "2027-01-13", 0), true);
  assert.equal(isLate(i, "2027-01-12", 659), false);
  assert.equal(isLate(i, "2027-01-12", 660), true);
  assert.equal(isLate({ ...i, done: true, status: "termine" }, "2027-01-13", 0), false);
  assert.equal(isLate({ ...i, status: "annule" }, "2027-01-13", 0), false);
});

test("prochaine étape d'une fiche et rappel : lus à leur source, avec leur identifiant", () => {
  const p = prospectItem({ id: "p1", name: "Boulangerie Test", followUpDate: "2027-01-12", nextType: "RDV sur place", nextTime: "14:30", nextPlace: "Sur place", assignedTo: null }, null) as CalItem;
  assert.equal(p.source, "prospect");
  assert.equal(p.id, "p1");
  assert.equal(p.cat, "rdv");
  assert.equal(p.time, "14:30");
  assert.equal(prospectItem({ id: "p2", name: "x", followUpDate: null, nextType: null, nextTime: null, nextPlace: null, assignedTo: null }, null), null);
  const r = reminderItem({ id: "r1", title: "Envoyer le devis", type: "Envoyer le devis", dueAt: "2027-01-12T09:00", notes: "", done: false, assignedTo: null, prospectId: "p1" }, null, "Boulangerie Test");
  assert.equal(r.source, "reminder");
  assert.equal(r.kind, "tache");
  assert.equal(r.day, "2027-01-12");
  assert.equal(r.time, "09:00");
});

test("export .ics : un bloc par élément, texte échappé, journée entière sans heure", () => {
  const a = items(ev({ title: "Point; devis, suite", place: "Paris" }))[0];
  const off = items(ev({ id: "o", kind: "indispo", type: "conge", startMin: null, title: "Congé" }))[0];
  const ics = toIcs([a, off], new Date("2027-01-01T08:00:00Z"));
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 2);
  assert.match(ics, /DTSTART:20270112T100000\r\nDTEND:20270112T110000/);
  assert.match(ics, /SUMMARY:Point\\; devis\\, suite/);
  assert.match(ics, /DTSTART;VALUE=DATE:20270112\r\nDTEND;VALUE=DATE:20270113/);
  assert.ok(ics.startsWith("BEGIN:VCALENDAR") && ics.endsWith("END:VCALENDAR\r\n"));
});

test("jour courant : calculé à l'heure de Paris, pas en UTC", () => {
  // 26 décembre 23 h 30 UTC = 27 décembre 0 h 30 à Paris.
  const at = new Date("2026-12-26T23:30:00Z");
  assert.equal(todayIn("Europe/Paris", at), "2026-12-27");
  assert.equal(todayIn("UTC", at), "2026-12-26");
  // En été (UTC+2) : 22 h 30 UTC est déjà le lendemain.
  assert.equal(todayIn("Europe/Paris", new Date("2026-07-14T22:30:00Z")), "2026-07-15");
});
