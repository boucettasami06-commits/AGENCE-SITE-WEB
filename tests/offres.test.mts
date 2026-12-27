import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_PLANS, hasFeature, planById, requiredPlan, sectorAllowed } from "../src/lib/billing/plans";
import { activePromo, firstMonthCents, LAUNCH_OFFER, promoFor } from "../src/lib/billing/promo";
import { DEFAULT_PACKS } from "../src/lib/billing/engine";
import { groupOf, NAV } from "../src/components/app/nav";
import { discoveryOpen } from "../src/lib/billing/discovery";

const plan = (id: string) => planById(DEFAULT_PLANS, id);

test("prix et quotas de référence : toute modification doit être voulue", () => {
  const ref = { starter: [2900, 300, 20, 1], pro: [5900, 1000, 60, 3], business: [9900, 3000, 150, 7] } as const;
  for (const [id, [price, prospects, generations, users]] of Object.entries(ref)) {
    const p = plan(id);
    assert.equal(p.priceCents, price, `prix ${id}`);
    assert.equal(p.prospectQuota, prospects, `prospects ${id}`);
    assert.equal(p.generationQuota, generations, `jetons ${id}`);
    assert.equal(p.features.users, users, `utilisateurs ${id}`);
    assert.equal(p.rolloverMonths, 0, `report ${id}`);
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
    starter: { business_plan: true, quotes: false, team: false, from_prospect: true },
    pro: { business_plan: true, quotes: true, team: true, from_prospect: true },
    business: { business_plan: true, quotes: true, team: true, from_prospect: true },
  } as const;
  for (const [id, r] of Object.entries(rights)) for (const [f, expected] of Object.entries(r)) assert.equal(hasFeature(plan(id), f as never), expected, `${id} · ${f}`);
});

test("devis, factures et équipe : dès Pro ; objectif de chiffre d'affaires : dès Starter", () => {
  assert.equal(requiredPlan(DEFAULT_PLANS, { feature: "quotes" })?.id, "pro");
  assert.equal(requiredPlan(DEFAULT_PLANS, { feature: "business_plan" })?.id, "starter");
  assert.equal(requiredPlan(DEFAULT_PLANS, { feature: "team" })?.id, "pro");
});

test("métiers : familles principales pour Starter et Pro, tout pour Business", () => {
  assert.equal(sectorAllowed(plan("starter"), "restauration"), true);
  assert.equal(sectorAllowed(plan("pro"), "immobilier"), false);
  assert.equal(sectorAllowed(plan("business"), "immobilier"), true);
});

test("packs : quantités et prix de référence", () => {
  assert.deepEqual(DEFAULT_PACKS.map((p) => [p.wallet, p.quantity, p.priceCents]), [
    ["generation", 5, 990], ["generation", 15, 2490], ["generation", 30, 3990], ["generation", 75, 7990],
    ["prospect", 250, 690], ["prospect", 1000, 1990], ["prospect", 3000, 4990],
  ]);
  assert.ok(DEFAULT_PACKS.every((p) => p.validityMonths === 12));
});

test("offre de lancement : Pro uniquement, 49 € le premier mois", () => {
  const promo = { percent: LAUNCH_OFFER.percent };
  const first = (id: string) => firstMonthCents(plan(id).priceCents, promoFor(promo, id));
  assert.equal(first("pro"), 4900);
  assert.equal(first("starter"), 2900);
  assert.equal(first("business"), 9900);
  assert.equal(promoFor(null, "pro"), null);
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
  for (const open of ["/app/explorer", "/app/modeles/utiliser", "/app/abonnement", "/app/entreprise", "/app/credits", "/app/credits/acheter", "/app/faq"]) assert.equal(discoveryOpen(open), true, open);
  for (const closed of ["/app/prospects", "/app/documents", "/app/tableau", "/app/suivi", "/app/equipe"]) assert.equal(discoveryOpen(closed), false, closed);
});

test("menu : abonnement, jetons et crédits, parrainage puis FAQ, chacun dans sa rubrique", () => {
  assert.deepEqual(NAV.slice(-4).map((g) => g.label), ["Abonnement", "Jetons / Crédits", "Parrainage", "FAQ"]);
  assert.equal(groupOf("/app/credits/acheter")?.id, "credits");
  assert.equal(groupOf("/app/faq")?.id, "faq");
});
