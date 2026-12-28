import test from "node:test";
import assert from "node:assert/strict";
import { withEngagement, enterEngagement, engagementHeaders, engagementCourant, MARQUEUR } from "../lib/engagement";

test("engagement : marqueur présent dans le contexte", () => {
  withEngagement("scan-123", () => {
    assert.equal(engagementHeaders()[MARQUEUR], "scan-123");
    assert.equal(engagementCourant(), "scan-123");
  });
});

test("engagement : aucun marqueur hors contexte", () => {
  assert.deepEqual(engagementHeaders(), {});
  assert.equal(engagementCourant(), undefined);
});

test("engagement : enterEngagement génère un identifiant si absent", () => {
  withEngagement("parent", () => {
    const id = enterEngagement();
    assert.ok(id && id.length >= 8, "un identifiant est généré");
    assert.equal(engagementHeaders()[MARQUEUR], id);
  });
});

test("engagement : contextes concurrents isolés", async () => {
  const [a, b] = await Promise.all([
    withEngagement("A", async () => {
      await new Promise((r) => setTimeout(r, 5));
      return engagementCourant();
    }),
    withEngagement("B", async () => engagementCourant()),
  ]);
  assert.equal(a, "A");
  assert.equal(b, "B");
});
