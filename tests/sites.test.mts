import assert from "node:assert/strict";
import { test } from "node:test";
import { emailDomain, findWebsite, liveHost, localLinks, namesake, parentDomain, phoneOnPage, phoneOnSite, repairSite, siteCandidates, siteEvidence, type FinderIO, type HostDns } from "../src/lib/providers/site-finder";
import { inspectSite, type SiteAudit } from "../src/lib/providers/audit";
import { needsSiteCheck, noSiteLabel, SITE_CHECK_VERSION } from "../src/lib/site-check";
import { webState } from "../src/lib/prospect-scope";

/** Un petit web de test : les domaines qui existent et leurs pages. Tout le reste n'existe pas. */
function web(pages: Record<string, string>): FinderIO & { asked: string[] } {
  const hosts = new Set(Object.keys(pages).map((u) => new URL(u).hostname));
  const asked: string[] = [];
  return {
    asked,
    liveHost: async (domain) => (hosts.has(domain) ? domain : hosts.has(`www.${domain}`) ? `www.${domain}` : null),
    page: async (url) => {
      asked.push(url);
      const u = new URL(url);
      const key = `${u.protocol}//${u.hostname}${u.pathname.replace(/\/$/, "") || "/"}`;
      const html = pages[key] ?? pages[key.replace(/\/$/, "")];
      return html === undefined ? null : { html, url: key };
    },
  };
}

// Numéros de la plage réservée à la fiction (01 99 00 xx xx).
const gourmands = { name: "Le Ban des Gourmands", address: "5 Place Carnot", postalCode: "34000", city: "Montpellier", phone: "04 99 00 12 34" };
const botanic = { name: "Botanic Barber Paris 12", address: "30 Rue Claude Tillier", postalCode: "75012", city: "Paris", phone: "01 99 00 55 12" };

test("adresses essayées : le nom raccourci à son dernier mot (« Le Ban des Gourmands » → lesgourmands.com)", () => {
  const c = siteCandidates(gourmands);
  assert.ok(c.includes("lebandesgourmands.fr"), "le nom complet reste essayé en premier");
  assert.equal(c[0], "lebandesgourmands.fr");
  assert.ok(c.includes("lesgourmands.com"), `lesgourmands.com absent de : ${c.join(", ")}`);
  assert.ok(c.includes("lesgourmands.fr"));
  assert.ok(c.length <= 24);
});

test("adresses essayées : le nom d'une enseigne sans la ville ni l'arrondissement (« Botanic Barber Paris 12 » → botanicbarber.com)", () => {
  const c = siteCandidates(botanic);
  assert.ok(c.includes("botanicbarber.com"), c.join(", "));
  assert.ok(c.includes("botanicbarber.fr"));
});

test("adresses essayées : le domaine de l'e-mail du commerce passe en premier, jamais une messagerie grand public", () => {
  assert.equal(siteCandidates({ ...gourmands, email: "contact@lesgourmands.com" })[0], "lesgourmands.com");
  assert.equal(emailDomain("resto.dupont@gmail.com"), null);
  assert.equal(emailDomain("jean@orange.fr"), null);
  assert.equal(emailDomain("contact@maison-dupont.fr"), "maison-dupont.fr");
  assert.equal(emailDomain("pas une adresse"), null);
  assert.equal(siteCandidates({ ...gourmands, email: "x@gmail.com" })[0], "lebandesgourmands.fr");
});

test("un prénom court et seul n'est pas essayé sans la ville (trop répandu)", () => {
  const c = siteCandidates({ name: "Salon Luna", city: "Nice" });
  assert.ok(!c.includes("luna.fr") && !c.includes("luna.com"), c.join(", "));
  assert.ok(c.includes("salonluna.fr"));
});

test("adresses essayées : nom propre d'une entreprise, activité au pluriel retirée, « ets » devant le nom (« Canac Menuiseries et Serrureries » → etscanac.fr)", () => {
  const c = siteCandidates({ name: "Canac Menuiseries et Serrureries", city: "Mende" });
  assert.ok(c.includes("etscanac.fr"), c.join(", "));
  assert.ok(c.includes("canacmende.fr"), c.join(", "));
  assert.ok(!c.includes("canacet.fr") && !c.includes("canac.fr"), "ni liaison orpheline, ni nom court seul");
  assert.ok(c.length <= 24);
  // Une liste déjà pleine garde quand même l'adresse « ets ».
  const long = siteCandidates({ name: "Le Ban des Gourmands", city: "Montpellier" });
  assert.ok(long.length <= 24 && long.includes("lesgourmands.com"), long.join(", "));
});

test("preuve : le numéro ou l'adresse du commerce sur la page, jamais la seule ressemblance du nom", () => {
  assert.match(siteEvidence("<p>Réservez au +33 4 99 00 12 34</p>", gourmands) ?? "", /numéro/);
  assert.match(siteEvidence("<footer>5, place Carnot – 34000 Montpellier</footer>", gourmands) ?? "", /adresse/);
  assert.equal(siteEvidence("<h1>Le Ban des Gourmands</h1><p>Bienvenue chez Les Gourmands</p>", gourmands), null);
  assert.equal(siteEvidence("<p>12 place Carnot 69002 Lyon — 04 99 00 99 99</p>", gourmands), null);
});

test("preuve sans code postal (fréquent dans OpenStreetMap) : numéro, rue et ville sur la page", () => {
  const sansCp = { ...botanic, postalCode: "", phone: null };
  assert.match(siteEvidence("<p>Botanic Barber — 30 rue Claude Tillier, Paris 12e</p>", sansCp) ?? "", /adresse/);
  assert.equal(siteEvidence("<p>12 rue Claude Tillier, Paris</p>", sansCp), null, "autre numéro dans la même rue");
  assert.equal(siteEvidence("<p>30 rue Claude Tillier, Lyon</p>", sansCp), null, "même rue dans une autre ville");
  assert.equal(siteEvidence("<p>30 avenue de la République. Rue Claude Tillier fermée. Paris</p>", sansCp), null, "numéro et rue sans lien");
  assert.match(siteEvidence("<p>5, place Carnot à Montpellier</p>", { ...gourmands, postalCode: "", phone: null }) ?? "", /adresse/);
});

test("recherche : lesgourmands.com est trouvé et retenu parce que la page de contact porte son numéro", async () => {
  const io = web({
    "https://lesgourmands.com/": '<h1>Les Gourmands</h1><a href="/contact">Contact</a>',
    "https://lesgourmands.com/contact": "<p>5 place Carnot, 34000 Montpellier · 04 99 00 12 34</p>",
  });
  const res = await findWebsite(gourmands, 30_000, io);
  assert.equal(res.found?.url, "https://lesgourmands.com/");
  assert.match(res.found?.evidence ?? "", /numéro/);
});

test("recherche : un site au même nom mais d'un autre commerce n'est pas retenu", async () => {
  const io = web({
    "https://lesgourmands.com/": '<h1>Les Gourmands, traiteur à Lille</h1><a href="/contact">Contact</a>',
    "https://lesgourmands.com/contact": "<p>12 rue Nationale, 59000 Lille · 03 99 00 00 01</p>",
  });
  const res = await findWebsite(gourmands, 30_000, io);
  assert.equal(res.found, null);
  assert.ok(res.tried >= 8);
  assert.ok(!res.unsure, "tout a été lu : la recherche conclut");
});

test("recherche : sans numéro ni adresse, rien n'est essayé (aucune preuve possible)", async () => {
  const io = web({});
  assert.deepEqual(await findWebsite({ name: "Le Ban", address: "", postalCode: "", city: "Montpellier", phone: null }, 1000, io), { found: null, tried: 0 });
});

test("recherche : sur le site d'une enseigne, la page de l'établissement est retrouvée et retenue", async () => {
  const io = web({
    "https://www.botanicbarber.com/": '<h1>Botanic Barber</h1><a href="/botanic-barber-paris-11">Paris 11</a><a href="/botanic-barber-paris-12">Paris 12</a><a href="/botanic-barber-lyon">Lyon</a><a href="/contact">Contact</a>',
    "https://www.botanicbarber.com/contact": "<p>Écrivez-nous</p>",
    "https://www.botanicbarber.com/botanic-barber-paris-11": "<p>12 rue Oberkampf 75011 Paris</p>",
    "https://www.botanicbarber.com/botanic-barber-paris-12": "<p>30 rue Claude Tillier, 75012 Paris</p>",
    "https://www.botanicbarber.com/botanic-barber-lyon": "<p>Lyon</p>",
  });
  const res = await findWebsite(botanic, 30_000, io);
  assert.equal(res.found?.url, "https://www.botanicbarber.com/botanic-barber-paris-12");
  assert.match(res.found?.evidence ?? "", /page de l'établissement/);
});

test("liens vers la page de l'établissement : arrondissement, code postal ou rue ; jamais un autre quartier", () => {
  const html = '<a href="/salons/paris-11">Paris 11</a><a href="/salons/paris-12">Paris 12e</a><a href="/salons/paris-120">Paris 120</a><a href="https://autre.example/paris-12">ailleurs</a><a href="/carte.pdf">Paris 12</a>';
  assert.deepEqual(localLinks(html, "https://www.enseigne.example/", botanic), ["https://www.enseigne.example/salons/paris-12"]);
  assert.deepEqual(localLinks('<a href="/nos-adresses/claude-tillier">Voir</a>', "https://www.enseigne.example/", botanic), ["https://www.enseigne.example/nos-adresses/claude-tillier"]);
  // « paris12 » dans l'ancienne adresse sert d'indice quand le code postal manque.
  assert.deepEqual(localLinks('<a href="/paris-12">x</a><a href="/paris-13">y</a>', "https://e.example/", { address: "", postalCode: "", city: "Paris" }, ["paris12"]), ["https://e.example/paris-12"]);
  // Hors grandes villes à arrondissements, la ville suffit.
  assert.deepEqual(localLinks('<a href="/salon-antibes">Antibes</a><a href="/salon-nice">Nice</a>', "https://e.example/", { address: "", postalCode: "06600", city: "Antibes" }), ["https://e.example/salon-antibes"]);
});

test("domaine principal d'un sous-domaine ; jamais celui d'un hébergeur de pages", () => {
  assert.deepEqual(parentDomain("paris12.botanicbarber.com"), { domain: "botanicbarber.com", dropped: ["paris12"] });
  assert.equal(parentDomain("www.botanicbarber.com"), null);
  assert.equal(parentDomain("botanicbarber.com"), null);
  assert.equal(parentDomain("monsalon.wixsite.com"), null);
  assert.equal(parentDomain("chez-paul.business.site"), null);
  assert.equal(parentDomain("resto.eatbu.com"), null);
  assert.deepEqual(parentDomain("shop.maison.co.uk"), { domain: "maison.co.uk", dropped: ["shop"] });
});

test("adresse morte : paris12.botanicbarber.com est remplacée par la page de l'établissement sur botanicbarber.com", async () => {
  const io = web({
    "https://www.botanicbarber.com/": '<a href="/botanic-barber-paris-11">Paris 11</a><a href="/botanic-barber-paris-12">Paris 12</a>',
    "https://www.botanicbarber.com/botanic-barber-paris-12": "<p>30 rue Claude Tillier, 75012 Paris · 01 99 00 55 12</p>",
    "https://www.botanicbarber.com/botanic-barber-paris-11": "<p>ailleurs</p>",
  });
  const fix = await repairSite("https://paris12.botanicbarber.com/", botanic, io);
  assert.equal(fix?.url, "https://www.botanicbarber.com/botanic-barber-paris-12");
  assert.match(fix?.note ?? "", /numéro|adresse/);
});

test("adresse morte : sans preuve sur la page, le lien au nom du quartier est retenu ; sinon le site de l'enseigne", async () => {
  const noProof = web({
    "https://www.botanicbarber.com/": '<a href="/botanic-barber-paris-12">Paris 12</a>',
    "https://www.botanicbarber.com/botanic-barber-paris-12": "<p>Prenez rendez-vous</p>",
  });
  const a = await repairSite("https://paris12.botanicbarber.com/", botanic, noProof);
  assert.equal(a?.url, "https://www.botanicbarber.com/botanic-barber-paris-12");
  assert.match(a?.note ?? "", /Page de cet établissement/);
  const rootOnly = web({ "https://www.botanicbarber.com/": "<h1>Botanic Barber</h1>" });
  const b = await repairSite("https://paris12.botanicbarber.com/", botanic, rootOnly);
  assert.equal(b?.url, "https://www.botanicbarber.com/");
  assert.match(b?.note ?? "", /enseigne/);
});

test("adresse morte : un domaine principal sans rapport avec le commerce n'est jamais retenu", async () => {
  const io = web({ "https://www.agence-web.example/": "<h1>Agence</h1>" });
  assert.equal(await repairSite("https://botanic.agence-web.example/", botanic, io), null);
  assert.equal(await repairSite("https://monsalon.wixsite.com/accueil", botanic, web({ "https://www.wixsite.com/": "<h1>Wix</h1>" })), null);
  // Rien ne répond : pas de réparation.
  assert.equal(await repairSite("https://paris12.botanicbarber.com/", botanic, web({})), null);
});

test("adresse morte : lien profond cassé, la page d'accueil du même site est retenue", async () => {
  const io = web({ "https://www.chezpaul.example/": "<p>5 place Carnot 34000 Montpellier</p>" });
  const fix = await repairSite("https://www.chezpaul.example/ancienne-page.html", gourmands, io);
  assert.equal(fix?.url, "https://www.chezpaul.example/");
});

const audits = (map: Record<string, SiteAudit["reach"]>) => async (u: string): Promise<SiteAudit> => {
  const reach = map[u] ?? "introuvable";
  return { reach, siteStatus: reach === "ok" || reach === "protege" ? "correct" : "faible", siteIssues: reach === "ok" || reach === "protege" ? [] : ["hors service"] };
};

test("vérification complète : un site qui répond n'est jamais remplacé", async () => {
  const io = web({});
  const out = await inspectSite("https://www.chezpaul.example/", gourmands, io, audits({ "https://www.chezpaul.example/": "ok" }));
  assert.equal(out.website, "https://www.chezpaul.example/");
  assert.equal(out.fix, undefined);
  assert.equal(io.asked.length, 0, "aucune autre adresse n'est lue quand le site répond");
});

test("vérification complète : un site protégé contre la lecture automatique n'est ni « en panne » ni remplacé", async () => {
  const out = await inspectSite("https://www.chezpaul.example/", gourmands, web({}), audits({ "https://www.chezpaul.example/": "protege" }));
  assert.equal(out.reach, "protege");
  assert.equal(out.siteStatus, "correct");
  assert.equal(out.fix, undefined);
});

test("vérification complète : adresse morte réparée, l'ancienne adresse est conservée dans la trace", async () => {
  const io = web({
    "https://www.botanicbarber.com/": '<a href="/botanic-barber-paris-12">Paris 12</a>',
    "https://www.botanicbarber.com/botanic-barber-paris-12": "<p>30 rue Claude Tillier, 75012 Paris</p>",
  });
  const out = await inspectSite("https://paris12.botanicbarber.com/", botanic, io, audits({ "https://www.botanicbarber.com/botanic-barber-paris-12": "ok" }));
  assert.equal(out.website, "https://www.botanicbarber.com/botanic-barber-paris-12");
  assert.equal(out.reach, "ok");
  assert.equal(out.fix?.from, "https://paris12.botanicbarber.com/");
});

test("vérification complète : domaine disparu et rien à la place, la fiche le dit sans inventer d'adresse", async () => {
  const out = await inspectSite("https://paris12.botanicbarber.com/", botanic, web({}), audits({}));
  assert.equal(out.website, "https://paris12.botanicbarber.com/");
  assert.equal(out.reach, "introuvable");
  assert.equal(out.fix, undefined);
});

test("vérification complète : domaine disparu, le site est retrouvé par le nom du commerce (avec preuve)", async () => {
  const io = web({ "https://lesgourmands.com/": "<p>5 place Carnot, 34000 Montpellier</p>" });
  const out = await inspectSite("https://www.ancien-site-gourmands.example/", gourmands, io, audits({ "https://lesgourmands.com/": "ok" }));
  assert.equal(out.website, "https://lesgourmands.com/");
  assert.equal(out.fix?.from, "https://www.ancien-site-gourmands.example/");
});

test("fiches à vérifier : toutes repassent une fois par la méthode en cours, puis plus jamais sans raison", () => {
  const base = { fictitious: false, phone: "04 99 00 12 34" as string | null, address: "5 Place Carnot", postalCode: "34000", website: null as string | null, presence: {} as Record<string, unknown> };
  const p = (x: Partial<typeof base>) => ({ ...base, ...x }) as never;
  // Jamais recherché.
  assert.equal(needsSiteCheck(p({})), true);
  // Recherché avec l'ancienne méthode (« aucun site ») : à refaire.
  assert.equal(needsSiteCheck(p({ presence: { siteCheck: { at: "2026-12-21", found: null, tried: 7 } } })), true);
  // Site enregistré jamais contrôlé par la méthode en cours : à contrôler.
  assert.equal(needsSiteCheck(p({ website: "https://paris12.botanicbarber.com/", presence: {} })), true);
  // Passé par la méthode en cours : terminé.
  assert.equal(needsSiteCheck(p({ presence: { siteV: SITE_CHECK_VERSION, siteCheck: { at: "2026-12-26", found: null, tried: 12 } } })), false);
  assert.equal(needsSiteCheck(p({ website: "https://x.example/", presence: { siteV: SITE_CHECK_VERSION } })), false);
  // Commerce fictif de démonstration, ou rien pour vérifier : jamais.
  assert.equal(needsSiteCheck(p({ fictitious: true })), false);
  assert.equal(needsSiteCheck(p({ phone: null, address: "", postalCode: "" })), false);
  // « Pas de site » indiqué par l'utilisateur : la fiche Google ne le contredit pas d'elle-même.
  assert.equal(needsSiteCheck(p({ presence: { siteV: SITE_CHECK_VERSION, siteCheck: { at: "2026-12-26", found: null, manual: true } } }), true), false);
});

// Le cas réel signalé : lesgourmands.com existe, à Montpellier, mais affiche une autre adresse et un autre numéro
// que la fiche « Le Ban des Gourmands, 5 Place Carnot ». Rien ne prouve que c'est le même commerce.
const autreAdresse = `<title>Restaurant Les Gourmands</title><p>${"Une cuisine raffinée, proche des bons produits, inspirée par les saisons. ".repeat(6)}</p><p>Restaurant Les Gourmands 04 99 00 77 77 40 avenue Saint Lazare 34000 Montpellier, France</p>`;

test("site possible : même nom, même ville, autre adresse et autre numéro — proposé, jamais retenu d'office", async () => {
  const io = web({ "https://lesgourmands.com/": autreAdresse });
  const res = await findWebsite(gourmands, 30_000, io);
  assert.equal(res.found, null, "sans preuve, le site n'est pas enregistré comme le sien");
  assert.equal(res.maybe?.url, "https://lesgourmands.com/");
  assert.match(res.maybe?.note ?? "", /ni son numéro ni son adresse/);
});

test("site possible : écarté par l'utilisateur, il n'est plus proposé", async () => {
  const io = web({ "https://lesgourmands.com/": autreAdresse });
  const res = await findWebsite({ ...gourmands, notMine: ["lesgourmands.com"] }, 30_000, io);
  assert.equal(res.found, null);
  assert.equal(res.maybe, undefined);
});

test("site possible : jamais un site d'une autre ville, une page d'attente, ni un domaine sans mot propre au commerce", () => {
  const b = { name: "Le Ban des Gourmands", city: "Montpellier" };
  assert.equal(namesake({ url: "https://lesgourmands.com/", html: autreAdresse.replace(/Montpellier/g, "Lille") }, b), null);
  assert.equal(namesake({ url: "https://lesgourmands.com/", html: "<p>Domaine à vendre. Montpellier</p>" }, b), null);
  assert.equal(namesake({ url: "https://restaurant-montpellier.fr/", html: autreAdresse }, b), null);
  // Le nom de la ville n'est pas un mot propre au commerce (« Coiffure Montpellier » → montpellier.fr).
  assert.equal(namesake({ url: "https://www.montpellier.fr/", html: autreAdresse }, { name: "Coiffure Montpellier", city: "Montpellier" }), null);
  assert.equal(namesake({ url: "https://www.lesgourmands.com/accueil", html: autreAdresse }, b)?.url, "https://www.lesgourmands.com/");
});

test("site possible : la fiche n'est ni « avec site » ni « aucun site », et n'est pas recherchée en boucle", () => {
  const p = { id: "1", website: null, phone: "04 99 00 12 34", address: "5 Place Carnot", postalCode: "", fictitious: false, presence: { siteV: SITE_CHECK_VERSION, siteCheck: { at: "2026-12-26", found: null, tried: 13, maybe: { url: "https://lesgourmands.com/", note: "x" } } } } as never;
  assert.equal(webState(p), "a_verifier");
  assert.match(noSiteLabel(p), /^Site possible, à confirmer/);
  assert.equal(needsSiteCheck(p), false);
});

// Le site réel de l'enseigne : les salons sont sous /salons/…, et la page de contact liste toutes les adresses.
const enseigne = {
  "https://www.botanicbarber.com/": '<h1>Botanic Barber</h1><a href="/nos-salons">Nos salons</a><a href="/salons/botanic-barber-paris-11">Paris 11</a><a href="/salons/botanic-barber-paris-12">Paris 12</a><a href="/contact">Contact</a>',
  "https://www.botanicbarber.com/contact": "<p>12 rue Oberkampf 75011 Paris — 30 Rue Claude Tillier 75012 Paris</p>",
  "https://www.botanicbarber.com/salons/botanic-barber-paris-11": "<p>12 rue Oberkampf 75011 Paris</p>",
  "https://www.botanicbarber.com/salons/botanic-barber-paris-12": "<p>30 Rue Claude Tillier 75012 Paris 01 99 00 55 12</p>",
};

test("enseigne : l'adresse morte est remplacée par la page de l'établissement, pas par l'accueil du réseau", async () => {
  // Fiche telle qu'elle vient d'OpenStreetMap : sans code postal.
  const b = { ...botanic, postalCode: "", phone: "01 99 00 00 00" };
  const fix = await repairSite("https://paris12.botanicbarber.com/", b, web(enseigne));
  assert.equal(fix?.url, "https://www.botanicbarber.com/salons/botanic-barber-paris-12");
  assert.match(fix?.note ?? "", /page de l'établissement/);
});

test("enseigne : cherchée par son nom, « Paris 12 » mène à la page du salon même sans code postal", async () => {
  const res = await findWebsite({ ...botanic, postalCode: "", phone: "01 99 00 00 00" }, 30_000, web(enseigne));
  assert.equal(res.found?.url, "https://www.botanicbarber.com/salons/botanic-barber-paris-12");
});

test("commerce indépendant : la preuve sur l'accueil suffit, aucune sous-page n'est préférée", async () => {
  const io = web({ "https://lebandesgourmands.fr/": '<p>5 place Carnot 34000 Montpellier</p><a href="/restaurant-montpellier">Le restaurant</a>', "https://lebandesgourmands.fr/restaurant-montpellier": "<p>5 place Carnot 34000 Montpellier</p>" });
  const res = await findWebsite(gourmands, 30_000, io);
  assert.equal(res.found?.url, "https://lebandesgourmands.fr/");
});

test("liens vers la page de l'établissement : un lien qui enveloppe une carte entière (image, titres) est lu aussi", () => {
  const card = `<a href="/salons/botanic-barber-paris-12" class="card"><div><img src="/x.webp" alt="" sizes="${"(max-width: 900px) 100vw, ".repeat(20)}"><div class="t">Paris 12</div></div></a><a href="/salons/botanic-barber-paris-13" class="card"><div>Paris 13</div></a>`;
  assert.deepEqual(localLinks(card, "https://www.botanicbarber.com/", { address: "30 Rue Claude Tillier", postalCode: "", city: "Paris" }, ["paris12"]), ["https://www.botanicbarber.com/salons/botanic-barber-paris-12"]);
});

// --- Questions DNS : une recherche ne doit rester « sans conclusion » que si le réseau n'a vraiment pas répondu.
const err = (code: string) => Object.assign(new Error(code), { code });
function dnsOf(answers: Record<string, (string[] | string)[]>): HostDns & { asked: string[] } {
  const asked: string[] = [];
  const n: Record<string, number> = {};
  return {
    asked,
    async resolve4(host) {
      asked.push(host);
      const list = answers[host] ?? ["ENOTFOUND"];
      const a = list[Math.min(n[host] ?? 0, list.length - 1)];
      n[host] = (n[host] ?? 0) + 1;
      if (typeof a === "string") throw err(a);
      return a;
    },
    async wait() {},
  };
}

test("DNS : un nom qui n'existe pas est écarté dès la première réponse, sans nouvel essai", async () => {
  const dns = dnsOf({});
  assert.equal(await liveHost("inconnu.example", dns), null);
  assert.deepEqual(dns.asked, ["inconnu.example", "www.inconnu.example"]);
});

test("DNS : une question restée sans réponse est reposée, et le site est trouvé au second essai", async () => {
  const dns = dnsOf({ "lent.example": ["ETIMEOUT", ["93.184.216.34"]] });
  assert.equal(await liveHost("lent.example", dns), "lent.example");
});

test("DNS : sans réponse deux fois puis une réponse au troisième essai → le site est retenu", async () => {
  const dns = dnsOf({ "muet.example": ["ETIMEOUT", "ETIMEOUT", ["93.184.216.34"]] });
  assert.equal(await liveHost("muet.example", dns), "muet.example");
  assert.ok(!dns.asked.some((h) => h.startsWith("système:")), "le résolveur du système n'est jamais sollicité");
});

test("DNS : un domaine en panne à chaque question (SERVFAIL) n'a pas de site utilisable, la recherche conclut", async () => {
  const dns = dnsOf({ "casse.example": ["ESERVFAIL"], "www.casse.example": ["ESERVFAIL"] });
  assert.equal(await liveHost("casse.example", dns), null);
});

test("DNS : aucune réponse du tout (délais dépassés partout) → « incertain », rien n'est conclu", async () => {
  const dns = dnsOf({ "silence.example": ["ETIMEOUT"], "www.silence.example": ["ETIMEOUT"] });
  assert.equal(await liveHost("silence.example", dns), "incertain");
});

test("DNS : un nom qui ne répond jamais alors que le nom témoin répond est hors service → la recherche conclut", async () => {
  const dns = dnsOf({ "expire.example": ["ETIMEOUT"], "www.expire.example": ["ETIMEOUT"], "example.com": [["93.184.216.34"]] });
  assert.equal(await liveHost("expire.example", dns), null, "le réseau fonctionne : c'est ce nom qui est en panne");
  assert.ok(dns.asked.includes("example.com"), "le nom témoin a été interrogé");
  // Le témoin ne répond pas non plus : c'est le réseau, on ne conclut pas.
  const coupe = dnsOf({ "expire.example": ["ETIMEOUT"], "www.expire.example": ["ETIMEOUT"], "example.com": ["ETIMEOUT"] });
  assert.equal(await liveHost("expire.example", coupe), "incertain");
});

test("DNS : une adresse interne n'est jamais retenue", async () => {
  const dns = dnsOf({ "interne.example": [["10.0.0.5"]], "www.interne.example": [["192.168.1.1"]] });
  assert.equal(await liveHost("interne.example", dns), null);
});

test("recherche : une adresse restée sans réponse au premier passage est redemandée seule, et la recherche aboutit", async () => {
  const seen: Record<string, number> = {};
  const io: FinderIO = {
    liveHost: async (domain) => {
      seen[domain] = (seen[domain] ?? 0) + 1;
      // Première question sur ce domaine : pas de réponse (résolveur saturé). Seconde : il n'existe pas.
      return domain === "lesgourmands.fr" && seen[domain] === 1 ? "incertain" : null;
    },
    page: async () => null,
  };
  const r = await findWebsite(gourmands, 30_000, io);
  assert.equal(r.found, null);
  assert.equal(r.unsure, false, "tout a fini par répondre : « aucun site trouvé » est une conclusion");
  assert.equal(seen["lesgourmands.fr"], 2);
});

test("recherche : si une adresse reste sans réponse même redemandée, rien n'est conclu (à refaire)", async () => {
  const io: FinderIO = { liveHost: async (domain) => (domain === "lesgourmands.fr" ? "incertain" : null), page: async () => null };
  const r = await findWebsite(gourmands, 30_000, io);
  assert.equal(r.found, null);
  assert.equal(r.unsure, true);
});

// --- Numéro lu sur le site du commerce (numéros de la plage réservée à la fiction).
test("numéro du site : le lien « tel: » d'abord, au format français", () => {
  assert.equal(phoneOnPage('<a href="tel:+33499001234">Appeler</a><p>Fax 04 99 00 99 99</p>'), "04 99 00 12 34");
  assert.equal(phoneOnPage('<a href="tel:04%2099%2000%2012%2034">Appeler</a>'), "04 99 00 12 34");
});

test("numéro du site : sans lien, l'unique numéro écrit dans la page (fax ignoré)", () => {
  assert.equal(phoneOnPage("<footer>Tél. : 04.99.00.12.34 — Fax : 04 99 00 12 35</footer>"), "04 99 00 12 34");
  assert.equal(phoneOnPage("<p>Appelez le +33 (0)4 99 00 12 34</p>"), "04 99 00 12 34");
  assert.equal(phoneOnPage('<script type="application/ld+json">{"telephone":"+33499001234"}</script>'), "04 99 00 12 34");
});

test("numéro du site : plusieurs numéros différents sans lien → aucun n'est repris (pas de mauvais numéro)", () => {
  assert.equal(phoneOnPage("<p>Mende : 04 99 00 12 34</p><p>Agence web : 01 99 00 55 12</p>"), null);
  // Le même numéro écrit de deux façons reste un seul numéro.
  assert.equal(phoneOnPage("<p>04 99 00 12 34</p><p>+33 4 99 00 12 34</p>"), "04 99 00 12 34");
});

test("numéro du site : ni SIRET ni suite de chiffres ne passent pour un numéro", () => {
  assert.equal(phoneOnPage("<p>SIRET 893 494 336 00025 — capital 10 000 € — 48000 Mende</p>"), null);
  assert.equal(phoneOnPage("<p>Référence 104990012345</p>"), null);
});

test("numéro du site : absent de l'accueil, lu sur la page « Contact » du même site", async () => {
  const pages: Record<string, string> = {
    "https://etsdurand.example/": '<nav><a href="/realisations">Réalisations</a><a href="/contact">Nous contacter</a></nav>',
    "https://etsdurand.example/contact": "<h1>Contact</h1><p>Téléphone : 04 99 00 12 34</p>",
  };
  const io: FinderIO = { liveHost: async () => null, page: async (url) => (pages[url] ? { html: pages[url], url } : null) };
  assert.equal(await phoneOnSite("https://etsdurand.example/", io), "04 99 00 12 34");
  // Un lien « Contact » vers un autre site n'est pas suivi.
  const away: FinderIO = { liveHost: async () => null, page: async (url) => (url === "https://a.example/" ? { html: '<a href="https://autre.example/contact">Contact</a>', url } : { html: "<p>04 99 00 12 34</p>", url }) };
  assert.equal(await phoneOnSite("https://a.example/", away), null);
});
