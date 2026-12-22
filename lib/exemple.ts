import type { Finding, ScanResult } from "./scanner";
import { noter } from "./insights/note";

/**
 * Audit d'exemple, entièrement FICTIF (page /exemple-audit). Le domaine finit par « .example », une
 * extension réservée qui n'appartient à personne (RFC 2606) ; l'adresse IP est réservée à la
 * documentation (RFC 5737). Les constats passent par la même notation qu'un vrai scan.
 */
export const DOMAINE_EXEMPLE = "boutique-martin.example";
const URL_EXEMPLE = `https://${DOMAINE_EXEMPLE}/`;

type Etat = Finding["state"];
const c = (id: string, category: string, title: string, severity: Finding["severity"], state: Etat, detail: string, recommendation?: string): Finding => ({ id, category, title, severity, state, detail, ...(recommendation ? { recommendation } : {}) });

function constats(): Finding[] {
  return [
    c("exposed/.env", "Exposition", "Fichier de configuration .env accessible publiquement", "critical", "fail",
      "L'adresse /.env répond avec le contenu du fichier. Il contient en général les mots de passe de la base de données et les clés des services de paiement.",
      "1. Bloquez l'accès aux fichiers commençant par un point sur le serveur. 2. Changez tous les mots de passe et toutes les clés présents dans ce fichier : considérez-les comme déjà connus. 3. Déplacez le fichier hors du dossier public."),
    c("lib-jquery", "Contenu", "jQuery 3.4.1 : version vulnérable (CVE-2020-11022)", "medium", "fail",
      "Cette version permet, dans certains cas, d'exécuter du code injecté dans la page (XSS). La correction existe depuis la version 3.5.0.",
      "Passez à la dernière version de jQuery, puis testez le panier et les formulaires."),
    c("dmarc", "E-mail", "DMARC présent mais sans effet (p=none)", "medium", "warn",
      "Votre domaine publie bien une règle DMARC, mais elle demande de laisser passer les faux e-mails. Un escroc peut écrire à vos clients avec votre adresse.",
      "Lisez les rapports DMARC pendant deux semaines, puis passez à p=quarantine, et enfin à p=reject."),
    c("csp", "En-têtes", "Aucune politique de sécurité du contenu (CSP)", "medium", "fail",
      "Le navigateur accepte n'importe quel script. Si un pirate parvient à en glisser un, par exemple pour copier les cartes bancaires, rien ne l'arrête.",
      "Commencez par une CSP en mode observation, corrigez les blocages signalés, puis activez-la."),
    c("hsts", "Transport", "HSTS absent", "medium", "fail",
      "À la première visite, un attaquant sur le même réseau Wi-Fi peut faire passer la connexion en clair.",
      "Ajoutez l'en-tête Strict-Transport-Security, d'abord avec une durée courte."),
    c("tls-expiry", "TLS", "Certificat expirant dans 19 jour(s)", "low", "warn",
      "Passé cette date, les navigateurs afficheront une alerte à la place de votre boutique.",
      "Renouvelez le certificat et automatisez le renouvellement (ACME)."),
    c("cookies", "Cookies", "Cookie de session sans l'attribut Secure", "low", "fail",
      "Le cookie « panier_session » peut être envoyé sur une connexion non chiffrée.",
      "Ajoutez Secure, HttpOnly et SameSite=Lax à ce cookie."),
    c("xcto", "En-têtes", "X-Content-Type-Options absent", "low", "fail", "Le navigateur peut interpréter un fichier envoyé par un client comme un script.", "Ajoutez l'en-tête X-Content-Type-Options: nosniff."),
    c("server", "En-têtes", "Version du serveur affichée (nginx/1.18.0)", "low", "warn", "Cette information aide un attaquant à choisir les failles à essayer.", "Masquez la version (server_tokens off avec nginx) et mettez le serveur à jour."),
    c("https", "Transport", "HTTPS activé", "info", "pass", `La cible répond en HTTPS (${URL_EXEMPLE}).`),
    c("http-redirect", "Transport", "Redirection HTTP vers HTTPS", "info", "pass", "Les visites en HTTP sont renvoyées vers la version chiffrée."),
    c("tls-legacy", "TLS", "Aucun protocole TLS obsolète accepté", "info", "pass", "TLS 1.0 et 1.1 sont refusés."),
    c("spf", "E-mail", "SPF correctement configuré", "info", "pass", "L'enregistrement SPF se termine par -all et compte 4 recherches DNS sur 10 possibles."),
    c("xfo", "En-têtes", "Protection contre l'affichage dans une autre page", "info", "pass", "X-Frame-Options: SAMEORIGIN est présent."),
    c("dir-listing", "Exposition", "Aucun dossier listé publiquement", "info", "pass", "Les dossiers courants ne révèlent pas leur contenu."),
    c("domain-expiry", "DNS", "Nom de domaine renouvelé", "info", "pass", "Le nom de domaine expire dans 241 jours."),
  ];
}

export function auditExemple(): ScanResult {
  const findings = constats();
  const n = noter(findings, URL_EXEMPLE);
  return {
    targetUrl: URL_EXEMPLE,
    grade: n.grade,
    score: n.score,
    summary: { finalUrl: URL_EXEMPLE, httpStatus: 200, https: true, server: "nginx/1.18.0", responseTimeMs: 412, ...n.compte },
    findings,
    insights: {
      ...n.synthese,
      durationMs: 18400,
      tls: {
        protocols: { TLSv1: false, "TLSv1.1": false, "TLSv1.2": true, "TLSv1.3": true },
        cipher: "TLS_AES_256_GCM_SHA384",
        cipherWeak: false,
        negotiated: "TLSv1.3",
        alpn: "h2",
        cert: { subject: DOMAINE_EXEMPLE, issuer: "Autorité fictive", daysRemaining: 19, san: [DOMAINE_EXEMPLE, `www.${DOMAINE_EXEMPLE}`], hostnameCovered: true, keyType: "rsa", keyBits: 2048, signatureAlgorithm: "SHA-256 avec RSA", selfSigned: false },
        hstsPreloadReady: false,
      },
      dns: { a: ["192.0.2.10"], aaaa: [], ns: [`ns1.${DOMAINE_EXEMPLE}`, `ns2.${DOMAINE_EXEMPLE}`], mx: [{ exchange: `mail.${DOMAINE_EXEMPLE}`, priority: 10 }], caa: [], txt: ["v=spf1 mx -all"], dnssec: false },
      email: { spf: { record: "v=spf1 mx -all", all: "-all", lookups: 4 }, dmarc: { record: "v=DMARC1; p=none", policy: "none", rua: false }, dkimSelectors: ["default"], tlsRpt: false, score: 75 },
      domain: { registrar: "Bureau d'enregistrement fictif", expires: new Date(Date.now() + 241 * 86_400_000).toISOString(), daysToExpiry: 241, statuses: [], transferLocked: true },
      hosting: { ip: "192.0.2.10", org: "Hébergeur fictif", country: "FR" },
      http2: true,
      http3: false,
      compression: "gzip",
      headers: [["server", "nginx/1.18.0"], ["x-frame-options", "SAMEORIGIN"], ["content-type", "text/html; charset=UTF-8"], ["content-encoding", "gzip"]],
      cookies: [{ name: "panier_session", secure: false, httpOnly: true, sameSite: "Lax", session: true }],
      thirdParties: [{ host: "statistiques.example", kinds: ["script"], sri: false }, { host: "polices.example", kinds: ["style"], sri: false }],
      libraries: [{ name: "jQuery", version: "3.4.1", vulnerable: "CVE-2020-11022" }],
    },
  };
}
