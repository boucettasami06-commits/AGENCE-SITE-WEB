import assert from "node:assert/strict";
import { test } from "node:test";
import type { SiteAudit } from "../src/lib/providers/audit";
import { matchPlace } from "../src/lib/providers/google";
import type { FinderIO } from "../src/lib/providers/site-finder";
import { lookupKey, lookupSite, parseLookupInput } from "../src/lib/providers/site-lookup";
import { siteCategory } from "../src/lib/site-category";
import { applyLookup, DEAD_DOMAIN, lookupInput, lookupNote, lookupReason, type LookupInput } from "../src/lib/site-lookup";
import type { Business } from "../src/lib/types";

/** Un petit web de test : les domaines qui existent et leurs pages. Tout le reste n'existe pas. */
function web(pages: Record<string, string>, opts: { unsure?: boolean } = {}): FinderIO {
  const hosts = new Set(Object.keys(pages).map((u) => new URL(u).hostname));
  return {
    liveHost: async (domain) => (hosts.has(domain) ? domain : hosts.has(`www.${domain}`) ? `www.${domain}` : opts.unsure ? "incertain" : null),
    page: async (url) => {
      const u = new URL(url);
      const key = `${u.protocol}//${u.hostname}${u.pathname.replace(/\/$/, "") || "/"}`;
      const html = pages[key] ?? pages[key.replace(/\/$/, "")];
      return html === undefined ? null : { html, url: key };
    },
  };
}

/** Analyse de test : une adresse du petit web répond, les autres n'existent pas. */
const auditOf =
  (alive: string[], weak: string[] = []) =>
  async (url: string): Promise<SiteAudit> => {
    const h = new URL(url).hostname.replace(/^www\./, "");
    if (!alive.includes(h)) return { siteStatus: "faible", siteIssues: [`${DEAD_DOMAIN} : ce nom de domaine n'existe pas ou plus`], reach: "introuvable" };
    return weak.includes(h) ? { siteStatus: "faible", siteIssues: ["Non adapté aux téléphones"], reach: "ok" } : { siteStatus: "correct", siteIssues: [], reach: "ok" };
  };

// Numéros de la plage réservée à la fiction (04 99 00 xx xx).
const barresto: LookupInput = { id: "osm:1", name: "Le Barresto", address: "12 Rue de la République", postalCode: "48000", city: "Mende", phone: "04 99 00 41 20", website: null, country: "fr" };
const local: LookupInput = { id: "osm:2", name: "Le Local", address: "3 Place au Blé", postalCode: "48000", city: "Mende", phone: "04 99 00 41 77", website: "https://lelocalmende.fr/", country: "fr" };

const business = (over: Partial<Business>): Business => ({
  externalId: "osm:1",
  source: "osm",
  fictitious: false,
  name: "Le Barresto",
  activity: "Restaurant",
  trade: "restaurant",
  address: "12 Rue de la République",
  postalCode: "48000",
  city: "Mende",
  phone: "04 99 00 41 20",
  website: null,
  siteStatus: "aucun",
  siteIssues: [],
  lat: 44.5,
  lng: 3.5,
  distanceKm: 0.2,
  sourceLabel: "OpenStreetMap",
  ...over,
});

test("explorateur : un commerce sans site connu dont le site existe est retrouvé (Le Barresto → le-barresto.com)", async () => {
  const io = web({ "https://le-barresto.com/": "<html><title>Le Barresto</title><p>Réservations au 04 99 00 41 20</p></html>" });
  const r = await lookupSite(barresto, io, auditOf(["le-barresto.com"]));
  assert.equal(r.state, "trouve");
  assert.ok(r.state === "trouve" && r.website.includes("le-barresto.com"));
  assert.ok(r.state === "trouve" && /numéro/.test(r.evidence));
  const shown = applyLookup(business({}), r);
  assert.equal(siteCategory(shown), "avec");
  assert.equal(shown.presence?.origins?.website, "recherche");
});

test("explorateur : un site au même nom sans son numéro ni son adresse n'est pas retenu comme le sien", async () => {
  const io = web({ "https://lebarresto.fr/": "<html><title>Le Barresto</title><p>Bar à Lille, 59000. Tél. 03 99 00 10 10</p></html>" });
  const r = await lookupSite(barresto, io, auditOf(["lebarresto.fr"]));
  assert.equal(r.state, "aucun");
  const shown = applyLookup(business({}), r);
  assert.equal(siteCategory(shown), "sans");
  assert.equal(shown.presence?.siteCheck?.found, null);
  assert.match(lookupNote(r) ?? "", /adresses plausibles essayées/);
});

test("explorateur : aucune adresse plausible n'existe → « aucun », avec le nombre d'adresses essayées", async () => {
  const r = await lookupSite(barresto, web({}), auditOf([]));
  assert.ok(r.state === "aucun" && r.tried > 5);
});

test("explorateur : une recherche qui n'a pas pu aboutir ne conclut rien", async () => {
  const r = await lookupSite(barresto, web({}, { unsure: true }), auditOf([]));
  assert.equal(r.state, "incertain");
  const b = business({});
  assert.equal(applyLookup(b, r), b);
});

test("explorateur : adresse enregistrée déclarée morte mais qui répond à la relecture → le site est gardé", async () => {
  const r = await lookupSite(local, web({}), auditOf(["lelocalmende.fr"], ["lelocalmende.fr"]));
  assert.ok(r.state === "trouve" && r.website === "https://lelocalmende.fr/" && r.siteStatus === "faible" && !r.replaced);
});

test("explorateur : adresse enregistrée morte, son site est ailleurs → la nouvelle adresse remplace l'ancienne", async () => {
  const io = web({ "https://le-local.fr/": "<html><title>Le Local</title><p>3 place au Blé 48000 Mende — 04 99 00 41 77</p></html>" });
  const r = await lookupSite(local, io, auditOf(["le-local.fr"]));
  assert.ok(r.state === "trouve" && r.website.includes("le-local.fr") && r.replaced === "lelocalmende.fr");
  const shown = applyLookup(business({ externalId: "osm:2", name: "Le Local", website: "https://lelocalmende.fr/", siteStatus: "faible", siteIssues: [`${DEAD_DOMAIN} : ce nom de domaine n'existe pas ou plus`] }), r);
  assert.equal(siteCategory(shown), "avec");
  assert.deepEqual(shown.siteIssues, []);
  assert.match(lookupNote(r) ?? "", /ancienne adresse \(lelocalmende\.fr\)/);
});

test("explorateur : adresse enregistrée morte et aucun autre site → « sans site », l'ancienne adresse n'est plus présentée", async () => {
  const r = await lookupSite(local, web({}), auditOf([]));
  assert.ok(r.state === "aucun" && r.dead === "lelocalmende.fr");
  const shown = applyLookup(business({ externalId: "osm:2", name: "Le Local", website: "https://lelocalmende.fr/", siteStatus: "faible", siteIssues: [`${DEAD_DOMAIN} : ce nom de domaine n'existe pas ou plus`] }), r);
  assert.equal(shown.website, null);
  assert.equal(siteCategory(shown), "sans");
});

test("explorateur : site enregistré en erreur passagère (pas un domaine disparu) → rien n'est conclu", async () => {
  const flaky = async (): Promise<SiteAudit> => ({ siteStatus: "faible", siteIssues: ["Le site n'a pas répondu, malgré deux essais"], reach: "injoignable" });
  assert.equal((await lookupSite(local, web({}), flaky)).state, "incertain");
});

test("explorateur : ce qui doit être vérifié, et ce qui ne l'est pas", () => {
  assert.equal(lookupReason(business({})), "sans");
  assert.equal(lookupReason(business({ website: "https://www.facebook.com/lebarresto" })), "sans");
  assert.equal(lookupReason(business({ website: "https://le-barresto.com/", siteStatus: "correct" })), null);
  assert.equal(lookupReason(business({ website: "https://lelocalmende.fr/", siteStatus: "faible", siteIssues: [`${DEAD_DOMAIN} : ce nom de domaine n'existe pas ou plus`] })), "morte");
  assert.equal(lookupReason(business({ website: "https://lelocalmende.fr/", siteStatus: "faible", siteIssues: ["Non adapté aux téléphones"] })), null);
  assert.equal(lookupReason(business({ fictitious: true, source: "demo" })), null);
  // Rien pour le reconnaître (ni numéro, ni adresse) : aucune preuve possible, donc pas de recherche.
  assert.equal(lookupReason(business({ phone: null, address: "", postalCode: "" })), null);
  // Une page Facebook n'est pas envoyée comme « site enregistré ».
  assert.equal(lookupInput(business({ website: "https://www.facebook.com/lebarresto" })).website, null);
});

test("explorateur : une page Facebook enregistrée comme site reste connue comme présence sociale", async () => {
  const r = await lookupSite(barresto, web({}), auditOf([]));
  const shown = applyLookup(business({ website: "https://www.facebook.com/lebarresto" }), r);
  assert.equal(shown.presence?.facebook, "https://www.facebook.com/lebarresto");
  assert.equal(siteCategory(shown), "sans");
});

test("explorateur : les demandes du navigateur sont nettoyées (adresses internes et incomplètes refusées)", () => {
  assert.equal(parseLookupInput(null), null);
  assert.equal(parseLookupInput({ id: "a", name: "X" }), null);
  assert.equal(parseLookupInput({ id: "a", name: "Le Barresto" }), null);
  const ok = parseLookupInput({ id: "a", name: "Le Barresto", phone: "04 99 00 41 20", website: "lelocalmende.fr", country: "FR" });
  assert.ok(ok && ok.website === "https://lelocalmende.fr/" && ok.country === "fr");
  for (const bad of ["http://127.0.0.1/", "http://localhost:3000/", "https://exemple.fr:8443/", "https://user:pw@exemple.fr/", "ftp://exemple.fr/", "https://www.facebook.com/x"]) {
    assert.equal(parseLookupInput({ id: "a", name: "Le Barresto", phone: "04 99 00 41 20", website: bad })?.website, null, bad);
  }
});

test("explorateur : la mémoire des recherches tient à l'identité publique du commerce, pas à son identifiant", () => {
  assert.equal(lookupKey(barresto), lookupKey({ ...barresto, id: "sirene:999", name: "LE  BARRESTO", phone: "0499004120" }));
  assert.notEqual(lookupKey(barresto), lookupKey({ ...barresto, phone: "04 99 00 41 21" }));
  assert.notEqual(lookupKey(local), lookupKey({ ...local, website: null }));
});

test("explorateur : commerce sans numéro connu, reconnu par son adresse → le numéro affiché sur son site est repris", async () => {
  const sans = { ...barresto, phone: null };
  const io = web({ "https://le-barresto.com/": "<html><title>Le Barresto</title><p>12 rue de la République, 48000 Mende</p></html>" });
  const withPhone = async (): Promise<SiteAudit> => ({ siteStatus: "correct", siteIssues: [], reach: "ok", sitePhone: "04 99 00 41 20" });
  const r = await lookupSite(sans, io, withPhone);
  assert.ok(r.state === "trouve" && r.phone === "04 99 00 41 20" && /adresse/.test(r.evidence));
  const shown = applyLookup(business({ phone: null }), r);
  assert.equal(shown.phone, "04 99 00 41 20");
  assert.equal(shown.presence?.origins?.phone, "site");
  // Un numéro déjà connu n'est jamais remplacé par celui du site.
  const known = await lookupSite(barresto, web({ "https://le-barresto.com/": "<p>04 99 00 41 20</p>" }), async () => ({ siteStatus: "correct", siteIssues: [], reach: "ok", sitePhone: "04 99 00 00 00" }));
  assert.ok(known.state === "trouve" && known.phone === undefined);
});

// --- Fiche Google : le numéro n'est repris que si la fiche est bien celle du commerce.

const canac = { name: "Canac Menuiseries et Serrureries", address: "12 Avenue du 11 Novembre", postalCode: "48000", city: "Mende" };
const place = (name: string, addr: string) => ({ displayName: { text: name }, formattedAddress: addr });

test("fiche Google : même nom dans la même commune → retenue", () => {
  const p = place("Canac Menuiseries & Serrureries", "12 Av. du 11 Novembre, 48000 Mende, France");
  assert.equal(matchPlace([p], canac), p);
});

test("fiche Google : un homonyme d'une autre commune n'est jamais retenu", () => {
  assert.equal(matchPlace([place("Canac Menuiseries & Serrureries", "3 Rue de la Gare, 12000 Rodez, France")], canac), undefined);
  // « 48000 » ne doit pas être reconnu à l'intérieur d'un autre nombre.
  assert.equal(matchPlace([place("Canac Menuiseries & Serrureries", "3 Rue de la Gare, 148000 Ailleurs")], canac), undefined);
});

test("fiche Google : un voisin qui ne partage qu'un mot du nom, à une autre adresse, n'est pas retenu", () => {
  assert.equal(matchPlace([place("Canac Immobilier", "4 Place Urbain V, 48000 Mende, France")], canac), undefined);
});

test("fiche Google : nom abrégé mais même rue et même numéro → retenue ; autre numéro dans la rue → écartée", () => {
  const same = place("Ets Canac", "12 Avenue du 11 Novembre, 48000 Mende, France");
  assert.equal(matchPlace([same], canac), same);
  assert.equal(matchPlace([place("Ets Canac", "48 Avenue du 11 Novembre, 48000 Mende, France")], canac), undefined);
});

test("fiche Google : le bon résultat est choisi même s'il n'est pas le premier", () => {
  const good = place("Canac Menuiseries et Serrureries", "12 Avenue du 11 Novembre, 48000 Mende");
  assert.equal(matchPlace([place("Menuiserie Dupont", "2 Rue Basse, 48000 Mende"), good], canac), good);
});

test("fiche Google : nom fait de mots courants → seule la même adresse compte", () => {
  const b = { name: "Le Salon", address: "5 Rue Notre-Dame", postalCode: "48000", city: "Mende" };
  const here = place("Le Salon Coiffure", "5 Rue Notre-Dame, 48000 Mende");
  assert.equal(matchPlace([place("Le Salon de Julie", "9 Boulevard Britexte, 48000 Mende"), here], b), here);
});
