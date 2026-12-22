import net from "node:net";
import { randomBytes } from "node:crypto";
import type { TlsVersion } from "./types";

/**
 * Poignée de main TLS lue octet par octet, sur une simple connexion TCP.
 *
 * `tls.connect` du moteur Cloudflare Workers refuse les options nécessaires à un audit (version
 * imposée, ALPN, certificat non vérifié : ERR_OPTION_NOT_IMPLEMENTED) et ne rend pas le certificat.
 * On envoie donc le premier message d'un navigateur (ClientHello) et on lit la réponse, transmise en
 * clair : version et suite choisies et, jusqu'à TLS 1.2, les certificats. Rien d'autre n'est envoyé.
 */

const CODES: Record<TlsVersion, number> = { TLSv1: 0x0301, "TLSv1.1": 0x0302, "TLSv1.2": 0x0303, "TLSv1.3": 0x0304 };
const NOMS = Object.fromEntries(Object.entries(CODES).map(([n, c]) => [c, n])) as Record<number, TlsVersion>;

const SUITES: Record<number, string> = {
  0x1301: "TLS_AES_128_GCM_SHA256",
  0x1302: "TLS_AES_256_GCM_SHA384",
  0x1303: "TLS_CHACHA20_POLY1305_SHA256",
  0xc02b: "TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256",
  0xc02f: "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256",
  0xc02c: "TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384",
  0xc030: "TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384",
  0xcca9: "TLS_ECDHE_ECDSA_WITH_CHACHA20_POLY1305_SHA256",
  0xcca8: "TLS_ECDHE_RSA_WITH_CHACHA20_POLY1305_SHA256",
  0xc023: "TLS_ECDHE_ECDSA_WITH_AES_128_CBC_SHA256",
  0xc027: "TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA256",
  0xc009: "TLS_ECDHE_ECDSA_WITH_AES_128_CBC_SHA",
  0xc013: "TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA",
  0xc00a: "TLS_ECDHE_ECDSA_WITH_AES_256_CBC_SHA",
  0xc014: "TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA",
  0x009c: "TLS_RSA_WITH_AES_128_GCM_SHA256",
  0x009d: "TLS_RSA_WITH_AES_256_GCM_SHA384",
  0x002f: "TLS_RSA_WITH_AES_128_CBC_SHA",
  0x0035: "TLS_RSA_WITH_AES_256_CBC_SHA",
  0x000a: "TLS_RSA_WITH_3DES_EDE_CBC_SHA",
};

const u16 = (n: number) => Buffer.from([n >> 8, n & 255]);
const avec16 = (b: Buffer) => Buffer.concat([u16(b.length), b]);
const ext = (type: number, corps: Buffer) => Buffer.concat([u16(type), avec16(corps)]);
const liste16 = (codes: number[]) => avec16(Buffer.concat(codes.map(u16)));

export function clientHello(host: string, version: TlsVersion): Buffer {
  const t13 = version === "TLSv1.3";
  const suites = Object.keys(SUITES).map(Number).filter((c) => (c >> 8 === 0x13) === t13);
  const nom = Buffer.from(host, "ascii");
  const extensions = [
    ext(0, avec16(Buffer.concat([Buffer.from([0]), avec16(nom)]))), // nom du serveur (SNI)
    ext(10, liste16([0x001d, 0x0017, 0x0018])), // courbes
    ext(11, Buffer.from([1, 0])),
    // ECDSA, RSA-PSS et RSA, puis SHA-1 en dernier pour les serveurs anciens
    ext(13, liste16([0x0403, 0x0503, 0x0603, 0x0804, 0x0805, 0x0806, 0x0401, 0x0501, 0x0601, 0x0203, 0x0201])),
  ];
  if (version === "TLSv1.2" || t13) {
    const protos = Buffer.concat(["h2", "http/1.1"].map((p) => Buffer.concat([Buffer.from([p.length]), Buffer.from(p)])));
    extensions.push(ext(16, avec16(protos)));
  }
  if (t13) {
    extensions.push(ext(43, Buffer.from([2, 3, 4])));
    extensions.push(ext(51, avec16(Buffer.concat([u16(0x001d), avec16(randomBytes(32))]))));
  }
  const corps = Buffer.concat([
    u16(Math.min(CODES[version], 0x0303)),
    randomBytes(32),
    t13 ? Buffer.concat([Buffer.from([32]), randomBytes(32)]) : Buffer.from([0]),
    liste16(suites),
    Buffer.from([1, 0]),
    avec16(Buffer.concat(extensions)),
  ]);
  const message = Buffer.concat([Buffer.from([1, corps.length >> 16, (corps.length >> 8) & 255, corps.length & 255]), corps]);
  return Buffer.concat([Buffer.from([0x16, 3, 1]), avec16(message)]);
}

export type ReponseTls = {
  /** Version choisie par le serveur ; absente s'il a refusé ou n'a pas répondu en TLS. */
  version?: TlsVersion;
  suite?: string;
  alpn?: string;
  /** Certificats DER, du site vers l'autorité (TLS 1.2 et moins). */
  certificats: Buffer[];
  /** Refus explicite du serveur (alerte TLS). */
  alerte: boolean;
  complet: boolean;
};

/** Lit ce que le serveur a envoyé jusqu'ici. Tolère un flux incomplet : `complet` reste alors faux. */
export function lireReponse(flux: Buffer, attendreCertificat: boolean): ReponseTls {
  const r: ReponseTls = { certificats: [], alerte: false, complet: false };
  const morceaux: Buffer[] = [];
  for (let i = 0; i + 5 <= flux.length; ) {
    const type = flux[i];
    const n = flux.readUInt16BE(i + 3);
    if (type < 20 || type > 23 || n > 16640) return { ...r, complet: true }; // pas du TLS
    if (i + 5 + n > flux.length) break;
    if (type === 21) {
      // Alerte fatale (2) : refus ; un simple avertissement (1) n'interrompt pas l'échange.
      if (flux[i + 5] === 2) return { ...r, alerte: true, complet: true };
    } else if (type === 22) morceaux.push(flux.subarray(i + 5, i + 5 + n));
    else break; // la suite est chiffrée
    i += 5 + n;
  }
  const h = Buffer.concat(morceaux);
  try {
    for (let i = 0; i + 4 <= h.length; ) {
      const type = h[i];
      const n = h.readUIntBE(i + 1, 3);
      if (i + 4 + n > h.length) break;
      const m = h.subarray(i + 4, i + 4 + n);
      if (type === 2) lireServerHello(m, r);
      else if (type === 11) {
        for (let j = 3; j + 3 <= m.length; ) {
          const l = m.readUIntBE(j, 3);
          if (l === 0 || j + 3 + l > m.length) break;
          r.certificats.push(Buffer.from(m.subarray(j + 3, j + 3 + l)));
          j += 3 + l;
        }
        r.complet = true;
      }
      i += 4 + n;
    }
  } catch {
    return { certificats: [], alerte: false, complet: true }; // réponse mal formée : aucune conclusion
  }
  if (r.version && (!attendreCertificat || r.version === "TLSv1.3")) r.complet = true;
  return r;
}

function lireServerHello(m: Buffer, r: ReponseTls) {
  let code = m.readUInt16BE(0);
  let i = 34;
  i += 1 + m[i];
  const suite = m.readUInt16BE(i);
  r.suite = SUITES[suite] ?? `0x${suite.toString(16).padStart(4, "0")}`;
  i += 3;
  if (i + 2 <= m.length) {
    const fin = i + 2 + m.readUInt16BE(i);
    i += 2;
    while (i + 4 <= fin) {
      const type = m.readUInt16BE(i);
      const l = m.readUInt16BE(i + 2);
      const c = m.subarray(i + 4, i + 4 + l);
      if (type === 43 && l >= 2) code = c.readUInt16BE(0);
      else if (type === 16 && l > 3) r.alpn = c.subarray(3, 3 + c[2]).toString("ascii");
      i += 4 + l;
    }
  }
  r.version = NOMS[code];
}

const VIDE: ReponseTls = { certificats: [], alerte: false, complet: false };

/** Une poignée de main, dans la version demandée. Ne lève jamais. */
export function sonder(host: string, version: TlsVersion, adresse: string, attendreCertificat = false, delai = 6000, port = 443): Promise<ReponseTls> {
  return new Promise((resolve) => {
    let flux: Buffer = Buffer.alloc(0);
    let fini = false;
    let socket: net.Socket | undefined;
    const fin = () => {
      if (fini) return;
      fini = true;
      clearTimeout(minuterie);
      try {
        socket?.destroy();
      } catch {
        /* déjà fermée */
      }
      resolve(flux.length ? lireReponse(flux, attendreCertificat) : VIDE);
    };
    const minuterie = setTimeout(fin, delai);
    try {
      socket = net.connect({ host: adresse, port }, () => socket?.write(clientHello(host, version)));
      socket.on("data", (d: Buffer) => {
        flux = Buffer.concat([flux, d]);
        if (flux.length > 131072 || lireReponse(flux, attendreCertificat).complet) fin();
      });
      socket.on("error", fin);
      socket.on("end", fin);
      socket.on("close", fin);
    } catch {
      fin();
    }
  });
}
