import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanErrorMessage, cleanRoute } from "../src/lib/error-log";
import { hasPassword, passwordProblem } from "../src/lib/account";
import { allow, clientIp, ipMark, LIMITS } from "../src/lib/rate-limit";

test("journal des pannes : aucune donnée personnelle ne sort", () => {
  const m = cleanErrorMessage("Échec pour jean.dupont@exemple.fr (compte 4bb0f027-c554-4b14-9484-aac919b9f5ba), tél. 06 12 34 56 78\n  suite");
  assert.equal(m.includes("@"), false);
  assert.equal(/4bb0f027/.test(m), false);
  assert.equal(/06 12/.test(m), false);
  assert.equal(m.includes("\n"), false);
  assert.equal(cleanErrorMessage("x".repeat(900)).length, 400);
  assert.equal(cleanRoute("/app/prospects/4bb0f027-c554-4b14-9484-aac919b9f5ba?q=dupont"), "/app/prospects/[id]");
});

test("mot de passe : règles", () => {
  assert.match(passwordProblem("court")!, /8 caractères/);
  assert.match(passwordProblem("assez-long-1", "assez-long-2")!, /identiques/);
  assert.equal(passwordProblem("assez-long-1", "assez-long-1"), null);
  assert.equal(hasPassword({ app_metadata: { providers: ["email", "google"] } }), true);
  assert.equal(hasPassword({ app_metadata: { providers: ["google"] } }), false);
  assert.equal(hasPassword(null), false);
});

test("limites d'appels : l'adresse n'est jamais gardée en clair", () => {
  const mark = ipMark("203.0.113.7");
  assert.equal(mark.includes("203.0.113.7"), false);
  assert.equal(mark, ipMark("203.0.113.7"));
  assert.notEqual(mark, ipMark("203.0.113.8"));
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })), "203.0.113.7");
  assert.equal(clientIp(new Headers()), "inconnue");
});

test("limites d'appels : au-delà du plafond, l'appel est refusé (compteur de secours, sans base)", async () => {
  for (const k of ["NEXT_PUBLIC_SUPABASE_URL", "DOMAIN_SWEEP_KEY"]) delete process.env[k];
  const who = `test-${Date.now()}`;
  for (let i = 0; i < LIMITS.demo.max; i++) assert.equal(await allow("demo", who), true, `appel ${i + 1}`);
  assert.equal(await allow("demo", who), false);
  // Un autre visiteur n'est pas touché.
  assert.equal(await allow("demo", `${who}-autre`), true);
});
