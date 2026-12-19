import { test } from "node:test";
import assert from "node:assert/strict";
import { construireChaine, type ConstatGraphe } from "../lib/attackgraph";

const C = (id: string, owasp: string, severite = "high"): ConstatGraphe => ({
  id,
  titre: `constat ${id}`,
  severite,
  owasp,
});

test("construireChaine : phases non vides dans l'ordre, arêtes consécutives", () => {
  const { noeuds, aretes } = construireChaine([
    C("1", "A03:2021"), // exploitation
    C("2", "A05:2021"), // reconnaissance
    C("3", "A03:2021"), // exploitation
  ]);
  assert.deepEqual(noeuds.map((n) => n.phaseId), ["reconnaissance", "exploitation"]);
  assert.equal(noeuds[1].constats.length, 2);
  assert.deepEqual(aretes, [{ de: "reconnaissance", vers: "exploitation" }]);
});

test("construireChaine : chaîne vide dégrade proprement", () => {
  const vide = construireChaine([]);
  assert.deepEqual(vide.noeuds, []);
  assert.deepEqual(vide.aretes, []);
});

test("construireChaine : sévérité normalisée, repli info", () => {
  const { noeuds } = construireChaine([C("1", "A03:2021", "CRITICAL"), { id: "2", titre: "x", owasp: "A03:2021" }]);
  assert.equal(noeuds[0].constats[0].severite, "critical");
  assert.equal(noeuds[0].constats[1].severite, "info");
});
