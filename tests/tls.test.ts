import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import tls from "node:tls";
import net from "node:net";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { analyzeTls } from "../lib/insights/tls";
import { lireReponse } from "../lib/insights/tlsbrut";

const d = mkdtempSync(join(tmpdir(), "tls-"));
const serveurs: net.Server[] = [];
let key: Buffer, cert: Buffer;

before(() => {
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", join(d, "k"), "-out", join(d, "c"), "-days", "10", "-subj", "/CN=site.test", "-addext", "subjectAltName=DNS:site.test"], { stdio: "ignore" });
  key = readFileSync(join(d, "k"));
  cert = readFileSync(join(d, "c"));
});
after(() => serveurs.forEach((s) => s.close()));

async function serveur(o: tls.TlsOptions): Promise<number> {
  const s = tls.createServer({ key, cert, ...o }, (c) => c.on("error", () => {}));
  s.on("tlsClientError", () => {});
  serveurs.push(s);
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  return (s.address() as net.AddressInfo).port;
}
const ids = (f: { id: string }[]) => f.map((x) => x.id);

test("TLS : serveur moderne, certificat lu, versions anciennes refusées", async () => {
  const port = await serveur({ minVersion: "TLSv1.2", maxVersion: "TLSv1.3", ALPNProtocols: ["h2"] });
  const { insights: i, findings: f } = await analyzeTls("site.test", "", "127.0.0.1", port);
  assert.deepEqual(i.protocols, { TLSv1: false, "TLSv1.1": false, "TLSv1.2": true, "TLSv1.3": true });
  assert.equal(i.negotiated, "TLSv1.3");
  assert.equal(i.cert?.subject, "site.test");
  assert.equal(i.cert?.hostnameCovered, true);
  assert.equal(i.cert?.keyBits, 2048);
  assert.ok(i.cert!.daysRemaining! >= 9 && i.cert!.daysRemaining! <= 10);
  assert.ok(ids(f).includes("tls-selfsigned"));
  assert.ok(ids(f).includes("tls-expiry"));
  assert.equal(f.find((x) => x.id === "tls-legacy")?.state, "pass");
});

test("TLS : versions obsolètes acceptées signalées, TLS 1.3 absent, nom non couvert", async () => {
  const port = await serveur({ minVersion: "TLSv1", maxVersion: "TLSv1.2", ciphers: "DEFAULT@SECLEVEL=0" });
  const { insights: i, findings: f } = await analyzeTls("autre.test", "", "127.0.0.1", port);
  assert.equal(i.protocols.TLSv1, true);
  assert.equal(i.protocols["TLSv1.3"], false);
  assert.equal(f.find((x) => x.id === "tls-legacy")?.state, "fail");
  assert.ok(ids(f).includes("tls13"));
  assert.ok(ids(f).includes("tls-hostname"));
});

test("TLS : aucune conclusion quand rien n'est mesurable", async () => {
  const s = net.createServer((c) => c.end("HTTP/1.1 400 Bad Request\r\n\r\n"));
  serveurs.push(s);
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  for (const port of [(s.address() as net.AddressInfo).port, 1]) {
    const { insights: i, findings: f } = await analyzeTls("site.test", "", "127.0.0.1", port);
    assert.deepEqual(i.protocols, {});
    assert.deepEqual(ids(f), ["tls-nonmesure"]);
    assert.equal(f[0].state, "info");
  }
});

test("TLS : réponse tronquée ou malveillante sans exception", () => {
  assert.equal(lireReponse(Buffer.from([0x16, 3, 3]), true).complet, false);
  assert.equal(lireReponse(Buffer.from([0x16, 3, 3, 0, 5, 2, 0, 0, 1, 3]), true).version, undefined);
  assert.equal(lireReponse(Buffer.from([0x15, 3, 3, 0, 2, 2, 40]), true).alerte, true);
});
