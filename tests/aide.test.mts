import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { discoveryOpen } from "../src/lib/billing/discovery";
import { COMMON_PROBLEMS, HELP_CATEGORIES, HELP_ITEMS, helpForPage, helpItem, plain, POPULAR } from "../src/lib/help/index";
import { near, searchHelp } from "../src/lib/help/search";
import { NAV } from "../src/components/app/nav";

test("aide : identifiants uniques, rubriques connues et remplies", () => {
  assert.equal(new Set(HELP_ITEMS.map((x) => x.id)).size, HELP_ITEMS.length);
  assert.equal(new Set(HELP_ITEMS.map((x) => x.q)).size, HELP_ITEMS.length);
  for (const x of HELP_ITEMS) {
    assert.ok(HELP_CATEGORIES.some((c) => c.id === x.category), x.id);
    assert.ok(plain(x.a).length > 60, `réponse trop courte : ${x.id}`);
    assert.equal((x.a.match(/\*\*/g) ?? []).length % 2, 0, `gras mal fermé : ${x.id}`);
    assert.ok(!/undefined|NaN/.test(x.a), x.id);
  }
  for (const c of HELP_CATEGORIES) assert.ok(HELP_ITEMS.filter((x) => x.category === c.id).length >= 3, c.id);
  for (const id of [...POPULAR, ...COMMON_PROBLEMS]) assert.ok(helpItem(id), id);
});

test("aide : chaque lien mène à une page qui existe", () => {
  for (const x of HELP_ITEMS)
    for (const [, href] of x.a.matchAll(/\]\(([^)]+)\)/g)) assert.ok(existsSync(new URL(`../src/app${href}/page.tsx`, import.meta.url)), `${x.id} → ${href}`);
});

test("aide : chaque page du menu a ses questions, et l'aide reste ouverte sans abonnement", () => {
  const fallback = helpForPage("/ailleurs")[0].id;
  for (const t of NAV.flatMap((g) => g.tabs)) if (t.href !== "/app/aide") assert.ok(helpForPage(t.href).length >= 2 && (t.href === "/app/explorer" || helpForPage(t.href)[0].id !== fallback), t.href);
  assert.ok(discoveryOpen("/app/aide"));
});

test("aide : la recherche comprend les phrases, les synonymes et les fautes", () => {
  const cases: [string, string][] = [
    ["j'ai perdu mon mdp", "mot-de-passe-oublie"], ["mot de passe oublié", "mot-de-passe-oublie"], ["je veux me désabonner", "resilier"],
    ["combien ça coûte", "prix"], ["quel est le prix", "prix"], ["mon site est flou", "site-floute"], ["ma photo iphone ne passe pas", "photo-refusee"],
    ["le domaine ne se connecte pas", "domaine-bloque"], ["dns ovh", "connecter-domaine"], ["je ne retrouve plus un prospect", "prospect-introuvable"],
    ["envoyer un devis", "creer-devis"], ["francs suisses", "suisse-chf"], ["inviter un collègue", "creer-equipe"], ["exporter en excel", "exporter-donnees"],
    ["suprimer mon compte", "supprimer-compte"], ["google agenda", "google-agenda"], ["remboursement", "remboursement"], ["page blanche", "page-ne-charge-pas"],
    ["mes modifications ne s'affichent pas", "modifs-invisibles"], ["carte bancaire refusée", "paiement-echoue"], ["je n'ai plus de crédits", "solde-vide"],
    ["différence entre jeton et crédit", "jetons-credits"], ["est-ce que c'est légal de démarcher", "droit-prospection"], ["pas reçu le mail", "email-non-recu"],
    ["ajouter un logo", "ajouter-logo"], ["facture payée erreur", "modifier-document"], ["parrainer un ami", "parrainage-principe"], ["j'ai payé mais rien", "paye-pas-actif"],
  ];
  const missed = cases.filter(([q, id]) => !searchHelp(q).items.slice(0, 4).some((x) => x.id === id)).map(([q, id]) => `${q} → ${id} (trouvé : ${searchHelp(q).items.slice(0, 4).map((x) => x.id)})`);
  assert.deepEqual(missed, []);
  assert.equal(searchHelp("mon domaine marche pas").items[0].id, "domaine-bloque");
  assert.equal(searchHelp("xyzxyzxyz").items.length, 0);
  assert.equal(searchHelp("   ").items.length, 0);
  assert.ok(near("facure", "facture") && near("domiane", "domaine") && !near("prix", "photo"));
});
