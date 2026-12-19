import { test } from "node:test";
import assert from "node:assert/strict";
import { KILL_CHAIN, AGENTS_SPECIALISTES } from "../lib/killchain";

test("kill-chain : 7 phases ordonnées 01 → 07", () => {
  assert.equal(KILL_CHAIN.length, 7);
  KILL_CHAIN.forEach((phase, i) => {
    assert.equal(phase.numero, String(i + 1).padStart(2, "0"), `phase ${i} mal numérotée`);
  });
});

test("kill-chain : identifiants uniques et non vides", () => {
  const ids = KILL_CHAIN.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, "identifiants de phase en double");
  for (const p of KILL_CHAIN) {
    assert.ok(p.id.length > 0 && p.nom.length > 0, "phase incomplète");
    assert.ok(p.objectif.length > 0, `objectif manquant : ${p.id}`);
    assert.ok(p.agents.length > 0, `aucun agent pour la phase ${p.id}`);
  }
});

test("kill-chain : commence par la reconnaissance, finit par l'analyse", () => {
  assert.equal(KILL_CHAIN[0].id, "reconnaissance");
  assert.equal(KILL_CHAIN[KILL_CHAIN.length - 1].id, "analyse-rapport");
});

test("agents spécialistes : identifiants uniques, champs renseignés", () => {
  const ids = AGENTS_SPECIALISTES.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length, "identifiants d'agent en double");
  for (const a of AGENTS_SPECIALISTES) {
    assert.ok(a.nom.length > 0 && a.domaine.length > 0, `agent incomplet : ${a.id}`);
  }
});
