import assert from "node:assert/strict";
import { test } from "node:test";
import { canEdit, docNumber, issuerReady, missingMentions, totals, EMPTY_ISSUER } from "../src/lib/documents";
import { goalPlan } from "../src/lib/goals";

const line = (label: string, qty: number, unitPrice: number) => ({ id: label, label, qty, unitPrice }) as never;

test("totaux : hors taxes, TVA et TTC arrondis au centime", () => {
  assert.deepEqual(totals({ lines: [line("Site", 1, 890), line("Hébergement", 12, 9.9)], vatRate: 20 }), { ht: 1008.8, vat: 201.76, ttc: 1210.56 });
  assert.deepEqual(totals({ lines: [line("a", 3, 33.33)], vatRate: 20 }), { ht: 99.99, vat: 20, ttc: 119.99 });
  assert.deepEqual(totals({ lines: [line("a", 1, 500)], vatRate: 0 }), { ht: 500, vat: 0, ttc: 500 });
  assert.deepEqual(totals({ lines: [], vatRate: 20 }), { ht: 0, vat: 0, ttc: 0 });
});

test("numéros : D-AAAA-0001 pour un devis, F-AAAA-0001 pour une facture", () => {
  assert.equal(docNumber("devis", 2026, 1), "D-2026-0001");
  assert.equal(docNumber("facture", 2027, 123), "F-2027-0123");
  assert.equal(docNumber("facture", 2027, 12345), "F-2027-12345");
});

test("seul un brouillon se modifie", () => {
  assert.equal(canEdit({ status: "brouillon" } as never), true);
  for (const s of ["envoye", "accepte", "paye", "refuse", "annule"]) assert.equal(canEdit({ status: s } as never), false, s);
});

test("mentions manquantes avant envoi", () => {
  const issuer = { ...EMPTY_ISSUER, name: "Atelier Web", address: "1 rue des Tests", city: "Lyon", siret: "00000000000000" };
  const data = { issuer, client: { name: "Boulangerie Test" }, lines: [line("Site vitrine", 1, 900)], vatRate: 0 };
  assert.deepEqual(missingMentions({ kind: "facture", data } as never), []);
  assert.deepEqual(missingMentions({ kind: "facture", data: { ...data, vatRate: 20 } } as never), ["votre numéro de TVA"]);
  assert.deepEqual(missingMentions({ kind: "devis", data: { ...data, issuer: EMPTY_ISSUER, client: { name: "" }, lines: [] } } as never), [
    "votre nom ou raison sociale", "votre adresse", "votre numéro SIRET", "le nom du client", "au moins une ligne",
  ]);
  assert.equal(issuerReady(issuer as never), true);
  assert.equal(issuerReady(EMPTY_ISSUER), false);
});

test("plan d'action : du revenu visé au nombre de prises de contact", () => {
  const p = goalPlan({ monthly: 3000, avgPrice: 600, daysPerWeek: 5 }, { contactToRdv: 15, rdvToQuote: 60, quoteToSale: 40 });
  assert.equal(p.sales, 5);
  assert.equal(p.quotes, 13);
  assert.equal(p.rdv, 22);
  assert.equal(p.contacts, 147);
  assert.equal(p.workDays, 22);
  assert.equal(p.perDay, 7);
  // Un objectif inférieur au prix d'un site demande quand même une vente.
  assert.equal(goalPlan({ monthly: 100, avgPrice: 900, daysPerWeek: 5 }, { contactToRdv: 15, rdvToQuote: 60, quoteToSale: 40 }).sales, 1);
});
