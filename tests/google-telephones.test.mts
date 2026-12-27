import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { DEFAULT_SETTINGS, parseSettings } from "../src/lib/costs/meter";
import { GoogleError } from "../src/lib/providers/google";
import { cacheFresh, lookupPhones, placeKey, placeOnly, resetGooglePause, SKU_DETAILS, SKU_SEARCH, type CacheRow, type PhoneIO, type PhoneQuery } from "../src/lib/providers/google-phones";
import { needsGooglePhone, needsSiteCheck, SITE_CHECK_VERSION } from "../src/lib/site-check";
import type { Prospect } from "../src/lib/types";

// Commerces inventés : numéros de la plage réservée à la fiction.
const NOW = Date.parse("2026-12-27T10:00:00Z");
const DAY = 86_400_000;
const shop = (n: number, extra: Partial<PhoneQuery> = {}): PhoneQuery => ({ id: `c${n}`, name: `Salon Essai ${n}`, address: `${n} rue de l'Essai`, postalCode: "69002", city: "Lyon", ...extra });

/** Faux monde extérieur : mémoire, plafonds et Google simulés, avec le relevé de chaque appel. */
function world(opts: { enabled?: boolean; key?: boolean; cacheDays?: number; budget?: number; cache?: CacheRow[]; google?: (b: PhoneQuery | string) => { placeId: string | null; phone: string | null; website: string | null } | null } = {}) {
  const log = { search: [] as string[], details: [] as string[], reserve: [] as [string, number][], put: [] as Omit<CacheRow, "checkedAt">[], report: [] as [string, Record<string, number | undefined>][], flag: [] as (string | null)[] };
  let budget = opts.budget ?? 1000;
  const cache = new Map((opts.cache ?? []).map((r) => [r.key, r]));
  const answer = opts.google ?? (() => ({ placeId: "ChIJessai", phone: "04 99 00 00 01", website: null }));
  const io: PhoneIO = {
    settings: async () => ({ enabled: opts.enabled ?? true, key: opts.key ?? true, globalMonthlyCap: 1000, userMonthlyCap: 50, cacheDays: opts.cacheDays ?? 30, photos: false }),
    cacheGet: async (keys) => keys.flatMap((k) => (cache.has(k) ? [cache.get(k)!] : [])),
    cachePut: async (rows) => void log.put.push(...rows),
    reserve: async (_owner, sku, _feature, n) => {
      const ok = Math.min(n, budget);
      budget -= ok;
      log.reserve.push([sku, ok]);
      return ok;
    },
    report: async (_owner, sku, _feature, u) => void log.report.push([sku, u]),
    search: async (b) => {
      log.search.push(b.id);
      return answer(b);
    },
    details: async (id) => {
      log.details.push(id);
      return answer(id);
    },
    flag: async (e) => void log.flag.push(e),
    now: () => NOW,
  };
  return { io, log };
}
const row = (b: PhoneQuery, status: CacheRow["status"], ageDays: number, extra: Partial<CacheRow> = {}): CacheRow => ({ key: placeKey(b), placeId: "ChIJmemo", status, phone: status === "trouve" ? "04 99 00 00 02" : null, website: null, checkedAt: new Date(NOW - ageDays * DAY).toISOString(), ...extra });

beforeEach(() => resetGooglePause());

test("Google éteint par l'administrateur : aucune recherche, aucun appel payant", async () => {
  const { io, log } = world({ enabled: false });
  const out = await lookupPhones("u1", [shop(1), shop(2)], "telephone", io);
  assert.deepEqual(Object.values(out).map((a) => a.status), ["desactive", "desactive"]);
  assert.equal(log.search.length + log.details.length + log.reserve.length, 0);
});

test("sans clé Google côté serveur : rien n'est appelé, même si le réglage est activé", async () => {
  const { io, log } = world({ key: false });
  assert.equal((await lookupPhones("u1", [shop(1)], "telephone", io)).c1.status, "desactive");
  assert.equal(log.search.length, 0);
});

test("réglages absents ou aberrants : Google reste éteint, plafonds prudents", () => {
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.equal(parseSettings({ google: { enabled: "oui", globalMonthlyCap: -5, userMonthlyCap: "abc" } }).google.enabled, false);
  assert.equal(parseSettings({ google: { enabled: true, globalMonthlyCap: -5 } }).google.globalMonthlyCap, 0);
  assert.equal(parseSettings({ fx: { usdEur: 40 } }).fx.usdEur, null);
});

test("numéro trouvé : renvoyé tel que Google le donne, mis en mémoire, compté", async () => {
  const { io, log } = world();
  const a = (await lookupPhones("u1", [shop(1)], "telephone", io)).c1;
  assert.deepEqual([a.status, a.phone, a.cached, a.placeId], ["trouve", "04 99 00 00 01", false, "ChIJessai"]);
  assert.equal(a.checkedAt, new Date(NOW).toISOString());
  assert.deepEqual(log.reserve, [[SKU_SEARCH, 1]]);
  assert.equal(log.put.length, 1);
  assert.equal(log.put[0].status, "trouve");
  assert.deepEqual(log.report.at(-1), [SKU_SEARCH, { hits: 1, errors: 0 }]);
});

test("déjà en mémoire : aucune recherche payante, la date est celle de la vérification d'origine", async () => {
  const b = shop(1);
  const { io, log } = world({ cache: [row(b, "trouve", 10)] });
  const a = (await lookupPhones("u2", [b], "telephone", io)).c1;
  assert.deepEqual([a.status, a.phone, a.cached], ["trouve", "04 99 00 00 02", true]);
  assert.equal(a.checkedAt, new Date(NOW - 10 * DAY).toISOString());
  assert.equal(log.reserve.length + log.search.length + log.details.length, 0);
  assert.deepEqual(log.report, [[SKU_SEARCH, { cached: 1 }]]);
});

test("mémoire trop ancienne : la fiche est relue par son identifiant (moins cher qu'une recherche)", async () => {
  const b = shop(1);
  const { io, log } = world({ cache: [row(b, "trouve", 45)] });
  const a = (await lookupPhones("u1", [b], "telephone", io)).c1;
  assert.equal(a.cached, false);
  assert.deepEqual(log.details, ["ChIJmemo"]);
  assert.deepEqual(log.search, []);
  assert.deepEqual(log.reserve, [[SKU_DETAILS, 1]]);
});

test("« introuvable » et « sans numéro » restent valables 30 jours, pas davantage", () => {
  const b = shop(1);
  assert.equal(cacheFresh(row(b, "introuvable", 29), 30, NOW), true);
  assert.equal(cacheFresh(row(b, "sans_numero", 31), 30, NOW), false);
  assert.equal(cacheFresh(row(b, "trouve", 5), 0, NOW), false, "durée nulle : un numéro n'est jamais servi par la mémoire");
  assert.equal(cacheFresh(row(b, "trouve", 5, { phone: null }), 30, NOW), false, "une ligne « trouvé » sans numéro n'est pas servie");
  assert.equal(cacheFresh(row(b, "trouve", -2), 30, NOW), false, "date dans le futur : ignorée");
});

test("fiche introuvable ou sans numéro : dit clairement, jamais de numéro inventé", async () => {
  const { io, log } = world({ google: (b) => (typeof b !== "string" && b.id === "c1" ? null : { placeId: "ChIJx", phone: null, website: "https://salon-essai.example" }) });
  const out = await lookupPhones("u1", [shop(1), shop(2)], "telephone", io);
  assert.deepEqual([out.c1.status, out.c1.phone], ["introuvable", null]);
  assert.deepEqual([out.c2.status, out.c2.phone, out.c2.website], ["sans_numero", null, "https://salon-essai.example"]);
  assert.deepEqual(log.put.map((r) => r.status).sort(), ["introuvable", "sans_numero"]);
});

test("plafond du mois : seules les recherches accordées partent chez Google", async () => {
  const { io, log } = world({ budget: 2 });
  const out = await lookupPhones("u1", [1, 2, 3, 4, 5].map((n) => shop(n)), "telephone", io);
  const statuses = Object.values(out).map((a) => a.status);
  assert.equal(statuses.filter((s) => s === "trouve").length, 2);
  assert.equal(statuses.filter((s) => s === "plafond").length, 3);
  assert.equal(log.search.length, 2);
});

test("limite de Google (429) : les recherches s'arrêtent dix minutes, l'administrateur est prévenu", async () => {
  const { io, log } = world({
    google: () => {
      throw new GoogleError("quota", 429, "RESOURCE_EXHAUSTED");
    },
  });
  const first = await lookupPhones("u1", [1, 2, 3, 4, 5, 6, 7].map((n) => shop(n)), "telephone", io);
  assert.ok(Object.values(first).every((a) => a.status === "erreur"));
  assert.ok(log.search.length <= 5, "le second paquet de cinq n'est pas envoyé");
  assert.equal(log.flag.length, 1);
  assert.match(log.flag[0]!, /Limite de Google/);
  assert.equal(log.put.length, 0, "une erreur n'est jamais mise en mémoire");
  const calls = log.search.length;
  const again = await lookupPhones("u1", [shop(8)], "telephone", io);
  assert.equal(again.c8.status, "erreur");
  assert.equal(log.search.length, calls, "pendant la pause, Google n'est plus appelé");
});

test("clé refusée par Google (403) : pause, et message qui dit quoi vérifier", async () => {
  const { io, log } = world({
    google: () => {
      throw new GoogleError("refus", 403, "PERMISSION_DENIED");
    },
  });
  await lookupPhones("u1", [shop(1)], "telephone", io);
  assert.match(log.flag[0]!, /clé, la facturation/);
});

test("panne passagère : pas de pause, la recherche suivante repart", async () => {
  let fail = true;
  const { io, log } = world({
    google: () => {
      if (fail) throw new GoogleError("panne", 503);
      return { placeId: "ChIJok", phone: "04 99 00 00 03", website: null };
    },
  });
  assert.equal((await lookupPhones("u1", [shop(1)], "telephone", io)).c1.status, "erreur");
  assert.equal(log.flag.length, 0);
  fail = false;
  assert.equal((await lookupPhones("u1", [shop(1)], "telephone", io)).c1.status, "trouve");
});

test("lieu disparu chez Google : une recherche par nom prend le relais et elle est comptée", async () => {
  const { io, log } = world({ google: (b) => (typeof b === "string" ? null : { placeId: "ChIJnew", phone: "04 99 00 00 04", website: null }) });
  const a = (await lookupPhones("u1", [shop(1, { placeId: "ChIJold" })], "telephone", io)).c1;
  assert.deepEqual([a.status, a.placeId], ["trouve", "ChIJnew"]);
  assert.deepEqual(log.details, ["ChIJold"]);
  assert.deepEqual(log.search, ["c1"]);
  assert.ok(log.report.some(([sku, u]) => sku === SKU_SEARCH && u.calls === 1));
});

test("empreinte du commerce : insensible aux accents et à la casse, propre à chaque commerce", () => {
  const a = placeKey({ name: "Café de l'Église", address: "3 rue Émile Zola", postalCode: "69002", city: "Lyon" });
  assert.equal(a, placeKey({ name: "CAFE DE L EGLISE", address: "3 Rue Emile Zola", postalCode: "69002", city: "LYON" }));
  assert.notEqual(a, placeKey({ name: "Café de l'Église", address: "3 rue Émile Zola", postalCode: "75011", city: "Paris" }));
  assert.match(a, /^[0-9a-f]{64}$/);
});

test("commerce sans nom ou sans ville, et au-delà de 50 : pas de recherche", async () => {
  const { io, log } = world();
  const out = await lookupPhones("u1", [{ id: "x", name: " ", city: "Lyon" }, ...Array.from({ length: 60 }, (_, n) => shop(n + 1))], "telephone", io);
  assert.equal(out.x, undefined);
  assert.equal(Object.keys(out).length, 50);
  assert.equal(log.search.length, 50);
});

// --- Quand la file de vérification propose-t-elle une recherche Google ?
const prospect = (over: Partial<Prospect> & { presence?: Prospect["presence"] }): Prospect =>
  ({ id: "p1", name: "Salon Essai", city: "Lyon", address: "1 rue de l'Essai", postalCode: "69002", phone: null, website: null, fictitious: false, presence: { siteV: SITE_CHECK_VERSION, siteCheck: { at: "2026-12-01T00:00:00Z", found: null } }, ...over }) as Prospect;

test("un numéro déjà enregistré n'est jamais recherché sur Google", () => {
  const p = prospect({ phone: "04 99 00 00 05" });
  assert.equal(needsGooglePhone(p), false);
  assert.equal(needsSiteCheck(p, true), false);
});

test("sans numéro : proposé une seule fois, et seulement si Google est activé", () => {
  const p = prospect({});
  assert.equal(needsSiteCheck(p, true), true);
  assert.equal(needsSiteCheck(p, false), false, "Google éteint : la vérification gratuite est déjà faite, rien de plus");
  const done = prospect({ presence: { siteV: SITE_CHECK_VERSION, siteCheck: { at: "2026-12-01T00:00:00Z", found: null }, phoneCheck: { at: "2026-12-20T00:00:00Z", source: "google", status: "introuvable" } } });
  assert.equal(needsSiteCheck(done, true), false);
  assert.equal(needsGooglePhone(prospect({ fictitious: true })), false);
});

test("conditions de Google : la mémoire garde l'identifiant du lieu et l'issue, jamais le numéro ni le site", () => {
  const kept = placeOnly({ key: "k", placeId: "ChIJessai", status: "trouve" as const, phone: "04 99 00 00 01", website: "https://salon-essai.example" });
  assert.deepEqual(kept, { key: "k", placeId: "ChIJessai", status: "trouve", phone: null, website: null });
});

test("numéro déjà consulté : relu chez Google par l'identifiant du lieu, sans nouvelle recherche", async () => {
  const b = shop(1);
  const { io, log } = world({ cacheDays: 0, cache: [row(b, "trouve", 1, { phone: null })] });
  const a = (await lookupPhones("u1", [b], "telephone", io)).c1;
  assert.deepEqual([a.status, a.phone, a.cached], ["trouve", "04 99 00 00 01", false]);
  assert.deepEqual([log.details, log.search], [["ChIJmemo"], []]);
});
