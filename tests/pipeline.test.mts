import assert from "node:assert/strict";
import { test } from "node:test";
import { columnQuery, mergeColumns, moveCard, PIPELINE_STEP, type PipelineCard, type PipelineColumn } from "../src/lib/pipeline";

const card = (id: string, status: PipelineCard["status"]): PipelineCard => ({ id, name: id, activity: "Autre", city: "", phone: null, status, priority: "moyenne" as PipelineCard["priority"], followUpDate: null, demo: false, fictitious: true, assignedTo: null });
const cols = (): PipelineColumn[] => [
  { id: "nouveau", total: 20, cards: [card("a", "nouveau"), card("b", "nouveau")] },
  { id: "r1", total: 1, cards: [card("c", "r1")] },
  { id: "client", total: 0, cards: [] },
];

test("pipeline : déplacer une carte ajuste les deux compteurs et la place en tête de l'étape d'arrivée", () => {
  const out = moveCard(cols(), "b", "r1");
  assert.deepEqual(out.map((c) => [c.id, c.total, c.cards.map((k) => k.id)]), [["nouveau", 19, ["a"]], ["r1", 2, ["b", "c"]], ["client", 0, []]]);
  assert.equal(out[1].cards[0].status, "r1");
});

test("pipeline : même étape, carte inconnue ou étape inconnue : rien ne change", () => {
  const start = cols();
  assert.equal(moveCard(start, "a", "nouveau"), start);
  assert.equal(moveCard(start, "zzz", "r1"), start);
  assert.equal(moveCard(start, "a", "rdv"), start);
});

test("pipeline : le déplacement ne modifie pas les colonnes d'origine (retour arrière possible en cas d'échec)", () => {
  const start = cols();
  moveCard(start, "a", "client");
  assert.deepEqual(start.map((c) => c.cards.length), [2, 1, 0]);
});

test("pipeline : après une mise à jour du serveur, ses compteurs font foi et les tranches déjà chargées restent affichées", () => {
  const shown: PipelineColumn[] = [{ id: "nouveau", total: 20, cards: ["a", "b", "x", "y"].map((i) => card(i, "nouveau")) }, { id: "r1", total: 1, cards: [card("c", "r1")] }];
  const server: PipelineColumn[] = [{ id: "nouveau", total: 19, cards: [card("a", "nouveau"), card("b", "nouveau")] }, { id: "r1", total: 2, cards: [card("y", "r1"), card("c", "r1")] }];
  const out = mergeColumns(server, shown);
  assert.deepEqual(out[0].cards.map((k) => k.id), ["a", "b", "x"], "« y » a changé d'étape : elle ne reste pas dans l'ancienne colonne");
  assert.deepEqual(out[1].cards.map((k) => k.id), ["y", "c"]);
  assert.deepEqual(out.map((c) => c.total), [19, 2]);
});

test("pipeline : jamais plus de cartes affichées que le total de la colonne", () => {
  const shown: PipelineColumn[] = [{ id: "nouveau", total: 3, cards: ["a", "b", "c"].map((i) => card(i, "nouveau")) }];
  const out = mergeColumns([{ id: "nouveau", total: 1, cards: [card("a", "nouveau")] }], shown);
  assert.deepEqual(out[0].cards.map((k) => k.id), ["a"]);
});

test("pipeline : la requête d'une colonne ne demande qu'une tranche d'une seule étape", () => {
  const q = columnQuery("rdv", { q: "  boulang  ", member: null, page: 0 });
  assert.equal(q.status, "rdv");
  assert.equal(q.q, "boulang");
  assert.equal(q.page, 1);
  assert.equal(q.size, PIPELINE_STEP);
  assert.equal(q.ids, null);
});
