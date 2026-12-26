import assert from "node:assert/strict";
import { test } from "node:test";
import { consumeLocal, consumptionOrder, expiringSoon, lowCredits, usedSince, walletBalance, type CreditLot, type LedgerEntry } from "../src/lib/billing/engine";

const NOW = new Date("2026-12-26T12:00:00Z");
const lot = (id: string, origin: CreditLot["origin"], remaining: number, expiresAt: string | null, wallet: CreditLot["wallet"] = "prospect"): CreditLot =>
  ({ id, wallet, origin, granted: remaining, remaining, grantedAt: "2026-12-01T00:00:00Z", expiresAt, ref: null } as unknown as CreditLot);
let n = 0;
const newId = () => `e${++n}`;

test("ordre de consommation : inclus, puis reportés, puis achetés ; à rang égal, l'échéance la plus proche", () => {
  const lots = [
    lot("achat", "purchase", 5, "2027-06-01T00:00:00Z"),
    lot("report-tard", "rollover", 5, "2027-03-01T00:00:00Z"),
    lot("mois", "monthly", 5, "2027-01-01T00:00:00Z"),
    lot("report-tot", "rollover", 5, "2027-02-01T00:00:00Z"),
  ];
  assert.deepEqual(consumptionOrder(lots, "prospect", NOW).map((l) => l.id), ["mois", "report-tot", "report-tard", "achat"]);
});

test("un lot expiré ou vide ne compte plus, et les deux portefeuilles sont séparés", () => {
  const lots = [
    lot("expire", "monthly", 50, "2026-12-01T00:00:00Z"),
    lot("vide", "monthly", 0, "2027-01-01T00:00:00Z"),
    lot("bon", "purchase", 7, "2027-01-01T00:00:00Z"),
    lot("generation", "monthly", 20, "2027-01-01T00:00:00Z", "generation"),
  ];
  assert.deepEqual(walletBalance(lots, "prospect", NOW), { total: 7, included: 0, rollover: 0, purchased: 7, adjustment: 0, bonus: 0 });
  assert.equal(walletBalance(lots, "generation", NOW).total, 20);
});

test("débit : une même référence n'est débitée qu'une fois", () => {
  const start = { lots: [lot("mois", "monthly", 3, "2027-01-01T00:00:00Z")], ledger: [] as LedgerEntry[] };
  const first = consumeLocal(start, "prospect", "prospect", ["p1", "p2", "p1"], newId, NOW)!;
  assert.equal(first.charged, 2);
  assert.equal(walletBalance(first.lots, "prospect", NOW).total, 1);
  const again = consumeLocal(first, "prospect", "prospect", ["p1", "p2"], newId, NOW)!;
  assert.equal(again.charged, 0);
  assert.equal(walletBalance(again.lots, "prospect", NOW).total, 1);
});

test("débit : solde insuffisant → rien n'est débité, le solde ne devient jamais négatif", () => {
  const start = { lots: [lot("mois", "monthly", 2, "2027-01-01T00:00:00Z")], ledger: [] as LedgerEntry[] };
  assert.equal(consumeLocal(start, "prospect", "prospect", ["a", "b", "c"], newId, NOW), null);
  assert.equal(walletBalance(start.lots, "prospect", NOW).total, 2);
  assert.equal(start.ledger.length, 0);
});

test("débit : les crédits inclus partent avant les crédits achetés", () => {
  const start = { lots: [lot("achat", "purchase", 2, "2027-06-01T00:00:00Z"), lot("mois", "monthly", 1, "2027-01-01T00:00:00Z")], ledger: [] as LedgerEntry[] };
  const out = consumeLocal(start, "prospect", "prospect", ["a", "b"], newId, NOW)!;
  assert.deepEqual(out.ledger.map((e) => e.lotId), ["mois", "achat"]);
  assert.equal(out.lots.find((l) => l.id === "achat")!.remaining, 1);
});

test("débit : le lot d'origine n'est pas modifié (pas d'effet de bord)", () => {
  const start = { lots: [lot("mois", "monthly", 3, "2027-01-01T00:00:00Z")], ledger: [] as LedgerEntry[] };
  consumeLocal(start, "prospect", "prospect", ["x"], newId, NOW);
  assert.equal(start.lots[0].remaining, 3);
});

test("consommation du mois, alerte de solde bas, crédits bientôt expirés", () => {
  const ledger = [
    { id: "1", wallet: "prospect", lotId: "l", delta: -1, reason: "prospect", ref: "a", note: null, createdAt: "2026-12-10T00:00:00Z" },
    { id: "2", wallet: "prospect", lotId: "l", delta: -1, reason: "prospect", ref: "b", note: null, createdAt: "2026-11-10T00:00:00Z" },
    { id: "3", wallet: "prospect", lotId: "l", delta: 5, reason: "adjustment", ref: null, note: "geste", createdAt: "2026-12-11T00:00:00Z" },
    { id: "4", wallet: "generation", lotId: "g", delta: -1, reason: "generation", ref: "s", note: null, createdAt: "2026-12-12T00:00:00Z" },
  ] as unknown as LedgerEntry[];
  assert.equal(usedSince(ledger, "prospect", "2026-12-01T00:00:00Z"), 1);
  assert.equal(usedSince(ledger, "prospect", null), 2);
  assert.equal(lowCredits(20, 100), true);
  assert.equal(lowCredits(21, 100), false);
  assert.equal(lowCredits(0, 0), false);
  const soon = expiringSoon([lot("proche", "rollover", 4, "2027-01-02T00:00:00Z"), lot("loin", "purchase", 9, "2027-06-01T00:00:00Z")], 14, NOW);
  assert.deepEqual(soon.map((x) => x.n), [4]);
});
