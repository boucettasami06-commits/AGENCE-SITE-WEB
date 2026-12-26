import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_PLANS, hasFeature, planById, requiredPlan, rolloverCap, sectorAllowed } from "../src/lib/billing/plans";
import { activePromo, firstMonthCents, LAUNCH_OFFER } from "../src/lib/billing/promo";
import { discoveryOpen } from "../src/lib/billing/discovery";

const plan = (id: string) => planById(DEFAULT_PLANS, id);

test("prix et quotas de référence : toute modification doit être voulue", () => {
  const ref = { starter: [2900, 100, 20], pro: [5900, 500, 100], business: [9900, 1500, 300] } as const;
  for (const [id, [price, prospects, generations]] of Object.entries(ref)) {
    const p = plan(id);
    assert.equal(p.priceCents, price, `prix ${id}`);
    assert.equal(p.prospectQuota, prospects, `prospects ${id}`);
    assert.equal(p.generationQuota, generations, `générations ${id}`);
  }
  assert.equal(plan("decouverte").priceCents, 0);
  assert.equal(plan("decouverte").prospectQuota, 0);
});

test("offre inconnue : traitée comme « sans abonnement », jamais comme une offre payante", () => {
  assert.equal(plan("inconnue").id, "decouverte");
  assert.equal(planById(DEFAULT_PLANS, null).id, "decouverte");
});

test("droits par offre", () => {
  const rights = {
    starter: { business_plan: false, quotes: false, team: false, from_prospect: false },
    pro: { business_plan: true, quotes: false, team: false, from_prospect: true },
    business: { business_plan: true, quotes: true, team: true, from_prospect: true },
  } as const;
  for (const [id, r] of Object.entries(rights)) for (const [f, expected] of Object.entries(r)) assert.equal(hasFeature(plan(id), f as never), expected, `${id} · ${f}`);
});

test("devis et factures : l'offre minimale est Business ; plan d'action : Pro", () => {
  assert.equal(requiredPlan(DEFAULT_PLANS, { feature: "quotes" })?.id, "business");
  assert.equal(requiredPlan(DEFAULT_PLANS, { feature: "business_plan" })?.id, "pro");
});

test("métiers : familles principales pour Starter et Pro, tout pour Business", () => {
  assert.equal(sectorAllowed(plan("starter"), "restauration"), true);
  assert.equal(sectorAllowed(plan("pro"), "immobilier"), false);
  assert.equal(sectorAllowed(plan("business"), "immobilier"), true);
});

test("report des crédits prospects : plafonné à deux fois le quota", () => {
  assert.equal(rolloverCap(plan("starter")), 200);
  assert.equal(rolloverCap(plan("pro")), 1000);
  assert.equal(rolloverCap(plan("business")), 3000);
});

test("offre de lancement : −17 % sur le premier mois, arrondi à l'euro", () => {
  assert.equal(LAUNCH_OFFER.percent, 17);
  const promo = { percent: 17 };
  assert.equal(firstMonthCents(2900, promo), 2400);
  assert.equal(firstMonthCents(5900, promo), 4900);
  assert.equal(firstMonthCents(9900, promo), 8200);
  assert.equal(firstMonthCents(5900, null), 5900);
});

test("offre de lancement : coupée, hors période ou date invalide → tarif habituel", () => {
  const now = new Date("2026-12-26T12:00:00Z");
  assert.equal(activePromo(now, { PROMO_ACTIVE: "0" }), null);
  assert.equal(activePromo(now, { PROMO_DEBUT: "2027-01-01" }), null);
  assert.equal(activePromo(now, { PROMO_FIN: "2026-12-01" }), null);
  assert.equal(activePromo(now, { PROMO_FIN: "pas-une-date" }), null);
  assert.equal(activePromo(now, { PROMO_DEBUT: "2026-12-01", PROMO_FIN: "2026-12-31" })?.percent, 17);
  // Le dernier jour est inclus jusqu'à 23 h 59, heure de Paris.
  assert.notEqual(activePromo(new Date("2026-12-31T22:30:00Z"), { PROMO_FIN: "2026-12-31" }), null);
  assert.equal(activePromo(new Date("2026-12-31T23:30:00Z"), { PROMO_FIN: "2026-12-31" }), null);
});

test("compte sans abonnement : pages ouvertes et pages fermées", () => {
  for (const open of ["/app/explorer", "/app/modeles/utiliser", "/app/abonnement", "/app/entreprise", "/app/credits/acheter"]) assert.equal(discoveryOpen(open), true, open);
  for (const closed of ["/app/prospects", "/app/documents", "/app/tableau", "/app/suivi", "/app/equipe"]) assert.equal(discoveryOpen(closed), false, closed);
});
