import { X509Certificate } from "node:crypto";
import type { Finding } from "../scanner";
import type { TlsInsights, TlsVersion } from "./types";
import { sonder } from "./tlsbrut";
import { adressesPubliques } from "../ssrf";

/**
 * Analyse TLS passive : quelques poignées de main, comme un navigateur ancien ou récent.
 * Aucune donnée applicative n'est envoyée. Items 1 à 10 de docs/AMELIORATIONS-SCAN-DASHBOARD.md.
 */

const VERSIONS: TlsVersion[] = ["TLSv1", "TLSv1.1", "TLSv1.2", "TLSv1.3"];

/** OID d'algorithmes de signature, encodés DER (recherchés dans le certificat brut). */
const SIG_OIDS: [string, string, boolean][] = [
  ["2a864886f70d010105", "SHA-1 avec RSA", true],
  ["2a8648ce3d0401", "ECDSA avec SHA-1", true],
  ["2a864886f70d010104", "MD5 avec RSA", true],
  ["2a864886f70d01010b", "SHA-256 avec RSA", false],
  ["2a864886f70d01010c", "SHA-384 avec RSA", false],
  ["2a864886f70d01010d", "SHA-512 avec RSA", false],
  ["2a864886f70d01010a", "RSA-PSS", false],
  ["2a8648ce3d040302", "ECDSA avec SHA-256", false],
  ["2a8648ce3d040303", "ECDSA avec SHA-384", false],
  ["2b6570", "Ed25519", false],
];

/** Suites de chiffrement faibles ou obsolètes. */
export function isWeakCipher(name: string): boolean {
  return /RC4|DES|NULL|EXPORT|MD5|anon/i.test(name);
}

/** Algorithme de signature déduit du certificat DER (premier OID connu rencontré). */
export function signatureAlgorithm(raw: Buffer): { name: string; weak: boolean } | null {
  const hex = raw.toString("hex");
  let best: { idx: number; name: string; weak: boolean } | null = null;
  for (const [oid, name, weak] of SIG_OIDS) {
    const idx = hex.indexOf(`06${(oid.length / 2).toString(16).padStart(2, "0")}${oid}`);
    if (idx >= 0 && (!best || idx < best.idx)) best = { idx, name, weak };
  }
  return best ? { name: best.name, weak: best.weak } : null;
}

/** Champ d'un nom X.509 (« CN=…\nO=… »). */
const champ = (nom: string, cle: string) => new RegExp(`^${cle}=(.*)$`, "m").exec(nom || "")?.[1]?.trim();

/** Analyse TLS complète d'un hôte (HTTPS uniquement). `port` ne sert qu'aux tests. */
export async function analyzeTls(
  host: string,
  hstsHeader: string,
  connectIp?: string,
  port = 443
): Promise<{ insights: TlsInsights; findings: Finding[] }> {
  // Connexion à une adresse déjà validée (anti-rebinding, CWE-918) ; IPv4 d'abord, plus souvent joignable.
  const ips = connectIp ? [connectIp] : ((await adressesPubliques(host).catch(() => null)) ?? []);
  const ip = ips.find((a) => !a.includes(":")) ?? ips[0];
  const reponses = ip
    ? await Promise.all(VERSIONS.map((v) => sonder(host, v, ip, v === "TLSv1.2", 6000, port)))
    : [];
  const protocols: Partial<Record<TlsVersion, boolean>> = {};
  // Rien n'est conclu si AUCUNE version n'a abouti : la connexion directe est alors impossible
  // (cas des sites placés derrière Cloudflare), pas « refusée ».
  const mesure = reponses.some((r, i) => r.version === VERSIONS[i]);
  if (mesure) VERSIONS.forEach((v, i) => (protocols[v] = reponses[i].version === v));
  const main = protocols["TLSv1.3"] ? reponses[3] : reponses.find((r, i) => r.version === VERSIONS[i] && i === 2) ?? reponses.find((r) => r.version);
  const chaine = reponses.find((r) => r.certificats.length)?.certificats ?? [];

  const insights: TlsInsights = {
    protocols,
    cipher: main?.suite,
    cipherWeak: main?.suite ? isWeakCipher(main.suite) : undefined,
    negotiated: main?.version,
    alpn: main?.alpn ?? reponses.find((r) => r.alpn)?.alpn,
  };
  const findings: Finding[] = [];

  // HSTS : éligibilité à la liste de préchargement des navigateurs
  const maxAge = Number(/max-age=(\d+)/i.exec(hstsHeader)?.[1] || 0);
  insights.hstsPreloadReady =
    maxAge >= 31536000 && /includesubdomains/i.test(hstsHeader) && /preload/i.test(hstsHeader);

  if (!mesure)
    findings.push({
      id: "tls-nonmesure",
      category: "TLS",
      title: "Certificat et versions TLS non mesurés",
      severity: "info",
      state: "info",
      detail:
        "Le serveur n'a pas accepté notre connexion directe, ce qui est courant pour un site placé derrière Cloudflare. Aucune conclusion n'est tirée sur son certificat ni sur ses versions TLS.",
    });

  let x: X509Certificate | null = null;
  try {
    if (chaine.length) x = new X509Certificate(chaine[0]);
  } catch {
    /* certificat illisible */
  }
  if (x) {
    let keyType: string | undefined;
    let keyBits: number | undefined;
    try {
      keyType = x.publicKey.asymmetricKeyType;
      const det = x.publicKey.asymmetricKeyDetails;
      keyBits = det?.modulusLength ?? (det?.namedCurve ? Number(/\d+/.exec(det.namedCurve)?.[0]) || undefined : undefined);
    } catch {
      /* clé d'un type non pris en charge */
    }
    const san = (x.subjectAltName || "")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.startsWith("DNS:"))
      .map((s) => s.slice(4));
    const covered = x.checkHost(host) !== undefined;
    const sig = signatureAlgorithm(chaine[0]);
    const days = Math.floor((new Date(x.validTo).getTime() - Date.now()) / 86400000);
    const selfSigned = x.issuer === x.subject;
    const jour = new Date(x.validTo).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" });
    insights.cert = {
      subject: champ(x.subject, "CN"),
      issuer: champ(x.issuer, "O") || champ(x.issuer, "CN"),
      validFrom: x.validFrom,
      validTo: x.validTo,
      daysRemaining: days,
      san: san.slice(0, 50),
      hostnameCovered: covered,
      keyType,
      keyBits,
      signatureAlgorithm: sig?.name,
      serialNumber: x.serialNumber,
      fingerprint256: x.fingerprint256,
      selfSigned,
    };

    if (covered && !selfSigned && days >= 30)
      findings.push({
        id: "tls-cert",
        category: "TLS",
        title: "Certificat TLS à jour",
        severity: "info",
        state: "pass",
        detail: `Émis par ${insights.cert.issuer ?? "?"}, il couvre ce nom de domaine et expire le ${jour} (${days} jours restants).`,
      });
    if (!selfSigned && chaine.length === 1)
      findings.push({
        id: "tls-chain",
        category: "TLS",
        title: "Certificat intermédiaire non fourni",
        severity: "medium",
        state: "warn",
        detail: "Le serveur n'envoie que son propre certificat. Certains appareils et programmes ne peuvent alors pas le vérifier.",
        recommendation: "Servez la chaîne complète (certificat du site puis intermédiaires, par exemple fullchain.pem avec Let's Encrypt).",
      });
    if (days < 0)
      findings.push({
        id: "tls-expired",
        category: "TLS",
        title: "Certificat expiré",
        severity: "critical",
        state: "fail",
        detail: `Le certificat a expiré le ${jour} : les navigateurs bloquent l'accès au site.`,
        recommendation: "Renouvelez le certificat sans attendre et automatisez le renouvellement (ACME).",
      });
    if (!covered)
      findings.push({
        id: "tls-hostname",
        category: "TLS",
        title: "Le certificat ne couvre pas ce nom d'hôte",
        severity: "high",
        state: "fail",
        detail: `${host} n'apparaît pas dans les noms du certificat (${san.slice(0, 6).join(", ") || "aucun SAN"}).`,
        recommendation: "Émettez un certificat dont les SAN incluent ce nom d'hôte (ou un joker adapté).",
      });
    if (selfSigned)
      findings.push({
        id: "tls-selfsigned",
        category: "TLS",
        title: "Certificat auto-signé",
        severity: "high",
        state: "fail",
        detail: "Le certificat est signé par lui-même : les navigateurs affichent une alerte de sécurité.",
        recommendation: "Utilisez un certificat délivré par une autorité reconnue (Let's Encrypt est gratuit).",
      });
    if (keyType === "rsa" && keyBits && keyBits < 2048)
      findings.push({
        id: "tls-weak-key",
        category: "TLS",
        title: `Clé RSA trop courte (${keyBits} bits)`,
        severity: "high",
        state: "fail",
        detail: "Une clé RSA de moins de 2048 bits est considérée comme cassable.",
        recommendation: "Régénérez la clé en RSA 2048 bits minimum (3072 recommandé) ou en ECDSA P-256.",
      });
    if (sig?.weak)
      findings.push({
        id: "tls-weak-signature",
        category: "TLS",
        title: `Signature de certificat obsolète (${sig.name})`,
        severity: "high",
        state: "fail",
        detail: "SHA-1 et MD5 permettent de forger des certificats : les navigateurs les rejettent.",
        recommendation: "Réémettez le certificat avec une signature SHA-256 ou plus.",
      });
    if (days >= 0 && days < 30)
      findings.push({
        id: "tls-expiry",
        category: "TLS",
        title: `Certificat expirant dans ${days} jour(s)`,
        severity: days < 7 ? "high" : days < 14 ? "medium" : "low",
        state: days < 14 ? "fail" : "warn",
        detail: `Le certificat expire le ${jour}.`,
        recommendation: "Renouvelez le certificat et automatisez le renouvellement (ACME).",
      });
  }

  if (mesure) {
  const legacy = (["TLSv1", "TLSv1.1"] as TlsVersion[]).filter((v) => protocols[v]);
  findings.push(
    legacy.length
      ? {
          id: "tls-legacy",
          category: "TLS",
          title: `Protocoles obsolètes acceptés (${legacy.join(", ").replace(/TLSv1(?!\.)/, "TLS 1.0")})`,
          severity: "medium",
          state: "fail",
          detail: "TLS 1.0 et 1.1 sont retirés par l'IETF (RFC 8996) et refusés par les navigateurs.",
          recommendation: "Désactivez TLS 1.0 et 1.1 ; n'acceptez que TLS 1.2 et 1.3.",
        }
      : {
          id: "tls-legacy",
          category: "TLS",
          title: "Aucun protocole TLS obsolète accepté",
          severity: "info",
          state: "pass",
          detail: "TLS 1.0 et 1.1 sont refusés.",
        }
  );
  }
  if (protocols["TLSv1.3"] === false)
    findings.push({
      id: "tls13",
      category: "TLS",
      title: "TLS 1.3 non pris en charge",
      severity: "low",
      state: "warn",
      detail: "TLS 1.3 est plus rapide et plus sûr que TLS 1.2.",
      recommendation: "Activez TLS 1.3 sur le serveur ou le CDN.",
    });
  if (insights.cipherWeak)
    findings.push({
      id: "tls-cipher",
      category: "TLS",
      title: `Suite de chiffrement faible négociée (${insights.cipher})`,
      severity: "high",
      state: "fail",
      detail: "La suite choisie par le serveur est considérée comme cassable.",
      recommendation: "Restreignez les suites aux AEAD modernes (AES-GCM, ChaCha20-Poly1305).",
    });
  if (/preload/i.test(hstsHeader) && !insights.hstsPreloadReady)
    findings.push({
      id: "hsts-preload",
      category: "Transport",
      title: "Directive HSTS « preload » incomplète",
      severity: "low",
      state: "warn",
      detail: "Le préchargement exige max-age ≥ 31536000 et includeSubDomains.",
      recommendation: "Utilisez : Strict-Transport-Security: max-age=63072000; includeSubDomains; preload",
    });

  return { insights, findings };
}
