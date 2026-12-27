import assert from "node:assert/strict";
import { test } from "node:test";
import { modelContent, publicShowcases, publicTrades, SHOWCASES, styleNameOf, tradeById } from "../src/lib/catalog";
import { buildCards, libraryFilters, PROFESSIONS, searchCards, SITE_KINDS } from "../src/lib/catalog/library-cards";
import { libraryData } from "../src/lib/catalog/library";
import { FAMILIES, isUniverse, UNIVERSES } from "../src/lib/catalog/universes";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { crawlSite, folderIO } from "../src/lib/providers/site-crawl";
import { applyImport, buildPlan, draftOf, type Choice, type SectionKey } from "../src/lib/sites/import-plan";

// Plages de numéros réservées à la fiction (ARCEP) : aucun numéro de démonstration ne peut appartenir à un vrai abonné.
const FICTION = /^(01 99 00|02 61 91|03 53 01|04 65 71|05 36 49|06 39 98) \d\d \d\d$/;

test("univers graphiques : quatorze univers distincts, chacun rattaché à une famille de style", () => {
  assert.equal(UNIVERSES.length, 14);
  assert.equal(new Set(UNIVERSES.map((u) => u.id)).size, 14);
  assert.equal(new Set(UNIVERSES.map((u) => u.name)).size, 14);
  for (const u of UNIVERSES) {
    assert.ok(FAMILIES.some((f) => f.id === u.family), `famille inconnue pour ${u.id}`);
    assert.match(u.accent, /^#[0-9a-f]{6}$/);
    assert.equal(u.traits.length, 2);
    assert.ok(u.pitch.length > 30 && u.pitch.length < 140, `description de ${u.id}`);
  }
  assert.equal(UNIVERSES.filter((u) => u.origin === "recupere").length, 6);
  assert.ok(isUniverse("galaxie") && !isUniverse("signature") && !isUniverse(undefined));
});

test("modèles de la collection : identifiants uniques, métier et univers existants, chaque univers servi", () => {
  assert.equal(new Set(SHOWCASES.map((s) => s.id)).size, SHOWCASES.length);
  for (const s of SHOWCASES) {
    assert.match(s.id, /^[a-z0-9-]{3,60}$/);
    assert.ok(tradeById(s.trade), `${s.id} : métier ${s.trade} inconnu`);
    assert.ok(isUniverse(s.univers), `${s.id} : univers inconnu`);
    assert.match(s.accent, /^#[0-9a-f]{6}$/);
  }
  for (const u of UNIVERSES) assert.ok(SHOWCASES.filter((s) => s.univers === u.id).length >= 3, `moins de trois modèles pour ${u.id}`);
  // Un même métier n'est jamais présenté deux fois dans le même univers.
  assert.equal(new Set(SHOWCASES.map((s) => `${s.trade}|${s.univers}`)).size, SHOWCASES.length);
});

test("modèles de la collection : uniquement des commerces fictifs (numéros réservés à la fiction, adresses en .example)", () => {
  const names = new Set<string>();
  const phones = new Set<string>();
  for (const s of SHOWCASES) {
    assert.match(s.business.phone, FICTION, `${s.id} : numéro hors des plages de fiction`);
    assert.match(s.business.email, /^[a-z0-9.-]+@[a-z0-9-]+\.example$/, `${s.id} : adresse hors du domaine .example`);
    assert.match(s.business.postalCode, /^\d{5}$/);
    names.add(s.business.name);
    phones.add(s.business.phone);
    // Le commerce de la collection n'est pas celui de la fiche du métier : chaque modèle a sa propre identité.
    assert.notEqual(s.business.name, tradeById(s.trade)!.business.name, `${s.id} : même nom que la démonstration classique`);
  }
  assert.equal(names.size, SHOWCASES.length, "deux modèles portent le même nom de commerce");
  assert.equal(phones.size, SHOWCASES.length, "deux modèles portent le même numéro");
});

test("modèles de la collection : textes de démonstration rédigés (ni vides ni de remplissage)", () => {
  for (const s of SHOWCASES) {
    assert.ok(s.title.length >= 12 && s.title.length <= 70, `${s.id} : titre (${s.title.length})`);
    assert.ok(s.tagline.length >= 20 && s.tagline.length <= 120, `${s.id} : sous-titre (${s.tagline.length})`);
    assert.ok(s.intro.length >= 250, `${s.id} : présentation trop courte`);
    assert.ok(s.pitch.length >= 50 && s.pitch.length <= 190, `${s.id} : description (${s.pitch.length})`);
    assert.doesNotMatch(`${s.title} ${s.tagline} ${s.intro} ${s.pitch}`, /lorem|ipsum|xxx|todo/i);
  }
  assert.equal(new Set(SHOWCASES.map((s) => s.title)).size, SHOWCASES.length, "deux modèles ont le même titre");
});

test("démonstration d'un modèle de la collection : commerce fictif, univers et couleur du modèle", () => {
  for (const s of publicShowcases()) {
    const c = modelContent(tradeById(s.trade)!, "signature", undefined, [], s);
    assert.equal(c.businessName, s.business.name);
    assert.equal(c.fictitious, true, `${s.id} : la démonstration doit être signalée comme fictive`);
    assert.deepEqual(c.model, { trade: s.trade, variant: "signature", univers: s.univers });
    assert.equal(c.style?.color, s.accent);
    assert.equal(c.contact.phone, s.business.phone);
    assert.doesNotMatch(JSON.stringify(c), /\{name\}|\{city\}/, `${s.id} : variable non remplacée`);
    assert.ok(c.words?.tagline, `${s.id} : sous-titre absent`);
    assert.ok(c.intro.includes(s.business.name) || c.intro.includes(s.business.city) || !/\{/.test(s.intro));
  }
});

test("site créé depuis un modèle de la collection : les données du prospect remplacent toutes les données fictives", () => {
  const prospect = { name: "Atelier Test Zéro", activity: "Coiffeur", address: "1 place du Banc d'Essai", postalCode: "13001", city: "Marseille", phone: "04 65 71 99 99", email: "contact@atelier-test.example", fictitious: false };
  for (const s of publicShowcases()) {
    const trade = tradeById(s.trade)!;
    const c = modelContent(trade, "signature", prospect, ["https://photos.example/a.jpg", "https://photos.example/b.jpg"], s);
    assert.equal(c.businessName, prospect.name);
    assert.equal(c.contact.phone, prospect.phone);
    assert.equal(c.contact.city, prospect.city);
    assert.notEqual(c.fictitious, true, `${s.id} : un vrai commerce ne doit pas être signalé comme fictif`);
    assert.equal(c.model?.univers, s.univers, "l'univers graphique est conservé");
    assert.equal(c.photos.hero, "https://photos.example/a.jpg", "les photos du commerce passent en premier");
    // Plus aucune trace du commerce fictif de la démonstration (ni celui du modèle, ni celui de la fiche du métier).
    const all = JSON.stringify(c);
    for (const fake of [s.business, trade.business]) {
      assert.ok(!all.includes(fake.name), `${s.id} : le nom fictif « ${fake.name} » reste dans le site`);
      assert.ok(!all.includes(fake.phone), `${s.id} : le numéro fictif reste dans le site`);
      assert.ok(!all.includes(fake.email), `${s.id} : l'adresse e-mail fictive reste dans le site`);
      assert.ok(!all.includes(fake.address), `${s.id} : l'adresse fictive reste dans le site`);
    }
  }
});

test("bibliothèque : une fiche par modèle de collection et par métier × style, sans rien retirer de l'existant", () => {
  const data = libraryData();
  const cards = buildCards(data);
  const trades = publicTrades();
  assert.equal(cards.filter((c) => c.origin === "classique").length, trades.length * 3, "chaque métier vérifié garde ses trois styles");
  assert.equal(cards.filter((c) => c.origin === "collection").length, publicShowcases().length);
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
  for (const c of cards) {
    assert.ok(c.name && c.tradeName && c.styleName && c.pitch, `${c.id} : fiche incomplète`);
    assert.ok(c.features.length >= 2 && c.features.length <= 4, `${c.id} : ${c.features.length} caractéristiques`);
    assert.ok(SITE_KINDS.some((k) => k.id === c.kind));
    assert.ok(c.demo.startsWith("/modeles/") && c.use.includes(`metier=${c.trade}`));
    if (c.origin === "collection") assert.ok(c.use.includes(`modele=${c.id}`) && c.use.includes("style=signature") && c.thumb === `/modeles/vignettes/c-${c.id}.webp`);
  }
  // Les modèles de la collection ouvrent la bibliothèque, et deux voisins ne sont jamais du même univers.
  const head = cards.slice(0, publicShowcases().length);
  assert.ok(head.every((c) => c.origin === "collection"));
  for (let i = 1; i < UNIVERSES.length; i++) assert.notEqual(head[i].style, head[i - 1].style);
});

test("bibliothèque : les douze métiers demandés ont chacun plusieurs directions artistiques", () => {
  const cards = buildCards(libraryData());
  assert.equal(PROFESSIONS.length, 12);
  for (const p of PROFESSIONS) {
    const mine = cards.filter((c) => c.profession === p.id);
    const styles = new Set(mine.map((c) => c.style));
    assert.ok(styles.size >= 4, `${p.name} : ${styles.size} directions artistiques seulement`);
    assert.ok(mine.some((c) => c.origin === "collection"), `${p.name} : aucun modèle de collection`);
    if (p.id !== "vin") assert.ok(new Set(mine.filter((c) => c.origin === "collection").map((c) => c.style)).size >= 2, `${p.name} : un seul univers de collection`);
  }
});

test("bibliothèque : filtres par métier, style graphique et type de site, et recherche libre", () => {
  const cards = buildCards(libraryData());
  const f = libraryFilters(cards);
  assert.ok(f.professions.length >= 12 && f.families.length >= 10 && f.kinds.length >= 3);
  for (const p of f.professions) assert.ok(cards.some((c) => c.profession === p.id));
  for (const fam of f.families) assert.ok(cards.some((c) => c.family === fam.id));
  const hit = (q: string) => searchCards(q, cards);
  assert.ok(hit("barbier").every((c) => c.trade === "barbier") && hit("barbier").length >= 4);
  assert.ok(hit("galaxie").length >= 3 && hit("galaxie").every((c) => c.style === "galaxie"));
  assert.ok(hit("vigneron").some((c) => c.trade === "domaine-viticole"));
  assert.equal(hit("zzzzqq").length, 0);
  assert.equal(hit("  ").length, cards.length);
});

test("nom de l'habillage d'un site : l'univers graphique quand il y en a un, sinon le style", () => {
  assert.equal(styleNameOf({ trade: "barbier", variant: "signature", univers: "beton" }), "Béton");
  assert.equal(styleNameOf({ trade: "barbier", variant: "studio" }), "Studio");
  assert.equal(styleNameOf(undefined), "");
});

test("import d'un site existant par son adresse dans un modèle de la collection : contenu repris, univers conservé", async () => {
  // Site d'essai inventé (domaine .example), lu depuis les fichiers de test : aucun appel au réseau.
  const r = await crawlSite("https://bistrot-des-halles.example", { io: folderIO(path.resolve(import.meta.dirname, "fixtures/import")) });
  assert.ok(r.ok);
  const showcase = SHOWCASES.find((s) => s.id === "trois-pendules")!;
  const prospect = { name: "Le Bistrot des Halles", activity: "Restaurant", city: "Lyon", address: "1 rue de l'Essai", postalCode: "69002", phone: "04 65 71 00 01", email: "", fictitious: false };
  const content = modelContent(tradeById(showcase.trade)!, "signature", prospect, [], showcase);
  const baseline = { title: content.title, intro: content.intro, tagline: content.words?.tagline ?? "", cta: content.ctaLabel };
  const draft = draftOf(r.import);
  const plan = buildPlan(r.import, draft, content, baseline);
  const by = Object.fromEntries(plan.map((s) => [s.key, s]));
  assert.equal(by.accroche.choice, "remplacer", "les textes posés par le modèle de collection ne comptent pas comme saisis à la main");
  assert.equal(by.prestations.choice, "remplacer");
  const next = applyImport(content, draft, Object.fromEntries(plan.map((s) => [s.key, s.choice])) as Partial<Record<SectionKey, Choice>>);
  assert.deepEqual(next.model, { trade: "bistrot", variant: "signature", univers: "ardoise" }, "l'univers graphique survit à l'import");
  assert.equal(next.services.length, r.import.services.length, "la carte du site d'origine remplace celle du modèle");
  assert.notEqual(next.title, content.title);
  assert.ok(!JSON.stringify(next).includes(showcase.business.name), "plus de trace du commerce fictif");
});

test("modèles de la collection : la ville du commerce fictif reste celle du métier quand il dessert des communes nommées", () => {
  for (const s of SHOWCASES) {
    const trade = tradeById(s.trade)!;
    if (trade.blocks.some((b) => b.type === "zone" && (b.items?.length ?? 0) > 0)) {
      assert.equal(s.business.city, trade.business.city, `${s.id} : les communes desservies sont celles de ${trade.business.city}`);
    }
  }
});

test("aucun modèle ne reprend le nom d'un vrai client", () => {
  // Sites réalisés pour de vrais commerces : seul leur design a pu inspirer un univers, jamais leur nom.
  // Ces noms ne figurent pas ici en clair : on compare l'empreinte de chaque suite d'un à trois mots.
  const interdits = new Set(["c421f1afe174283b", "5fb776d28b792b4b", "67b97daa282d4378", "ff8c1be71e06876e"]);
  const dirs = ["src/lib/catalog", "src/lib/catalog/data", "src/components/univers", "public/univers"];
  for (const dir of dirs) {
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      if (!f.isFile()) continue;
      const words = readFileSync(path.join(dir, f.name), "utf8").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z]+/).filter(Boolean);
      const seen = new Set<string>();
      for (let i = 0; i < words.length; i++) {
        for (let n = 1; n <= 3 && i + n <= words.length; n++) seen.add(words.slice(i, i + n).join(" "));
      }
      for (const g of seen) {
        assert.ok(!interdits.has(createHash("sha256").update(g).digest("hex").slice(0, 16)), `${dir}/${f.name} contient le nom d'un vrai client (« ${g} »)`);
      }
    }
  }
});

test("feuilles de style des univers : fichiers statiques et empreintes à jour", () => {
  const r = spawnSync(process.execPath, ["scripts/univers.mjs", "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});
