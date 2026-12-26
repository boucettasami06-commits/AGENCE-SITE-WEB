import assert from "node:assert/strict";
import { test } from "node:test";
import { consumeLocal, consumptionOrder, walletBalance, type CreditLot, type LedgerEntry } from "../src/lib/billing/engine";
import { bonusText, euros, rewardText, shareLinks, shownStatus, validCode, type ReferralRow } from "../src/lib/referral/view";

const NOW = new Date("2027-01-15T12:00:00Z");
const lot = (id: string, origin: CreditLot["origin"], remaining: number, expiresAt: string | null): CreditLot => ({ id, wallet: "generation", origin, quantity: remaining, remaining, grantedAt: "2027-01-01T00:00:00Z", expiresAt, ref: id });

test("bonus de parrainage : consommés après le solde mensuel et avant les packs achetés", () => {
  const lots = [lot("achat", "purchase", 5, "2027-12-01T00:00:00Z"), lot("bonus", "bonus", 5, "2027-04-01T00:00:00Z"), lot("mois", "monthly", 2, "2027-02-01T00:00:00Z")];
  assert.deepEqual(consumptionOrder(lots, "generation", NOW).map((l) => l.id), ["mois", "bonus", "achat"]);
  let id = 0;
  const out = consumeLocal({ lots, ledger: [] as LedgerEntry[] }, "generation", "generation", ["a", "b", "c", "d"], () => String(++id), NOW)!;
  const left = Object.fromEntries(out.lots.map((l) => [l.id, l.remaining]));
  assert.deepEqual(left, { achat: 5, bonus: 3, mois: 0 });
});

test("bonus de parrainage : comptés à part dans le solde, sans toucher au quota mensuel", () => {
  const lots = [lot("mois", "monthly", 20, "2027-02-01T00:00:00Z"), lot("bonus", "bonus", 5, "2027-04-01T00:00:00Z"), lot("vieux", "bonus", 9, "2027-01-10T00:00:00Z")];
  const b = walletBalance(lots, "generation", NOW);
  assert.equal(b.included, 20);
  assert.equal(b.bonus, 5, "un bonus expiré ne compte plus");
  assert.equal(b.total, 25);
});

test("montants et libellés des récompenses", () => {
  assert.equal(euros(500), "5 €");
  assert.equal(euros(990), "9,90 €");
  assert.equal(bonusText({ generation: 10, prospect: 150 }), "10 jetons bonus et 150 crédits CRM bonus");
  assert.equal(bonusText({ generation: 1 }), "1 jeton bonus");
  assert.equal(rewardText({ kind: "reduction", amount: 500, option: "starter" }), "5 € de réduction sur la facture Starter");
  assert.equal(rewardText({ kind: "reduction", amount: 1000, option: "pro" }), "10 € de réduction sur le premier mois Pro");
  assert.equal(rewardText({ kind: "reduction", amount: 0, option: null }), "Réduction sur ta facture");
});

test("code de lien : lettres majuscules et chiffres seulement", () => {
  assert.ok(validCode("12EEBD20"));
  for (const bad of ["abc12345", "AB", "ABCDEFGHIJKLM", "AB CD12", "../../x", null, undefined, 42]) assert.equal(validCode(bad), false);
});

const row = (over: Partial<ReferralRow>): ReferralRow => ({
  id: "r", label: "ma•••@exemple.example", test: false, signed_up_at: "2027-01-01T10:00:00Z", plan: null, path: null, status: "inscrit", joined_at: null,
  validate_after: null, validated_at: null, cancel_reason: null, note: null, subscription: null, gift: [], reward: [], ...over,
});

test("statuts affichés : une réduction n'est jamais montrée comme acquise avant d'être appliquée", () => {
  assert.equal(shownStatus(row({})).label, "Inscription réalisée");
  assert.equal(shownStatus(row({ status: "paiement_attente" })).label, "Abonnement en attente de paiement");
  const confirmed = shownStatus(row({ status: "confirme", path: "abonnement", validate_after: "2027-01-20T10:00:00Z" }));
  assert.equal(confirmed.label, "Paiement confirmé");
  assert.match(confirmed.detail!, /Récompense en attente de validation jusqu'au 20 janvier/);
  assert.equal(shownStatus(row({ status: "valide", reward: [{ kind: "reduction", amount: 0, status: "a_choisir" }] })).label, "Récompense en attente de validation");
  assert.equal(shownStatus(row({ status: "valide", reward: [{ kind: "reduction", amount: 500, option: "starter", status: "en_attente" }] })).label, "Récompense en attente de validation");
  assert.equal(shownStatus(row({ status: "valide", reward: [{ kind: "reduction", amount: 500, option: "starter", status: "appliquee" }] })).label, "Récompense créditée");
  assert.equal(shownStatus(row({ status: "valide", reward: [{ kind: "jetons", amount: 10, status: "creditee" }] })).label, "Récompense créditée");
  assert.equal(shownStatus(row({ status: "valide", reward: [{ kind: "jetons", amount: 10, status: "annulee" }] })).label, "Annulée ou non éligible");
  assert.equal(shownStatus(row({ status: "valide", note: "Plafond mensuel atteint" })).detail, "Plafond mensuel atteint");
  assert.equal(shownStatus(row({ status: "annule", cancel_reason: "Paiement remboursé" })).label, "Annulée ou non éligible");
});

test("vocabulaire : le mot proscrit n'apparaît dans aucun libellé", () => {
  const all = [
    ...["inscrit", "paiement_attente", "confirme", "valide", "annule"].flatMap((status) => (["abonnement", "equipe", null] as const).map((path) => shownStatus(row({ status: status as ReferralRow["status"], path })))).flatMap((s) => [s.label, s.detail ?? ""]),
    Object.values(shareLinks("https://websolt.app/p/ABCDEF12")).map(decodeURIComponent).join(" "),
  ].join(" ");
  assert.doesNotMatch(all, /filleul/i);
});

test("partage : le lien personnel est dans chaque message", () => {
  const s = shareLinks("https://websolt.app/p/ABCDEF12");
  for (const link of Object.values(s)) assert.ok(decodeURIComponent(link).includes("https://websolt.app/p/ABCDEF12"));
  assert.ok(s.whatsapp.startsWith("https://wa.me/?text="));
  assert.ok(s.email.startsWith("mailto:?subject="));
});
