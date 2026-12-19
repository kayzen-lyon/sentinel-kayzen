import { test } from "node:test";
import assert from "node:assert/strict";
import { estVaccinable, vaccinPourConstat, vaccins } from "../lib/vaccine";

test("estVaccinable : seuls les constats corrigés", () => {
  assert.ok(estVaccinable({ status: "fixed" }));
  for (const status of ["open", "accepted", "false_positive"]) {
    assert.ok(!estVaccinable({ status }), status);
  }
});

test("vaccinPourConstat : rejeu + critères pour un corrigé, null sinon", () => {
  const v = vaccinPourConstat({ native_id: "f1", title: "IDOR sur /facture", status: "fixed" });
  assert.ok(v);
  assert.match(v!.rejeu, /IDOR sur \/facture/);
  assert.ok(v!.criteres.length >= 2);
  assert.equal(vaccinPourConstat({ native_id: "f2", title: "XSS", status: "open" }), null);
});

test("vaccinPourConstat : repli sur native_id sans titre", () => {
  const v = vaccinPourConstat({ native_id: "f3", title: null, status: "fixed" });
  assert.match(v!.titre, /f3/);
});

test("vaccins : ne garde que les corrigés", () => {
  const liste = [
    { native_id: "a", title: "A", status: "fixed" },
    { native_id: "b", title: "B", status: "open" },
    { native_id: "c", title: "C", status: "fixed" },
  ];
  assert.deepEqual(vaccins(liste).map((v) => v.nativeId), ["a", "c"]);
});
