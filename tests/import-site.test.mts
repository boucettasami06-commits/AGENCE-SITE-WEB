import assert from "node:assert/strict";
import { test } from "node:test";
import path from "node:path";
import { canonicalUrl, crawlSite, folderIO, robotsBlocks, robotsRules } from "../src/lib/providers/site-crawl";
import { safeUrl } from "../src/lib/providers/site-reader";
import { applyImport, buildPlan, draftOf, guardAdapted, importStats, withAdapted, type Baseline, type Choice, type SectionKey, type SiteImport } from "../src/lib/sites/import-plan";
import { colorsOf, mergePages, pageKind, parsePage } from "../src/lib/sites/import-parse";
import { modelContent, tradeById } from "../src/lib/catalog/index";
import type { SiteContent } from "../src/lib/types";

// Sites d'essai inventés (domaines .example, numéros de la plage réservée à la fiction).
const io = folderIO(path.resolve(import.meta.dirname, "fixtures/import"));
const read = async (host: string): Promise<SiteImport> => {
  const r = await crawlSite(`https://${host}`, { io });
  assert.ok(r.ok, `${host} : ${r.ok ? "" : r.message}`);
  return r.import;
};
const day = (imp: SiteImport, name: string) => imp.hours!.find((h) => h.day === name)!;

/** Un site Websolt tout juste créé depuis un modèle, pour un commerce donné. */
function fresh(tradeId: string, name: string): { content: SiteContent; baseline: Baseline } {
  const trade = tradeById(tradeId)!;
  assert.ok(trade, `métier ${tradeId}`);
  const content = modelContent(trade, "studio", { name, city: "Lyon", address: "1 rue de l'Essai", postalCode: "69002", phone: "04 99 00 00 01", email: "" } as never);
  return { content, baseline: { title: content.title, intro: content.intro, tagline: content.words?.tagline ?? "", cta: content.ctaLabel } };
}
const choicesOf = (plan: ReturnType<typeof buildPlan>) => Object.fromEntries(plan.map((s) => [s.key, s.choice])) as Partial<Record<SectionKey, Choice>>;

test("restaurant à plusieurs pages : coordonnées, horaires, carte avec prix, équipe, photos", async () => {
  const events: string[] = [];
  const r = await crawlSite("bistrot-des-halles.example", { io, onEvent: (e) => events.push(e.step) });
  assert.ok(r.ok);
  const imp = r.import;
  assert.deepEqual([events[0], events.at(-1)], ["connexion", "tri"]);
  assert.ok(events.filter((e) => e === "page").length >= 4, "une étape par page lue");
  assert.ok(imp.pages.length >= 4, "accueil, carte, à propos, contact");
  assert.deepEqual(new Set(imp.pages.map((p) => p.kind)).has("apropos"), true);
  assert.equal(imp.name, "Le Bistrot des Halles");
  assert.equal(imp.sector, "Restaurant");
  assert.match(imp.phone, /^04 99 00/);
  assert.match(imp.email, /@bistrot-des-halles\.example$/);
  assert.ok(imp.address && imp.postalCode && imp.city);
  assert.equal(day(imp, "Lundi").closed, true);
  assert.deepEqual(day(imp, "Mardi").slots, [{ from: "12:00", to: "14:00" }, { from: "19:00", to: "22:00" }]);
  assert.equal(imp.services.length, 7);
  assert.ok(imp.services.every((s) => /\d+(?:,\d+)? ?€/.test(s.price)), "chaque plat garde son prix affiché");
  assert.ok(imp.services.some((s) => s.group), "les rubriques de la carte sont gardées");
  assert.deepEqual(imp.team.map((t) => t.name), ["Claire Vidal", "Julien Roux"]);
  assert.equal(imp.cta, "Réserver une table");
  assert.ok(imp.intro.length > 80, "la présentation vient de la page « à propos »");
  assert.ok(imp.socials.some((s) => s.label === "Instagram"));
  assert.equal(imp.colors[0], "#8c2f1b");
  assert.equal(imp.images.length, 5);
  assert.ok(imp.images.every((i) => i.src.startsWith("https://") && !/-\d+x\d+\./.test(i.src)), "adresses d'origine, sans vignette réduite");
  assert.ok(imp.problems.some((p) => /illisible.*mentions-legales/.test(p)), "la page illisible est signalée");
});

test("barbier sur une seule page : nom, durées, prix « à partir de », questions fréquentes", async () => {
  const imp = await read("barbier-du-port.example");
  assert.equal(imp.name, "Barbier du Port");
  assert.equal(imp.pages.length, 1);
  assert.equal(imp.services.length, 5);
  assert.ok(imp.services.some((s) => /^À partir de 14/.test(s.price)));
  assert.ok(imp.services.every((s) => !/^\d+ ?(min|h)\b/.test(s.name)), "une durée n'est pas un nom de prestation");
  assert.equal(imp.faq.length, 2);
  assert.ok(imp.practical.every((p) => !imp.faq.some((f) => f.answer.includes(p))), "les réponses ne sont pas relevées deux fois");
  assert.deepEqual(day(imp, "Samedi").slots, [{ from: "08:30", to: "18:00" }]);
  assert.equal(day(imp, "Dimanche").closed, true);
  assert.equal(imp.email, "", "pas d'e-mail sur le site : rien n'est inventé");
});

test("institut de beauté : soins rangés par rubrique, durée en description, questions d'une page dédiée", async () => {
  const imp = await read("institut-eclat.example");
  assert.equal(imp.sector, "Institut de beauté");
  assert.deepEqual(imp.services.map((s) => s.name).slice(0, 3), ["Soin éclat express", "Soin hydratant profond", "Soin anti-âge"]);
  assert.deepEqual(imp.services.map((s) => s.price).slice(0, 3), ["39 €", "68 €", "À partir de 85 €"]);
  assert.equal(imp.services[0].description, "30 min");
  assert.deepEqual([...new Set(imp.services.map((s) => s.group))], ["Soins du visage", "Épilations", "Modelages"]);
  assert.equal(imp.faq.length, 2);
  assert.equal(imp.cta, "Prendre rendez-vous");
  assert.deepEqual(imp.hoursGuessed, ["Dimanche"], "un jour absent du site est signalé, pas affirmé");
});

test("artisan : prestations sans prix, beaucoup de photos, page fermée aux robots non lue", async () => {
  const imp = await read("renov-habitat.example");
  assert.equal(imp.services.length, 3);
  assert.ok(imp.services.every((s) => s.price === "" && s.description.length > 40), "aucun tarif inventé");
  assert.ok(imp.images.length >= 26);
  assert.equal(imp.owner, "Paul Verdier");
  assert.ok(imp.problems.some((p) => /robots/.test(p)));
  assert.equal(draftOf(imp, 8).photos.length, 8, "huit photos retenues d'office, le reste au choix");
});

test("site en JavaScript : seules les données publiées sont lues, et c'est dit", async () => {
  const imp = await read("appli-js.example");
  assert.equal(imp.jsOnly, true);
  assert.equal(imp.name, "Studio Pilates Lumière");
  assert.equal(imp.services.length, 0);
  assert.equal(imp.intro, "");
  assert.ok(imp.problems.some((p) => /JavaScript/.test(p)));
});

test("site inaccessible, protégé ou fermé aux robots : refus expliqué, rien n'est contourné", async () => {
  const cases: [string, string][] = [["site-protege.example", "protege"], ["robots-ferme.example", "robots"], ["inconnu.example", "introuvable"]];
  for (const [host, reason] of cases) {
    const r = await crawlSite(host, { io });
    assert.equal(r.ok, false, host);
    if (!r.ok) {
      assert.equal(r.reason, reason, host);
      assert.ok(r.message.length > 20);
    }
  }
});

test("nombre de pages limité", async () => {
  const r = await crawlSite("renov-habitat.example", { io, maxPages: 2 });
  assert.ok(r.ok);
  assert.equal(r.import.pages.length, 2);
});

test("robots.txt : règles du groupe « * », Allow plus long que Disallow", () => {
  const rules = robotsRules("User-agent: Googlebot\nDisallow: /tout\n\nUser-agent: *\nDisallow: /prive/\nDisallow: /compte\nAllow: /prive/public\n");
  assert.equal(robotsBlocks(rules, "/prive/dossier"), true);
  assert.equal(robotsBlocks(rules, "/prive/public/page"), false);
  assert.equal(robotsBlocks(rules, "/compte"), true);
  assert.equal(robotsBlocks(rules, "/tout"), false);
  assert.equal(robotsBlocks(robotsRules("User-agent: *\nDisallow:\n"), "/"), false);
  assert.equal(robotsBlocks(robotsRules("User-agent: *\nDisallow: /\n"), "/contact"), true);
});

test("adresse normalisée pour la mémoire de 24 h", () => {
  assert.equal(canonicalUrl("WWW.Exemple.fr/"), canonicalUrl("https://www.exemple.fr"));
  assert.equal(canonicalUrl("ftp://exemple.fr"), null);
  for (const bad of ["", "ceci n'est pas une adresse", "file:///etc/passwd", "javascript:alert(1)", "mailto:a@exemple.fr", "localhost"]) assert.equal(canonicalUrl(bad), null, bad);
  assert.equal(canonicalUrl("exemple.fr/contact#plan"), "https://exemple.fr/contact");
});

test("type de page reconnu à son adresse ou à son lien", () => {
  assert.equal(pageKind("https://x.example/a-propos"), "apropos");
  assert.equal(pageKind("https://x.example/nos-tarifs"), "tarifs");
  assert.equal(pageKind("https://x.example/page-3", "Nos réalisations"), "galerie");
  assert.equal(pageKind("https://x.example/contact"), "contact");
  assert.equal(pageKind("https://x.example/mentions-legales"), "mentions");
});

test("protection SSRF : adresses privées, services internes, métadonnées cloud et protocoles refusés", async () => {
  const refused = [
    "http://localhost/", "http://127.0.0.1/", "http://10.0.0.5/", "http://192.168.1.1/admin", "http://172.16.0.1/", "http://169.254.169.254/latest/meta-data/",
    "http://[::1]/", "http://[fd00::1]/", "http://2130706433/", "http://0x7f.0.0.1/", "http://metadata.google.internal/", "http://intranet/", "http://serveur.local/",
    "file:///etc/passwd", "ftp://exemple.fr/", "gopher://exemple.fr/", "javascript:alert(1)", "http://exemple.fr:8080/", "http://exemple.fr:22/", "https://utilisateur:secret@exemple.fr/",
  ];
  for (const url of refused) assert.equal(await safeUrl(url), null, url);
  // Une redirection vers une adresse interne est revérifiée de la même façon.
  assert.equal(await safeUrl("http://169.254.169.254/", "https://exemple.fr/"), null);
  assert.equal(await safeUrl("/admin", "http://127.0.0.1/"), null);
});

test("plan d'import sur un modèle neuf : les textes du modèle sont remplacés, les coordonnées complétées, la couleur gardée", async () => {
  const imp = await read("bistrot-des-halles.example");
  const { content, baseline } = fresh("bistrot", "Le Bistrot des Halles");
  const draft = draftOf(imp);
  const plan = buildPlan(imp, draft, content, baseline);
  const by = Object.fromEntries(plan.map((s) => [s.key, s]));
  assert.equal(by.accroche.choice, "remplacer");
  assert.equal(by.prestations.choice, "remplacer");
  assert.equal(by.coordonnees.choice, "fusionner", "les coordonnées de la fiche ne sont jamais écrasées d'office");
  assert.equal(by.couleur.choice, "conserver");
  assert.equal(by.identite.found, false, "même nom : rien à importer");
  const stats = importStats(imp, plan);
  assert.equal(stats.pages, imp.pages.length);
  assert.equal(stats.images, 5);
  assert.ok(stats.texts > 10);
  assert.ok(stats.filled.length >= 5);
});

test("contenu saisi à la main : jamais remplacé d'office (fusion ou conservation proposée)", async () => {
  const imp = await read("bistrot-des-halles.example");
  const { content, baseline } = fresh("bistrot", "Le Bistrot des Halles");
  content.title = "Mon titre écrit à la main";
  content.services = [{ id: "a", name: "Menu du jour", description: "", price: "19 €" }];
  content.touched = ["services"];
  content.hoursConfirmed = true;
  content.photos.own = ["https://exemple.fr/ma-photo.jpg"];
  const plan = buildPlan(imp, draftOf(imp), content, baseline);
  const by = Object.fromEntries(plan.map((s) => [s.key, s]));
  for (const k of ["accroche", "prestations", "horaires", "photos"]) {
    assert.equal(by[k].manual, true, k);
    assert.notEqual(by[k].choice, "remplacer", k);
  }
  const out = applyImport(content, draftOf(imp), choicesOf(plan));
  assert.equal(out.title, "Mon titre écrit à la main");
  assert.ok(out.services.some((s) => s.name === "Menu du jour" && s.price === "19 €"), "la prestation saisie est gardée");
  assert.ok(out.services.length > 1, "celles du site s'ajoutent");
  assert.equal(out.photos.own![0], "https://exemple.fr/ma-photo.jpg");
});

test("import appliqué : chaque contenu arrive dans le bon champ du modèle", async () => {
  const imp = await read("bistrot-des-halles.example");
  const { content, baseline } = fresh("bistrot", "Le Bistrot des Halles");
  content.contact.email = "";
  const draft = draftOf(imp);
  const plan = buildPlan(imp, draft, content, baseline);
  const before = structuredClone(content);
  const out = applyImport(content, draft, choicesOf(plan), { library: [] });
  assert.deepEqual(content, before, "le contenu d'origine n'est pas modifié (aperçu sans effet)");
  assert.equal(out.title, imp.title);
  assert.equal(out.intro, imp.intro);
  assert.equal(out.ctaLabel, "Réserver une table");
  assert.equal(out.words?.tagline, imp.tagline);
  assert.deepEqual(out.services.map((s) => [s.name, s.price]), imp.services.map((s) => [s.name, s.price]));
  assert.ok(out.services.every((s) => s.id));
  assert.equal(out.hoursConfirmed, true);
  assert.deepEqual(out.hours.find((h) => h.day === "Mardi")!.slots, [{ from: "12:00", to: "14:00" }, { from: "19:00", to: "22:00" }]);
  assert.equal(out.contact.phone, "04 99 00 00 01", "téléphone de la fiche gardé");
  assert.equal(out.contact.email, imp.email, "e-mail manquant complété");
  assert.deepEqual(out.photos.own, draft.photos);
  assert.equal(out.photos.hero, draft.photos[0]);
  const team = out.blocks!.find((b) => b.type === "team")!;
  assert.deepEqual(team.items!.map((i) => i.title), ["Claire Vidal", "Julien Roux"]);
  assert.equal(out.style?.color, before.style?.color, "couleur du modèle gardée tant qu'on ne la choisit pas");
  assert.ok(["intro", "services", "photos"].every((k) => out.touched.includes(k)));
  const withColor = applyImport(content, draft, { couleur: "remplacer" });
  if (before.style) assert.equal(withColor.style?.color, "#8c2f1b");
});

test("« ignorer » et « conserver » ne changent rien ; rien n'est inventé pour ce qui manque", async () => {
  const imp = await read("appli-js.example");
  const { content, baseline } = fresh("barbier", "Studio Pilates Lumière");
  const draft = draftOf(imp);
  const plan = buildPlan(imp, draft, content, baseline);
  const by = Object.fromEntries(plan.map((s) => [s.key, s]));
  for (const k of ["prestations", "horaires", "photos", "faq", "equipe"]) assert.equal(by[k].choice, "ignorer", k);
  assert.ok(importStats(imp, plan).missing.includes("prestations"));
  const all = Object.fromEntries(plan.map((s) => [s.key, "remplacer"])) as Partial<Record<SectionKey, Choice>>;
  const out = applyImport(content, draft, all);
  assert.deepEqual(out.services, content.services, "aucune prestation relevée : celles du modèle ne bougent pas");
  assert.deepEqual(out.hours, content.hours);
  assert.equal(out.hoursConfirmed, content.hoursConfirmed);
  assert.deepEqual(applyImport(content, draft, Object.fromEntries(plan.map((s) => [s.key, "ignorer"]))), content);
  assert.deepEqual(applyImport(content, draft, Object.fromEntries(plan.map((s) => [s.key, "conserver"]))), content);
});

test("questions fréquentes : bloc créé avant la prise de rendez-vous, fusion sans doublon", async () => {
  const imp = await read("institut-eclat.example");
  const { content } = fresh("barbier", "Institut Éclat");
  content.blocks = [{ type: "faq", title: "Questions", items: [{ title: "Comment annuler un rendez-vous ?", text: "Ma réponse." }] }, { type: "booking", title: "Réserver" }];
  const merged = applyImport(content, draftOf(imp), { faq: "fusionner" });
  const faq = merged.blocks!.find((b) => b.type === "faq")!;
  assert.equal(faq.items!.length, 2);
  assert.equal(faq.items![0].text, "Ma réponse.", "la réponse saisie à la main est gardée");
  content.blocks = [{ type: "booking", title: "Réserver" }];
  const created = applyImport(content, draftOf(imp), { faq: "remplacer" });
  assert.deepEqual(created.blocks!.map((b) => b.type), ["faq", "booking"]);
});

test("textes adaptés par l'IA : tout fait ajouté (prix, durée, lien, prestation) est écarté", async () => {
  const imp = await read("institut-eclat.example");
  const guarded = guardAdapted(imp, {
    title: "Soins du visage et épilations à Annecy",
    tagline: "Dès 9 € la séance",
    intro: "Sophie et son équipe vous reçoivent au calme, à deux rues du lac, depuis 1998.",
    services: [
      { name: "Soin éclat express", description: "Un soin court pour un teint frais." },
      { name: "Soin hydratant profond", description: "Promotion : 50 € au lieu de 68 €." },
      { name: "Massage aux pierres chaudes", description: "Un moment de détente." },
    ],
    faq: [{ question: "Proposez-vous des cartes cadeaux ?", answer: "Oui, valables un an, à commander sur www.exemple.fr." }, { question: "Comment annuler un rendez-vous ?", answer: "Prévenez-nous 24 heures à l'avance par téléphone." }],
  });
  assert.equal(guarded.title, "Soins du visage et épilations à Annecy");
  assert.equal(guarded.tagline, "", "sous-titre absent du site ou prix inventé : écarté");
  assert.equal(guarded.intro, "", "année inventée : texte écarté");
  assert.deepEqual(guarded.services.map((s) => s.name), ["Soin éclat express"], "prix modifié et prestation inventée écartés");
  assert.deepEqual(guarded.faq.map((f) => f.question), ["Comment annuler un rendez-vous ?"], "lien ajouté écarté");
  const draft = withAdapted(draftOf(imp), guarded);
  assert.equal(draft.intro, imp.intro, "texte écarté : l'original reste");
  assert.equal(draft.services.find((s) => s.name === "Soin éclat express")!.description, "Un soin court pour un teint frais.");
  assert.equal(draft.services.find((s) => s.name === "Soin hydratant profond")!.price, "68 €", "les prix ne passent jamais par l'IA");
});

// Mises en page rencontrées sur de vrais sites (contenus inventés ici) : le prix est seul sur sa ligne.
const page = (body: string, title = "Essai") => parsePage(`<!DOCTYPE html><html lang="fr"><head><title>${title}</title></head><body><main>${body}</main></body></html>`, "https://essai.example/");
const rows = (html: string) => page(html).services.map((x) => [x.name, x.description, x.price, x.group ?? ""]);

test("prix seul sur sa ligne : « nom / durée / prix » (la durée n'est jamais le nom)", () => {
  const item = (n: string, d: string, p: string) => `<div class="s"><div>${n}</div><div>${d}</div><div>${p}</div></div>`;
  assert.deepEqual(
    rows(`<h2>Cheveux & Barbe</h2>${item("Coupe homme", "30min", "25 €")}${item("Coupe et barbe", "40min", "30 €")}<h2>Soins</h2>${item("Soin du visage", "1h 15min", "45 €")}<div class="s"><div>Taille de barbe</div><div>15 €</div></div>`),
    [["Coupe homme", "30min", "25 €", "Cheveux & Barbe"], ["Coupe et barbe", "40min", "30 €", "Cheveux & Barbe"], ["Soin du visage", "1h 15min", "45 €", "Soins"], ["Taille de barbe", "", "15 €", "Soins"]],
  );
});

test("prix seul sur sa ligne : « nom / description / prix », supplément cité dans un texte ignoré", () => {
  const item = (n: string, d: string, p: string) => `<article><span class="n">${n}</span><p>${d}</p><span class="p">${p}</span></article>`;
  const got = rows(`<h2>Beauté des mains</h2>${item("Manucure simple", "Mise en forme, cuticules, soin de la main", "20 €")}${item("Semi-permanent", "Limage, cuticules, pose, crème", "27 €")}${item("Effet chrome", "Effet miroir métallisé. Dépose semi +3 €.", "35 €")}<h2>Pieds</h2>${item("Beauté des pieds", "Bain, limage, cuticules, crème", "32 €")}`);
  assert.deepEqual(got.map((r) => [r[0], r[2], r[3]]), [["Manucure simple", "20 €", "Beauté des mains"], ["Semi-permanent", "27 €", "Beauté des mains"], ["Effet chrome", "35 €", "Beauté des mains"], ["Beauté des pieds", "32 €", "Pieds"]]);
  assert.equal(got[0][1], "Mise en forme, cuticules, soin de la main");
  assert.ok(!got.some((r) => r[2] === "3 €"), "« +3 € » dans une description n'est pas une prestation");
});

test("intertitre suivi d'un seul prix : c'est le nom de la prestation, pas une rubrique", () => {
  const got = rows(`<h2>Nos soins</h2><h3>Soin éclat</h3><p>Nettoyage, gommage et masque pour un teint frais.</p><p class="prix">39 €</p><h3>Soin hydratant</h3><p>Une heure pour les peaux sèches.</p><p class="prix">68 €</p>`);
  assert.deepEqual(got, [["Soin éclat", "Nettoyage, gommage et masque pour un teint frais.", "39 €", "Nos soins"], ["Soin hydratant", "Une heure pour les peaux sèches.", "68 €", "Nos soins"]]);
});

test("prix écrit deux fois autour de chaque plat (et « € 13 » remis dans l'ordre)", () => {
  const item = (t: string, d: string, p: string, extra = "") => `<div class="item"><span class="haut">${p}</span><div class="titre">${t}</div>${d ? `<div class="desc">${d}</div>` : ""}<span class="bas">${p}</span>${extra ? `<div class="plus">${extra}</div>` : ""}</div>`;
  const got = rows(`<h2>Brunch</h2>${item("TARTINE TOMATE", "Pain grillé, tomate, huile d'olive", "€ 13", "+ jambon 4")}${item("ŒUFS BROUILLÉS", "Œufs, herbes, pain toasté", "€ 13")}${item("CROISSANT JAMBON", "", "€ 12")}${item("GRANOLA", "Yaourt, fruits frais", "€ 9")}`);
  assert.deepEqual(got.map((r) => [r[0], r[2]]), [["TARTINE TOMATE", "13 €"], ["ŒUFS BROUILLÉS", "13 €"], ["CROISSANT JAMBON", "12 €"], ["GRANOLA", "9 €"]]);
  assert.equal(got[0][1], "Pain grillé, tomate, huile d'olive");
});

test("deux prestations au même prix à la suite ne sont pas prises pour un prix écrit deux fois", () => {
  const got = rows(`<ul><li>Coupe femme</li><li>30 €</li><li>Coupe homme</li><li>30 €</li><li>Brushing</li><li>22 €</li><li>Couleur</li><li>48 €</li></ul>`);
  assert.deepEqual(got.map((r) => [r[0], r[2]]), [["Coupe femme", "30 €"], ["Coupe homme", "30 €"], ["Brushing", "22 €"], ["Couleur", "48 €"]]);
});

test("un titre d'accroche en forme de question n'est pas une question fréquente", () => {
  assert.deepEqual(page(`<h2>Où nous trouver ?</h2><p>12 rue de l'Essai, 48000 Mende, du lundi au vendredi.</p><h2>Vous avez un projet ?</h2><p>Contactez-nous pour une étude gratuite de votre projet.</p>`).faq, []);
  assert.equal(page(`<h2>Faut-il prendre rendez-vous ?</h2><p>Oui, par téléphone ou sur place, la veille au plus tard.</p>`).faq.length, 0, "une seule question isolée : pas assez pour une rubrique");
  assert.equal(page(`<h3>Faut-il prendre rendez-vous ?</h3><p>Oui, par téléphone ou sur place, la veille au plus tard.</p><h3>Acceptez-vous la carte bancaire ?</h3><p>Oui, ainsi que les espèces et les chèques.</p>`).faq.length, 2);
  assert.equal(page(`<details><summary>Où se garer ?</summary><p>Un parking gratuit se trouve derrière le salon.</p></details>`).faq.length, 1, "un bloc dépliable est une vraie question");
});

test("couleurs livrées d'office par WordPress ou Bootstrap écartées", () => {
  const found = colorsOf(":root{--wp-admin-theme-color:#3858e9;--wp--preset--color--vivid-red:#cf2e2e}a{color:#007cba}.btn{background:#0d6efd}.marque{background:#8a2f3c}h1{color:#8a2f3c}");
  assert.deepEqual([...found.keys()], ["#8a2f3c"]);
});

test("nom trop long tiré du titre : sa première partie ; horaires trop partiels non proposés", () => {
  const home = parsePage(`<!DOCTYPE html><html lang="fr"><head><title>Maisons Essai 48 : Constructeur de maisons individuelles en Lozère et alentours, rénovation</title></head><body><main><h1>Bienvenue</h1><p>Lundi : 8h - 12h</p><p>Vendredi : 8h - 12h</p><p>29 rue des Alouettes - 48000 Mende</p></main></body></html>`, "https://maisons-essai.example/");
  const problems: string[] = [];
  const imp = mergePages([{ ...home, kind: "accueil" }], problems);
  assert.equal(imp.name, "Maisons Essai 48");
  assert.equal(imp.hours, null, "deux jours lus sur sept : rien n'est affirmé pour les autres");
  assert.ok(problems.some((x) => /en partie/.test(x)));
  assert.ok(!/[-\s]$/.test(imp.address));
});

test("site presque vide (application sans texte dans son code) : le récapitulatif le dit au lieu de rester muet", async () => {
  const html = `<!doctype html><html lang="fr"><head><title>Atelier Verre Clair</title></head><body><section class="app"></section><script src="/app.js"></script></body></html>`;
  const empty = { page: async (u: string) => ({ ok: true as const, url: "https://atelier-verre-clair.example/", html, status: 200, from: u }), text: async () => null, bytes: async () => null };
  const r = await crawlSite("atelier-verre-clair.example", { io: empty as unknown as Parameters<typeof crawlSite>[1] extends { io?: infer T } | undefined ? T : never });
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.import.services.length, 0);
  assert.equal(r.import.intro, "");
  assert.ok(r.import.problems.some((p) => /Presque aucun contenu|JavaScript/.test(p)), r.import.problems.join(" | "));
});
