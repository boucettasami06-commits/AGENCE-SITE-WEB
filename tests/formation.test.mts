import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { FOUNDERS, groupOf, NAV } from "../src/components/app/nav";
import { DEFAULT_SCRIPTS, fillVars, scriptFor } from "../src/lib/crm-scripts";
import { cleanProgress, LESSONS, mergeProgress, MODULES, percent, SCENES } from "../src/lib/formation/index";
import { drawExam, gradeExam } from "../src/lib/formation/exam";
import { CAS } from "../src/lib/formation/examen";
import { SITUATIONS, TIMING } from "../src/lib/sales-methods";
import { TOOL_GROUPS } from "../src/lib/tools-guide";
import { withDefaults } from "../src/lib/crm-auto";

const page = (href: string) => existsSync(new URL(`../src/app${href.split("?")[0]}/page.tsx`, import.meta.url));

test("formation : contenu complet, réponses valides, liens existants", () => {
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length);
  for (const l of LESSONS) {
    assert.ok(l.body.trim().length > 250, l.id);
    assert.equal((l.body.match(/\*\*/g) ?? []).length % 2, 0, l.id);
    if (l.practice) assert.ok(page(l.practice.href), l.practice.href);
  }
  for (const m of MODULES) for (const q of m.quiz) assert.ok(q.choices.length === 3 && q.good >= 0 && q.good < 3 && q.why, q.q);
  for (const s of SCENES) for (const x of s.steps) assert.equal(x.choices.filter((c) => c.points === 2).length, 1, s.id);
});

test("formation : avancement nettoyé, jamais perdu en fusionnant", () => {
  const p = cleanProgress({ done: ["m1-1", "m1-1", "inconnu", 4], scores: { p1: 180, s1: 50, pirate: 100, p2: "x" } });
  assert.deepEqual(p, { done: ["m1-1"], scores: { p1: 100, s1: 50 }, exam: null });
  assert.deepEqual(cleanProgress(null), { done: [], scores: {}, exam: null });
  assert.deepEqual(mergeProgress(p, { done: ["m1-2"], scores: { p1: 25 } }), { done: ["m1-1", "m1-2"], scores: { p1: 100, s1: 50 }, exam: null });
  assert.equal(percent({ done: LESSONS.map((l) => l.id), scores: Object.fromEntries(MODULES.map((m) => [m.id, 100])) }), 100);
  assert.ok(!("formation" in withDefaults({})));
});

test("scripts : un domaine par commerce, aucune variable oubliée", () => {
  for (const s of DEFAULT_SCRIPTS) {
    assert.ok(TIMING[s.famille], s.famille);
    for (const t of [s.accroche, s.proposition, s.conclusion, ...s.questions, ...s.arguments, ...s.problemes, ...s.objections.map((o) => o.reponse)]) assert.ok(!/[{}]/.test(fillVars(t, {})), t);
  }
  for (const t of SITUATIONS.flatMap((g) => g.items)) assert.ok(!/[{}]/.test(fillVars(t.text, {})), t.title);
  const f = (activity: string) => scriptFor({ activity, trade: "artisan" }).famille;
  assert.deepEqual(["Dentiste", "Agence immobilière", "Hôtel", "Barbier", "Restaurant", "Plombier"].map(f), ["Santé et soins", "Immobilier", "Hébergement et tourisme", "Beauté et bien-être", "Restauration et alimentaire", "Artisans et services"]);
  assert.ok(TOOL_GROUPS.every((g) => g.tools.every((t) => t.url.startsWith("https://"))));
});

test("menu : l'espace fondateurs n'est pas dans le menu commun, toutes ses pages existent et vérifient le droit", async () => {
  const { readFileSync } = await import("node:fs");
  assert.ok(!NAV.some((g) => g.id === FOUNDERS.id));
  assert.equal(groupOf("/app/admin/maintenance")?.id, "fondateurs");
  assert.equal(groupOf("/app/scripts")?.id, "scripts");
  for (const t of [...NAV, FOUNDERS].flatMap((g) => g.tabs)) assert.ok(page(t.href), t.href);
  for (const t of FOUNDERS.tabs) {
    const src = readFileSync(new URL(`../src/app${t.href}/page.tsx`, import.meta.url), "utf8");
    assert.match(src, /await (billingAdmin|betaAccess|studioAdmin)\(\);\s*if \(!(admin|access)\) notFound\(\);/, t.href);
  }
});

test("formation : dix modules complets, chacun avec dialogue, erreurs, exercice corrigé et dix questions", () => {
  assert.equal(MODULES.length, 10);
  for (const m of MODULES) {
    assert.ok(m.quiz.length >= 10, m.id);
    assert.equal(new Set(m.quiz.map((q) => q.q)).size, m.quiz.length, m.id);
    const text = m.lessons.map((l) => l.body).join("\n");
    assert.ok((text.match(/^[PC]: /gm) ?? []).length >= 5 && /^x /m.test(text) && /^~ /m.test(text), `atelier ${m.id}`);
    assert.ok(m.lessons.some((l) => l.exercise && l.exercise.answer.trim().length > 200), `corrigé ${m.id}`);
  }
  // La bonne réponse ne doit pas se deviner à sa longueur.
  const all = MODULES.flatMap((m) => m.quiz);
  const longest = all.filter((q) => q.choices[q.good].length === Math.max(...q.choices.map((c) => c.length))).length;
  assert.ok(longest / all.length < 0.45, `${longest} sur ${all.length}`);
  assert.ok(!/fenryx/i.test(JSON.stringify([MODULES, SCENES, CAS])));
});

test("examen : sujet complet sans les réponses, correction stricte, pas d'attestation venue du navigateur", () => {
  const sheet = drawExam();
  assert.equal(sheet.length, 40);
  assert.ok(!/"good"|"why"/.test(JSON.stringify(sheet)));
  const good = (id: string) => { const [m, i] = id.split(":"); const q = (m === "cas" ? CAS : MODULES.find((x) => x.id === m)!.quiz)[Number(i)]; return q.choices[q.good]; };
  const right = Object.fromEntries(sheet.map((q) => [q.id, good(q.id)]));
  assert.deepEqual([gradeExam(right)?.score, gradeExam(right)?.passed], [100, true]);
  const wrong = Object.fromEntries(sheet.map((q) => [q.id, q.choices.find((c) => c !== good(q.id))!]));
  assert.deepEqual([gradeExam(wrong)?.score, gradeExam(wrong)?.passed], [0, false]);
  assert.equal(gradeExam({}), null);
  assert.equal(gradeExam({ ...right, "p1:99": "x" }), null);
  const cheat = { done: [], scores: {}, exam: { score: 100, at: new Date().toISOString(), name: "Triche" } };
  assert.equal(mergeProgress(cleanProgress(null), cleanProgress(cheat)).exam, null);
});
