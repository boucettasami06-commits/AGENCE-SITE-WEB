import assert from "node:assert/strict";
import { test } from "node:test";
import { alerts, estimateLines, evolution, featureCosts, googleCalls, isMonth, monthsBack, monthView, profitability, providerSpend, toEur, userCosts, type ProviderRow, type RateRow, type Snapshot, type UsageRow } from "../src/lib/costs/calc";
import { parseCharges, parseEcb, websoltShare } from "../src/lib/costs/parse";

// Données inventées : aucun compte ni montant réel.
const M = "2026-12";
const provider = (id: string, over: Partial<ProviderRow> = {}): ProviderRow => ({ id, name: id, mode: "manuel", currency: "USD", monthly_cap: null, balance: null, balance_at: null, low_balance: null, note: null, sort: 1, active: true, sync_at: null, sync_ok_at: null, sync_error: null, ...over });
const rate = (prov: string, sku: string, price: number | null, free = 0): RateRow => ({ provider: prov, sku, label: sku, unit: "appel", price_micros: price, free_monthly: free, currency: "USD", verified: false });
const use = (over: Partial<UsageRow>): UsageRow => ({ month: M, owner_id: null, provider: "google_places", sku: "text_search_enterprise", feature: "telephone", calls: 0, hits: 0, errors: 0, cached: 0, units_in: 0, units_out: 0, est_micros: 0, ...over });
const snap = (over: Partial<Snapshot> = {}): Snapshot => ({
  month: M,
  settings: { fx: { usdEur: 0.9, at: "2026-12-26", source: "bce" }, alerts: { budgetPct: 80, dueDays: 7, monthlyBudget: null }, google: { enabled: true, globalMonthlyCap: 1000, userMonthlyCap: 50, cacheDays: 30 } },
  providers: [provider("anthropic"), provider("vercel"), provider("google_places"), provider("whop", { currency: "EUR" })],
  rates: [rate("google_places", "text_search_enterprise", 35000, 100), rate("google_places", "place_details_enterprise", 20000, 0), rate("anthropic", "claude-opus-5-5:entree", 5_000_000), rate("anthropic", "claude-opus-5-5:sortie", 25_000_000)],
  entries: [],
  consumption: [],
  usage: [],
  usageByOwner: [],
  plans: [{ id: "free", name: "Gratuit", priceCents: 0 }, { id: "starter", name: "Starter", priceCents: 2900 }, { id: "pro", name: "Pro", priceCents: 5900 }],
  subscriptions: [],
  beta: [],
  revenue: [],
  revenueByOwner: [],
  activity: [],
  sitesByMonth: [],
  accounts: [],
  ...over,
});
const NOW = new Date("2026-12-27T10:00:00Z");

test("mois glissants et format du mois", () => {
  assert.deepEqual(monthsBack("2027-02", 4), ["2026-11", "2026-12", "2027-01", "2027-02"]);
  assert.equal(isMonth("2026-12"), true);
  assert.equal(isMonth("2026-13"), false);
  assert.equal(isMonth("12-2026"), false);
});

test("conversion : jamais de taux inventé", () => {
  assert.equal(toEur(10, "EUR", { usdEur: null, at: null, source: null }), 10);
  assert.equal(toEur(10, "USD", { usdEur: null, at: null, source: null }), null);
  assert.equal(toEur(10, "USD", { usdEur: 0.9, at: null, source: "manuel" }), 9);
});

test("aucune donnée : aucune dépense affichée", () => {
  const s = providerSpend(snap(), "vercel", M);
  assert.deepEqual([s.basis, s.eur, s.usd], ["aucune", 0, 0]);
  const v = monthView(snap());
  assert.deepEqual([v.totalEur, v.realEur, v.estimatedEur, v.revenueEur], [0, 0, 0, 0]);
});

test("le relevé de l'API passe avant une facture saisie, qui passe avant l'estimation", () => {
  const usage = [use({ calls: 300 })];
  const bill = { id: "f1", provider_id: "google_places", kind: "facture" as const, label: null, period_start: "2026-12-01", period_end: "2026-12-31", amount: 4.2, currency: "USD" as const, source: "manuel" as const, status: "payee" as const, due_date: null, paid_at: null, reference: null };
  const est = providerSpend(snap({ usage }), "google_places", M);
  assert.deepEqual([est.basis, est.usd], ["estimation", 7], "(300 − 100 offerts) × 0,035 $");
  const billed = providerSpend(snap({ usage, entries: [bill] }), "google_places", M);
  assert.deepEqual([billed.basis, billed.usd], ["facture", 4.2]);
  const api = providerSpend(snap({ usage, entries: [bill], consumption: [{ month: M, provider: "google_places", currency: "USD", amount: 3.1, days: 20, last_day: "2026-12-20" }] }), "google_places", M);
  assert.deepEqual([api.basis, api.usd, api.through], ["api", 3.1, "2026-12-20"]);
  assert.equal(api.eur, 2.79);
});

test("Google : les erreurs ne sont pas comptées, le quota gratuit est déduit, jamais de montant négatif", () => {
  const lines = estimateLines(snap({ usage: [use({ calls: 80, errors: 10 }), use({ sku: "place_details_enterprise", calls: 5 })] }), "google_places", M);
  const search = lines.find((l) => l.sku === "text_search_enterprise")!;
  assert.deepEqual([search.units, search.free, search.amount], [70, 70, 0]);
  assert.equal(lines.find((l) => l.sku === "place_details_enterprise")!.amount, 0.1);
});

test("IA : tokens × prix par million ; sans tarif saisi, pas de montant et l'estimation est dite incomplète", () => {
  const usage = [use({ provider: "anthropic", sku: "claude-opus-5-5", feature: "conception", calls: 2, units_in: 200_000, units_out: 40_000 })];
  const lines = estimateLines(snap({ usage }), "anthropic", M);
  assert.equal(lines.find((l) => l.sku.endsWith(":entree"))!.amount, 1);
  assert.equal(lines.find((l) => l.sku.endsWith(":sortie"))!.amount, 1);
  const noRate = snap({ usage, rates: [rate("anthropic", "claude-opus-5-5:entree", null), rate("anthropic", "claude-opus-5-5:sortie", null)] });
  const s = providerSpend(noRate, "anthropic", M);
  assert.deepEqual([s.basis, s.usd, s.incomplete], ["estimation", 0, true]);
});

test("sans taux de change, les dollars restent hors du total en euros et sont signalés", () => {
  const s = snap({ settings: { fx: { usdEur: null } }, consumption: [{ month: M, provider: "vercel", currency: "USD", amount: 12, days: 27, last_day: "2026-12-27" }], entries: [{ id: "w", provider_id: "whop", kind: "facture", label: null, period_start: "2026-12-05", period_end: "2026-12-05", amount: 8, currency: "EUR", source: "manuel", status: "payee", due_date: null, paid_at: null, reference: null }] });
  const v = monthView(s);
  assert.deepEqual([v.totalEur, v.usdUnconverted], [8, 12]);
  assert.ok(alerts(s, "2026-12-27").some((a) => a.key.startsWith("taux:")));
});

test("vue du mois : réel et estimé sont séparés, revenus hors comptes de test déjà filtrés par la base", () => {
  const s = snap({
    consumption: [{ month: M, provider: "vercel", currency: "USD", amount: 10, days: 27, last_day: "2026-12-27" }],
    usage: [use({ calls: 300 })],
    revenue: [{ month: M, kind: "abonnement", cents: 5900, n: 1 }, { month: M, kind: "pack", cents: 1000, n: 1 }, { month: "2026-11", kind: "abonnement", cents: 2900, n: 1 }],
    sitesByMonth: [{ month: M, n: 4 }],
  });
  const v = monthView(s);
  assert.deepEqual([v.realEur, v.estimatedEur, v.totalEur, v.revenueEur, v.sites], [9, 6.3, 15.3, 69, 4]);
  const e = evolution(s, 3);
  assert.deepEqual(e.map((x) => x.month), ["2026-10", "2026-11", "2026-12"]);
  assert.deepEqual([e[1].revenueEur, e[1].spendEur, e[2].marginEur], [29, 0, 53.7]);
  const p = profitability(s, NOW);
  assert.equal(p.costPerSite, 3.83);
});

test("coût par compte : IA et Google au prorata des usages, dépenses communes à parts égales, comptes de test à part", () => {
  const s = snap({
    consumption: [{ month: M, provider: "vercel", currency: "USD", amount: 20, days: 27, last_day: "2026-12-27" }, { month: M, provider: "anthropic", currency: "USD", amount: 10, days: 27, last_day: "2026-12-27" }],
    usage: [use({ provider: "anthropic", sku: "claude-opus-5-5", feature: "conception", calls: 4, units_in: 400_000, units_out: 0 })],
    usageByOwner: [
      use({ owner_id: "a", provider: "anthropic", sku: "claude-opus-5-5", feature: "conception", calls: 3, units_in: 300_000 }),
      use({ owner_id: "t", provider: "anthropic", sku: "claude-opus-5-5", feature: "conception", calls: 1, units_in: 100_000 }),
    ],
    subscriptions: [{ ownerId: "a", planId: "pro", status: "active", periodEnd: "2027-01-10T00:00:00Z" }, { ownerId: "b", planId: "starter", status: "active", periodEnd: null }, { ownerId: "c", planId: "pro", status: "canceled", periodEnd: null }, { ownerId: "t", planId: "pro", status: "active", periodEnd: null }],
    beta: ["t"],
    revenueByOwner: [{ owner_id: "a", cents: 5900 }, { owner_id: "t", cents: 5900 }],
    revenue: [{ month: M, kind: "abonnement", cents: 5900, n: 1 }],
    activity: [{ owner_id: "a", sites: 2, prospects: 30, generations: 2, credits: 30 }],
    accounts: [{ ownerId: "a", email: "a@essai.example", createdAt: "2026-11-01" }],
  });
  const { users, sharedEur, activeAccounts } = userCosts(s, NOW);
  const by = Object.fromEntries(users.map((u) => [u.ownerId, u]));
  assert.equal(activeAccounts, 2, "a et b ; le compte de test et l'abonnement résilié ne comptent pas");
  // Dépense totale : 30 $ × 0,9 = 27 € ; IA 9 €, dont 3/4 pour a et 1/4 pour le compte de test ; reste 18 € à partager en deux.
  assert.equal(sharedEur, 18);
  assert.deepEqual([by.a.aiEur, by.a.sharedEur, by.a.costEur, by.a.revenueEur, by.a.marginEur], [6.75, 9, 15.75, 59, 43.25]);
  assert.deepEqual([by.b.aiEur, by.b.sharedEur, by.b.costEur, by.b.marginEur], [0, 9, 9, -9]);
  assert.deepEqual([by.t.beta, by.t.aiEur, by.t.sharedEur, by.t.revenueEur], [true, 2.25, 0, 0]);
  assert.equal(by.c, undefined);
  assert.deepEqual([by.a.email, by.a.sites, by.a.tokens, by.a.planName], ["a@essai.example", 2, 300_000, "Pro"]);
  // La somme des coûts par compte retombe sur la dépense totale.
  assert.equal(Math.round(users.reduce((n, u) => n + u.costEur, 0) * 100) / 100, 27);
  const p = profitability(s, NOW);
  const pro = p.plans.find((x) => x.planId === "pro")!;
  assert.deepEqual([pro.subscribers, pro.costPerSubscriber, pro.marginPerSubscriber, pro.projected, pro.mrrEur], [1, 15.75, 43.25, false, 59]);
  assert.deepEqual([p.marginEur, p.mrrEur, p.mrrMarginEur, p.costPerActiveAccount], [32, 88, 61, 13.5]);
});

test("offre sans abonné : la marge est une projection, dite comme telle", () => {
  const p = profitability(snap(), NOW);
  assert.ok(p.plans.every((x) => x.projected && x.subscribers === 0));
  assert.equal(p.plans.find((x) => x.planId === "starter")!.marginPerSubscriber, 29);
  assert.equal(p.costPerActiveAccount, null);
  assert.equal(p.marginPct, null);
});

test("coût par fonctionnalité : usages regroupés, estimation avant quota gratuit", () => {
  const f = featureCosts(snap({ usage: [use({ calls: 10, hits: 6, cached: 4 }), use({ feature: "verification", calls: 20, errors: 2 }), use({ feature: "telephone", sku: "place_details_enterprise", calls: 5 })] }));
  const tel = f.find((x) => x.feature === "telephone")!;
  assert.deepEqual([tel.calls, tel.hits, tel.cached, tel.estimate], [15, 6, 4, 0.45]);
  assert.equal(f.find((x) => x.feature === "verification")!.estimate, 0.63);
});

test("alertes : plafond approché puis dépassé, solde bas, facture à échéance et en retard, plafond Google", () => {
  const base = {
    providers: [provider("anthropic", { name: "Anthropic", monthly_cap: 50, balance: 4, low_balance: 5, balance_at: "2026-12-20T00:00:00Z" }), provider("vercel", { name: "Vercel", sync_error: "Jeton refusé (403)." }), provider("google_places"), provider("whop", { currency: "EUR" })],
    entries: [
      { id: "e1", provider_id: "vercel", kind: "facture" as const, label: null, period_start: "2026-12-01", period_end: "2026-12-31", amount: 20, currency: "USD" as const, source: "manuel" as const, status: "a_payer" as const, due_date: "2026-12-30", paid_at: null, reference: "INV-1" },
      { id: "e2", provider_id: "whop", kind: "facture" as const, label: null, period_start: "2026-11-01", period_end: "2026-11-30", amount: 9, currency: "EUR" as const, source: "manuel" as const, status: "a_payer" as const, due_date: "2026-12-10", paid_at: null, reference: null },
      { id: "e3", provider_id: "whop", kind: "facture" as const, label: null, period_start: "2026-11-01", period_end: "2026-11-30", amount: 9, currency: "EUR" as const, source: "manuel" as const, status: "payee" as const, due_date: "2026-12-01", paid_at: "2026-12-01", reference: null },
    ],
    usage: [use({ calls: 850 })],
  };
  const warn = alerts(snap({ ...base, consumption: [{ month: M, provider: "anthropic", currency: "USD", amount: 41, days: 27, last_day: "2026-12-27" }] }), "2026-12-27");
  const keys = warn.map((a) => a.key);
  assert.ok(keys.includes("plafond:anthropic:2026-12:80"));
  assert.ok(keys.includes("solde:anthropic:2026-12-20"));
  assert.ok(keys.includes("sync:vercel:2026-12-27"));
  assert.ok(keys.includes("facture:e1:echeance"));
  assert.ok(keys.includes("facture:e2:retard"));
  assert.ok(!keys.some((k) => k.startsWith("facture:e3")), "une facture payée n'alerte jamais");
  assert.ok(keys.includes("google:2026-12:80"));
  assert.equal(warn[0].level, "critique", "les alertes critiques d'abord");
  const over = alerts(snap({ ...base, settings: { fx: { usdEur: 0.9 }, alerts: { budgetPct: 80, dueDays: 7, monthlyBudget: 40 }, google: { enabled: false } }, consumption: [{ month: M, provider: "anthropic", currency: "USD", amount: 60, days: 27, last_day: "2026-12-27" }] }), "2026-12-27");
  assert.ok(over.some((a) => a.key === "plafond:anthropic:2026-12:100" && a.level === "critique"));
  assert.ok(over.some((a) => a.key === "budget:2026-12:100"));
  assert.ok(!over.some((a) => a.key.startsWith("google:")), "Google éteint : pas d'alerte de plafond Google");
  assert.equal(googleCalls(snap(base)), 850);
  assert.deepEqual(alerts(snap(), "2026-12-27"), []);
});

/* ---------- Lecture des réponses des fournisseurs ---------- */

test("taux de la BCE : inverse du cours publié, avec sa date ; document illisible : rien", () => {
  const xml = `<gesmes:Envelope><Cube><Cube time='2026-12-24'><Cube currency='USD' rate='1.0500'/><Cube currency='JPY' rate='160.1'/></Cube></Cube></gesmes:Envelope>`;
  assert.deepEqual(parseEcb(xml), { usdEur: 0.9524, at: "2026-12-24" });
  assert.equal(parseEcb("<html>indisponible</html>"), null);
  assert.equal(parseEcb(`<Cube time='2026-12-24'><Cube currency='USD' rate='0'/></Cube>`), null);
});

test("relevé Vercel : seules les charges du projet et la part réglée des frais d'équipe sont comptées", () => {
  const body = [
    JSON.stringify({ BilledCost: 0.12, BillingCurrency: "USD", Tags: { ProjectId: "prj_websolt" } }),
    JSON.stringify({ BilledCost: 1.18, BillingCurrency: "USD", Tags: { ProjectId: "prj_autre" } }),
    JSON.stringify({ BilledCost: 0.645, BillingCurrency: "USD", Tags: {} }),
    "ligne illisible",
    JSON.stringify({ BilledCost: "0.03", BillingCurrency: "USD", Tags: { ProjectId: "prj_websolt" } }),
  ].join("\n");
  const charges = parseCharges(body);
  assert.equal(charges.length, 4);
  assert.deepEqual(websoltShare(charges, "prj_websolt", 100), { project: 0.15, team: 0.645, total: 0.795, currency: "USD" });
  assert.deepEqual(websoltShare(charges, "prj_websolt", 20), { project: 0.15, team: 0.129, total: 0.279, currency: "USD" });
  assert.deepEqual(websoltShare(charges, "prj_websolt", 0), { project: 0.15, team: 0, total: 0.15, currency: "USD" });
  assert.deepEqual(websoltShare([], "prj_websolt", 100), { project: 0, team: 0, total: 0, currency: null });
  assert.equal(parseCharges(JSON.stringify([{ BilledCost: 1, BillingCurrency: "USD" }])).length, 1);
  assert.deepEqual(parseCharges(""), []);
});
