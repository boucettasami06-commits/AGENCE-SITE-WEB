import assert from "node:assert/strict";
import { test } from "node:test";
import { rankSuggestions, suggestPatterns, suggestQuery } from "../src/lib/suggest";

const rows = [
  { id: "1", name: "Le Barresto" },
  { id: "2", name: "Barbier du Centre" },
  { id: "3", name: "Bar des Sports" },
  { id: "4", name: "Épicerie Fine" },
  { id: "5", name: "L'Embarcadère" },
  { id: "6", name: "Boulangerie Martin" },
  { id: "7", name: "Atelier Garance" },
  { id: "8", name: "bar à vins" },
];
const names = (q: string, limit = 10) => rankSuggestions(rows, q, limit).map((r) => r.name);

test("suggestions : dès la première lettre, les noms qui commencent par elle d'abord, puis les mots qui commencent par elle", () => {
  assert.deepEqual(names("b"), ["bar à vins", "Bar des Sports", "Barbier du Centre", "Boulangerie Martin", "Le Barresto"]);
});

test("suggestions : chaque lettre de plus resserre la liste", () => {
  assert.deepEqual(names("ba"), ["bar à vins", "Bar des Sports", "Barbier du Centre", "Le Barresto", "L'Embarcadère"]);
  assert.deepEqual(names("barb"), ["Barbier du Centre"]);
  assert.deepEqual(names("barr"), ["Le Barresto"]);
  assert.deepEqual(names("zz"), []);
});

test("suggestions : accents et majuscules ignorés, dans la saisie comme dans le nom", () => {
  assert.deepEqual(names("e"), ["Épicerie Fine", "L'Embarcadère"]);
  assert.deepEqual(names("ÉPI"), ["Épicerie Fine"]);
  assert.deepEqual(names("embarcadere"), ["L'Embarcadère"]);
});

test("suggestions : nombre limité, sans doublon, rien pour une saisie vide", () => {
  assert.equal(names("b", 2).length, 2);
  assert.deepEqual(rankSuggestions([...rows, ...rows], "barr").map((r) => r.id), ["1"]);
  assert.deepEqual(names("   "), []);
});

test("suggestions : motifs de recherche envoyés à la base", () => {
  assert.deepEqual(suggestPatterns("b").starts, ["b%"]);
  assert.deepEqual(suggestPatterns("e").starts, ["e%", "é%", "è%", "ê%", "ë%"]);
  assert.ok(suggestPatterns("b").inside.includes("% b%") && suggestPatterns("b").inside.includes("%'b%"));
  // Les lettres qui peuvent porter un accent deviennent « un caractère quelconque » ; le classement final tranche.
  assert.deepEqual(suggestPatterns("bar"), { starts: ["b_r%"], inside: ["%b_r%"] });
  assert.deepEqual(suggestPatterns("Épi"), { starts: ["ep_%", "ép_%", "èp_%", "êp_%", "ëp_%"], inside: ["%_p_%"] });
  assert.deepEqual(suggestPatterns(""), { starts: [], inside: [] });
});

test("suggestions : les caractères spéciaux de la saisie ne cassent ni n'élargissent la recherche", () => {
  const p = suggestPatterns('50%_"x');
  assert.ok(p.starts.every((s) => !s.includes('"') && s.endsWith("%")), p.starts.join(" | "));
  assert.equal(p.starts[0], "50___x%");
  assert.equal(suggestQuery("  Le   Bar  "), "le bar ");
  assert.deepEqual(rankSuggestions([{ id: "a", name: "A (B) C+" }], "(b").map((r) => r.id), ["a"]);
});
