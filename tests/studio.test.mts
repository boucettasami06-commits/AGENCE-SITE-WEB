import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { publicTrades } from "../src/lib/catalog/index";
import { SEED_EPISODES, SEED_PLACES, SEED_SCRIPTS } from "../src/lib/studio/seed";
import { blocks, fill, hardNames, parseHours, parseServices, placeVars, spoken, unknownVars } from "../src/lib/studio/text";
import { fictionEmail, fictionPhone, labelOf, LEVELS, OUTCOMES, TRADES } from "../src/lib/studio/types";

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("studio : établissements de départ fictifs, joignables par personne", () => {
  for (const p of SEED_PLACES) {
    assert.ok(fictionPhone(p.phone) && fictionEmail(p.email), p.name);
    assert.ok(TRADES.some((t) => t.name === p.trade), p.trade);
    assert.equal(parseHours(p.hours)?.length, 7, p.name);
    assert.ok(parseServices(p.services).length >= 3 && parseServices(p.services).every((s) => s.price), p.name);
  }
  for (const n of ["06 12 34 56 78", "01 42 00 00 00", "+41 21 000 00 00", "+33 6 12 34 56 78"]) assert.ok(!fictionPhone(n), n);
  assert.ok(fictionPhone("+33 4 65 71 00 00") && fictionPhone("") && !fictionEmail("a@gmail.com"));
});

test("studio : scripts de départ cohérents avec leur fiche, sans nom écrit en dur", () => {
  for (const s of SEED_SCRIPTS) {
    const p = SEED_PLACES.find((x) => x.seed_key === s.place)!;
    assert.ok(p, s.title);
    assert.deepEqual(unknownVars(s.lines), [], s.title);
    assert.deepEqual(hardNames(p as never, s), [], s.title);
    assert.ok(labelOf(OUTCOMES, s.outcome) && labelOf(LEVELS, s.level), s.title);
    assert.ok(s.lines.some((l) => l.who === "c") && s.lines.some((l) => l.who === "j" || "play" in l) && s.objections.length >= 2 && spoken(s.lines) >= 30, s.title);
    const said = s.lines.map((l) => fill(l.text, placeVars(p as never))).join("\n");
    assert.ok(!/[{}]/.test(said), s.title);
  }
  // Aucune longue réplique reprise d'un script à l'autre.
  const seen = new Map<string, string>();
  for (const s of SEED_SCRIPTS) for (const l of s.lines) if (l.text.length > 60) { assert.ok(!seen.has(l.text), l.text); seen.set(l.text, s.title); }
  assert.ok(new Set(SEED_SCRIPTS.map((s) => s.outcome)).size >= 4);
  assert.deepEqual(blocks(["Oui. Non."]), ["Oui. Non."]);
  for (const s of SEED_SCRIPTS) { const l = s.lines.filter((x) => x.who === "p").map((x) => x.text); assert.equal(blocks(l).join("").replace(/\s/g, ""), l.join("").replace(/\s/g, ""), s.title); }
  for (const e of SEED_EPISODES) if (e.script) assert.equal(SEED_SCRIPTS.find((s) => s.seed_key === e.script)?.place, e.place, e.title);
});

test("studio : trente métiers, modèles proposés existants", () => {
  assert.equal(new Set(TRADES.map((t) => t.name)).size, 30);
  const ids = new Set(publicTrades().map((t) => t.id));
  for (const t of TRADES) if (t.model) assert.ok(ids.has(t.model), t.model);
});

test("studio : pages et actions gardées, aucun lien avec les données commerciales", () => {
  const dir = new URL("../src/app/app/admin/studio/", import.meta.url);
  for (const f of readdirSync(dir, { recursive: true }) as string[]) if (/\.tsx$/.test(f)) assert.match(readFileSync(new URL(f, dir), "utf8"), /await studioAdmin\(\)/, f);
  const actions = src("src/app/studio-actions.ts");
  for (const m of actions.matchAll(/export async function (\w+)[\s\S]*?\n}/g)) assert.match(m[0], /await admin\(\)/, m[1]);
  assert.ok(!/getRepo|createProspect|resend|sendMail|repo\./i.test(actions));
  const sql = src("supabase/migrations/0042_studio_scripts.sql");
  assert.ok(!/references public\.(prospects|sites|documents)/.test(sql));
  assert.match(sql, /where l ->> 'who' = 'p'/);
});

test("scripts : les textes réservés ne sont importés par aucun composant du navigateur", () => {
  for (const f of ["SalesScripts", "CallDesk"]) assert.ok(!/import (?!type)[^;]*(crm-scripts|sales-methods)"/.test(src(`src/components/app/${f}.tsx`)), f);
  assert.ok(!/accroche: "/.test(src("src/lib/script-vars.ts")));
});

test("scripts : l'aperçu flouté ne contient aucune phrase des vrais scripts", () => {
  const teaser = src("src/components/studio/ScriptsTeaser.tsx");
  assert.ok(!/from "@\/lib/.test(teaser));
  for (const s of SEED_SCRIPTS) { assert.ok(!teaser.includes(s.title), s.title); for (const l of s.lines) if (l.text.length > 25) assert.ok(!teaser.includes(l.text), l.text); }
});

test("scripts : six situations par métier dans chaque lot, et des dialogues qui ne se répètent pas", () => {
  const lots = SEED_SCRIPTS.filter((s) => s.sort >= 100);
  const by = new Map<string, string[]>();
  for (const s of lots) by.set(s.trade, [...(by.get(s.trade) ?? []), s.outcome]);
  for (const [trade, o] of by) {
    assert.equal(o.length, 6, trade);
    assert.equal(o.filter((x) => x === "refus" || x === "non_abouti").length, 2, trade);
    assert.equal(o.filter((x) => x === "rdv").length, 2, trade);
    assert.equal(o.filter((x) => x === "accepte").length, 2, trade);
  }
  assert.equal(new Set(SEED_PLACES.map((p) => p.name)).size, SEED_PLACES.length);
  assert.equal(new Set(SEED_PLACES.map((p) => p.phone)).size, SEED_PLACES.length);
  // Suites de huit mots présentes dans plus de deux scripts, hors présentation du prospecteur.
  const seen = new Map<string, Set<string>>();
  for (const s of SEED_SCRIPTS) for (const l of s.lines) {
    if (l.who === "j" || /\{prospecteur\}/.test(l.text)) continue;
    const w = l.text.toLowerCase().replace(/[^\p{L}{} ']/gu, " ").split(/\s+/).filter(Boolean);
    for (let i = 0; i + 8 <= w.length; i++) { const k = w.slice(i, i + 8).join(" "); seen.set(k, (seen.get(k) ?? new Set()).add(s.seed_key)); }
  }
  assert.deepEqual([...seen].filter(([, v]) => v.size > 2).map(([k]) => k), []);
});
