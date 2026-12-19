import { test } from "node:test";
import assert from "node:assert/strict";
import { construireOpplan } from "../lib/opplan";
import { KILL_CHAIN } from "../lib/killchain";

test("construireOpplan : périmètre, phases de la kill-chain, critères", () => {
  const o = construireOpplan({ hote: "app.exemple.fr", mode: "standard" });
  assert.deepEqual(o.perimetre, ["app.exemple.fr"]);
  assert.equal(o.phases.length, KILL_CHAIN.length);
  assert.deepEqual(o.phases.map((p) => p.id), KILL_CHAIN.map((p) => p.id));
  assert.ok(o.criteresSucces.length >= 3);
});

test("construireOpplan : objectif du playbook prioritaire, repli sur le mode", () => {
  const avec = construireOpplan({ hote: "x.fr", mode: "deep", objectifPlaybook: "Cibler GraphQL." });
  assert.match(avec.objectif, /GraphQL/);
  const deep = construireOpplan({ hote: "x.fr", mode: "deep" });
  assert.match(deep.objectif, /approfondi/i);
  const inconnu = construireOpplan({ hote: "x.fr", mode: "zzz" });
  assert.equal(inconnu.objectif, construireOpplan({ hote: "x.fr", mode: "standard" }).objectif);
});

test("construireOpplan : exclusions reportées dans hors-périmètre", () => {
  const o = construireOpplan({ hote: "x.fr", mode: "standard", horsPerimetre: ["prod.x.fr"] });
  assert.deepEqual(o.horsPerimetre, ["prod.x.fr"]);
});
