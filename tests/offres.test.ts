import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { frequencesDe, OFFRES } from "../lib/offres";
import { auditExemple } from "../lib/exemple";

// Vraie base (Postgres en mémoire) et faux compte KAYZEN derrière la liaison COMPTE.
const PORT = 54377;
process.env.DATABASE_URL = `postgres://postgres@localhost:${PORT}/postgres`;
process.env.PG_POOL_MAX = "1";
let pg: PGlite, serveur: PGLiteSocketServer;
let droits: Record<string, string> = {};
let credits = 0;
let enPanne = false;
const compte = {
  async droit(_c: string, offre: string) {
    if (enPanne) throw new Error("panne");
    return { connu: true, droit: offre in droits, fin: droits[offre] ?? null, par_offre: offre };
  },
  async credits() { return credits; },
  async reserver() { return credits > 0 ? (credits--, 7) : null; },
  async rendre() { credits++; return true; },
};
const dans = (j: number) => new Date(Date.now() + j * 86_400_000).toISOString();
let orgId = "", userId = "";

before(async () => {
  pg = await PGlite.create({ extensions: { pgcrypto } });
  serveur = new PGLiteSocketServer({ db: pg, port: PORT, host: "127.0.0.1" });
  await serveur.start();
  (globalThis as Record<symbol, unknown>)[Symbol.for("__cloudflare-context__")] = { env: { COMPTE: compte } };
  const { createUser } = await import("../lib/users");
  const { ensurePersonalOrg } = await import("../lib/orgs");
  userId = (await createUser("client@exemple.test", "x", null)).id;
  orgId = await ensurePersonalOrg(userId, "client");
});
after(async () => {
  await (await import("../lib/db")).getPool().end();
  await serveur.stop();
  await pg.close();
});

test("gratuit : un scan par mois ; un scan en erreur ou payé à l'unité ne compte pas", async () => {
  const { checkQuota } = await import("../lib/plans");
  const { createScanRecord, failScan } = await import("../lib/scans");
  assert.equal(await checkQuota(orgId, "passiveScans"), null);
  await failScan(await createScanRecord(userId, "https://a.test/", false, orgId), "panne");
  await createScanRecord(userId, "https://a.test/", false, orgId, true);
  assert.equal(await checkQuota(orgId, "passiveScans"), null);
  await createScanRecord(userId, "https://a.test/", false, orgId);
  assert.match((await checkQuota(orgId, "passiveScans")) ?? "", /9,90 €/);
  assert.match((await checkQuota(orgId, "schedules")) ?? "", /Pro/);
});

test("scan à l'unité : réservé une fois, rendu en cas d'échec, impossible sans compte relié", async () => {
  const { relier, reserverScan, scansPayes } = await import("../lib/kayzen");
  credits = 1;
  assert.equal(await reserverScan(orgId), null);
  await relier(orgId, "compte_1");
  assert.equal(await scansPayes(orgId), 1);
  const r = await reserverScan(orgId);
  assert.ok(r);
  assert.equal(await reserverScan(orgId), null);
  await r.rendre();
  assert.equal(credits, 1);
});

test("Pro puis Premium ouvrent leurs quotas ; panne tolérée ; résiliation appliquée", async () => {
  const { getOrgPlan, checkQuota } = await import("../lib/plans");
  droits = { sentinel_pro: dans(20) };
  assert.equal((await getOrgPlan(orgId, true)).plan, "pro");
  assert.equal(await checkQuota(orgId, "passiveScans"), null);
  droits = { sentinel_pro: dans(20), sentinel_premium: dans(25) };
  assert.equal((await getOrgPlan(orgId, true)).plan, "premium");
  enPanne = true;
  assert.equal((await getOrgPlan(orgId, true)).plan, "premium");
  enPanne = false;
  droits = {};
  assert.equal((await getOrgPlan(orgId, true)).plan, "free");
});

test("surveillance : mise en pause sans offre, rythme ramené à celui de l'offre", async () => {
  const { createSchedule, listSchedules, runDueScheduledScans } = await import("../lib/scheduled");
  const { getOrgPlan } = await import("../lib/plans");
  droits = { sentinel_pro: dans(20) };
  await getOrgPlan(orgId, true);
  await createSchedule(userId, orgId, "https://127.0.0.1/", "daily");
  await runDueScheduledScans();
  let [s] = await listSchedules(userId);
  assert.equal(s.frequency, "monthly");
  assert.ok(s.last_run_at && s.enabled);
  droits = {};
  await getOrgPlan(orgId, true);
  const { query } = await import("../lib/db");
  await query(`UPDATE scheduled_scans SET last_run_at = NULL`);
  await runDueScheduledScans();
  [s] = await listSchedules(userId);
  assert.equal(s.enabled, false);
});

test("un compte KAYZEN ne sert qu'une organisation", async () => {
  const { abonnement, relier } = await import("../lib/kayzen");
  const { createUser } = await import("../lib/users");
  const { ensurePersonalOrg } = await import("../lib/orgs");
  const autre = await ensurePersonalOrg((await createUser("autre@exemple.test", "x", null)).id, "autre");
  await relier(autre, "compte_1");
  assert.equal((await abonnement(orgId)).relie, false);
  assert.equal((await abonnement(autre)).relie, true);
});

test("prix affichés, rythmes et exemple d'audit cohérents", () => {
  assert.deepEqual([OFFRES.scan.prix, OFFRES.pro.prix, OFFRES.premium.prix], ["9,90 €", "49 €", "99 €"]);
  assert.deepEqual(frequencesDe("free"), []);
  const a = auditExemple();
  assert.ok(a.findings.every((f) => f.state === "pass" || f.recommendation));
  assert.ok(a.summary.counts.critical === 1 && a.score < 60);
  assert.ok(new URL(a.targetUrl).hostname.endsWith(".example"));
  const w = readFileSync("wrangler.jsonc", "utf8");
  for (const x of ['"COMPTE"', '"EMAIL"', '"37 * * * *"', "cloudflare/worker.ts"]) assert.ok(w.includes(x), x);
});
