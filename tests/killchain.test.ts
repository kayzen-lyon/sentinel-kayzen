import { test } from "node:test";
import assert from "node:assert/strict";
import { KILL_CHAIN, AGENTS_SPECIALISTES, phasePourFinding, grouperParPhase } from "../lib/killchain";

const ID_PHASES = new Set(KILL_CHAIN.map((p) => p.id));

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

test("phasePourFinding : OWASP → phase attendue", () => {
  assert.equal(phasePourFinding({ owasp: "A03:2021" }), "exploitation"); // injection
  assert.equal(phasePourFinding({ owasp: "A05:2021" }), "reconnaissance"); // misconfig
  assert.equal(phasePourFinding({ owasp: "A06:2021" }), "recherche-vulnerabilites"); // composants
  assert.equal(phasePourFinding({ owasp: "A01" }), "exploitation"); // code sans année
});

test("phasePourFinding : indices d'intitulé priment, phase de repli", () => {
  assert.equal(
    phasePourFinding({ owasp: "A03:2021", title: "Escalade de privilèges via l'API" }),
    "post-exploitation"
  );
  assert.equal(phasePourFinding({ title: "Pivot vers le réseau interne" }), "mouvement-lateral");
  assert.equal(phasePourFinding({ nature: "configuration" }), "reconnaissance");
  assert.equal(phasePourFinding({}), "recherche-vulnerabilites"); // repli
});

test("phasePourFinding : renvoie toujours un id de phase valide", () => {
  for (const f of [{ owasp: "A99" }, { owasp: null }, { title: "x" }, {}]) {
    assert.ok(ID_PHASES.has(phasePourFinding(f)), `id hors taxonomie : ${JSON.stringify(f)}`);
  }
});

test("grouperParPhase : ordre des phases, phases vides exclues", () => {
  const items = [
    { id: "a", owasp: "A03:2021" }, // exploitation
    { id: "b", owasp: "A05:2021" }, // reconnaissance
    { id: "c", owasp: "A03:2021" }, // exploitation
  ];
  const groupes = grouperParPhase(items, (it) => phasePourFinding(it));
  assert.deepEqual(groupes.map((g) => g.phase.id), ["reconnaissance", "exploitation"]);
  assert.equal(groupes[1].items.length, 2);
});

test("agents spécialistes : identifiants uniques, champs renseignés", () => {
  const ids = AGENTS_SPECIALISTES.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length, "identifiants d'agent en double");
  for (const a of AGENTS_SPECIALISTES) {
    assert.ok(a.nom.length > 0 && a.domaine.length > 0, `agent incomplet : ${a.id}`);
  }
});
