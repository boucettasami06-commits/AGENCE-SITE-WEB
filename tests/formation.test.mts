import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { FOUNDERS, groupOf, NAV } from "../src/components/app/nav";
import { DEFAULT_SCRIPTS, fillVars, scriptFor } from "../src/lib/crm-scripts";
import { cleanProgress, LESSONS, mergeProgress, MODULES, percent, SCENES } from "../src/lib/formation/index";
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
  const p = cleanProgress({ done: ["m1-1", "m1-1", "inconnu", 4], scores: { m1: 180, s1: 50, pirate: 100, m2: "x" } });
  assert.deepEqual(p, { done: ["m1-1"], scores: { m1: 100, s1: 50 } });
  assert.deepEqual(cleanProgress(null), { done: [], scores: {} });
  assert.deepEqual(mergeProgress(p, { done: ["m1-2"], scores: { m1: 25 } }), { done: ["m1-1", "m1-2"], scores: { m1: 100, s1: 50 } });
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
  assert.equal(groupOf("/app/scripts")?.id, "formation");
  for (const t of [...NAV, FOUNDERS].flatMap((g) => g.tabs)) assert.ok(page(t.href), t.href);
  for (const t of FOUNDERS.tabs) {
    const src = readFileSync(new URL(`../src/app${t.href}/page.tsx`, import.meta.url), "utf8");
    assert.match(src, /await (billingAdmin|betaAccess)\(\);\s*if \(!(admin|access)\) notFound\(\);/, t.href);
  }
});
