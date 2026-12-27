import { test } from "node:test";
import assert from "node:assert/strict";
import { PORTS, filtrerPorts, enClair } from "../lib/ports";
import { OUTILS, outilsDispo, getOutil } from "../lib/outils";
import { TACTIQUES, compterTechniques, chercherTactiques } from "../lib/attack";
import {
  SCENARIO,
  evaluer,
  compterReussites,
  regleCorrespond,
  type Regle,
} from "../lib/pare-feu";
import { FUITES, TYPES_DONNEES, chercherFuites } from "../lib/fuites";

test("ports : données cohérentes", () => {
  assert.ok(PORTS.length >= 20, "trop peu de ports répertoriés");
  for (const e of PORTS) {
    assert.ok(e.port && e.protocol && e.usage, `entrée incomplète : ${e.protocol}`);
    assert.ok(e.transport.length > 0, `transport manquant : ${e.protocol}`);
    assert.ok(["clair", "securise", "variable"].includes(e.chiffrement), `chiffrement invalide : ${e.protocol}`);
    // Un protocole en clair doit proposer un remplacement.
    if (e.chiffrement === "clair") assert.ok(e.remplacement, `remplacement manquant pour ${e.protocol}`);
  }
});

test("ports : recherche et filtre", () => {
  assert.ok(filtrerPorts(PORTS, "tous", "443").some((e) => e.port === "443" && e.protocol.includes("HTTPS")));
  assert.ok(filtrerPorts(PORTS, "tous", "ssh").some((e) => e.protocol.includes("SSH")));
  assert.ok(filtrerPorts(PORTS, "clair", "").every((e) => e.chiffrement === "clair"));
  assert.ok(filtrerPorts(PORTS, "securise", "").every((e) => e.chiffrement === "securise"));
  assert.equal(filtrerPorts(PORTS, "tous", "zzzzz").length, 0);
  assert.equal(enClair(), PORTS.filter((e) => e.chiffrement === "clair").length);
});

test("outils : catalogue et accès", () => {
  assert.ok(OUTILS.length >= 1);
  assert.ok(outilsDispo().length >= 1, "aucun outil disponible");
  assert.ok(getOutil("ports-et-protocoles")?.dispo, "la référence des ports doit être en ligne");
  for (const o of OUTILS) {
    assert.ok(/^[a-z0-9-]+$/.test(o.slug), `slug invalide : ${o.slug}`);
    assert.ok(o.titre && o.accroche, `outil incomplet : ${o.slug}`);
  }
});

test("ATT&CK : données cohérentes", () => {
  assert.equal(TACTIQUES.length, 14, "il doit y avoir 14 tactiques Enterprise");
  assert.ok(compterTechniques() >= 14, "trop peu de techniques");
  for (const t of TACTIQUES) {
    assert.ok(/^TA\d{4}$/.test(t.id), `id de tactique invalide : ${t.id}`);
    assert.ok(t.nom && t.objectif, `tactique incomplète : ${t.id}`);
    assert.ok(t.techniques.length > 0, `tactique sans technique : ${t.id}`);
    for (const tech of t.techniques) {
      assert.ok(/^T\d{4}$/.test(tech.id), `id de technique invalide : ${tech.id}`);
      assert.ok(tech.nom && tech.description && tech.defense, `technique incomplète : ${tech.id}`);
    }
  }
});

test("ATT&CK : recherche", () => {
  assert.equal(chercherTactiques(TACTIQUES, "").length, 14, "recherche vide = toutes les tactiques");
  const rancon = chercherTactiques(TACTIQUES, "rançon");
  assert.ok(rancon.some((t) => t.id === "TA0040"), "la recherche « rançon » doit atteindre l'impact");
  const parId = chercherTactiques(TACTIQUES, "T1566");
  assert.ok(parId.length === 1 && parId[0].techniques.every((tc) => tc.id === "T1566"));
  assert.equal(chercherTactiques(TACTIQUES, "zzzzz").length, 0);
});

test("pare-feu : première règle gagnante et politique par défaut", () => {
  const paquet = SCENARIO.paquets[0]; // HTTP depuis Internet
  // Sans règle : la politique par défaut (bloquer) s'applique.
  const vide = evaluer([], paquet, "bloquer");
  assert.equal(vide.action, "bloquer");
  assert.equal(vide.regleIndex, null);

  // Deux règles contradictoires : la première l'emporte.
  const regles: Regle[] = [
    { id: "a", action: "autoriser", protocole: "TCP", port: 80, zoneSource: "internet" },
    { id: "b", action: "bloquer", protocole: "TCP", port: 80, zoneSource: "internet" },
  ];
  const v = evaluer(regles, paquet, "bloquer");
  assert.equal(v.action, "autoriser");
  assert.equal(v.regleIndex, 0);
});

test("pare-feu : l'exemple résout le scénario", () => {
  const score = compterReussites(SCENARIO.exempleRegles, SCENARIO.paquets, SCENARIO.politiqueDefaut);
  assert.equal(score, SCENARIO.paquets.length, "les règles d'exemple doivent traiter tous les paquets comme attendu");
});

test("pare-feu : correspondance d'une règle", () => {
  const regle: Regle = { id: "x", action: "autoriser", protocole: "TCP", port: 22, zoneSource: "lan" };
  const ssh = SCENARIO.paquets.find((p) => p.port === 22 && p.zoneSource === "lan")!;
  const sshInternet = SCENARIO.paquets.find((p) => p.port === 22 && p.zoneSource === "internet")!;
  assert.ok(regleCorrespond(regle, ssh), "doit correspondre au SSH du LAN");
  assert.ok(!regleCorrespond(regle, sshInternet), "ne doit pas correspondre au SSH d'Internet");
});

test("fuites : données et recherche", () => {
  assert.ok(FUITES.length >= 5, "trop peu de fuites");
  assert.ok(TYPES_DONNEES.length > 0, "types de données manquants");
  for (const f of FUITES) {
    assert.ok(f.entreprise && f.ampleur && f.description, `fuite incomplète : ${f.entreprise}`);
    assert.ok(f.annee >= 2000 && f.annee <= new Date().getFullYear(), `année invalide : ${f.entreprise}`);
    assert.ok(f.donnees.length > 0, `aucune donnée exposée : ${f.entreprise}`);
  }
  // Tri du plus récent au plus ancien.
  const tri = chercherFuites(FUITES, "", null);
  for (let i = 1; i < tri.length; i++) assert.ok(tri[i - 1].annee >= tri[i].annee, "tri par année décroissante");
  // Filtre par type : toutes les fuites renvoyées exposent bien ce type.
  const avecMdp = chercherFuites(FUITES, "", "Mots de passe");
  assert.ok(avecMdp.length > 0 && avecMdp.every((f) => f.donnees.includes("Mots de passe")));
});
