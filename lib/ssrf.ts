import { lookup } from "node:dns/promises";
import net from "node:net";
import { engagementHeaders } from "./engagement";

export type UrlCheck =
  | { ok: true; url: URL }
  | { ok: false; reason: string };

function isPrivateIPv4(ip: string): boolean {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => Number.isNaN(n))) return true;
  const [a, b] = p;
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // loopback
  if (a === 0) return true;
  if (a === 169 && b === 254) return true; // link-local (métadonnées cloud 169.254.169.254)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16/12
  if (a === 192 && b === 168) return true; // 192.168/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateIPv6(ip: string): boolean {
  const v = ip.toLowerCase();
  if (v === "::1" || v === "::") return true;
  if (v.startsWith("fc") || v.startsWith("fd")) return true; // ULA
  if (v.startsWith("fe80")) return true; // link-local
  if (v.startsWith("::ffff:")) return isPrivateIPv4(v.split(":").pop() || "");
  return false;
}

/**
 * Valide une URL cible : schéma http(s), hostname public uniquement.
 * Résout le DNS pour bloquer toute cible privée / interne (anti-SSRF).
 */
export async function validateTargetUrl(input: string): Promise<UrlCheck> {
  let url: URL;
  const raw = input.trim();
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { ok: false, reason: "URL invalide." };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:")
    return { ok: false, reason: "Seuls les schémas http et https sont autorisés." };

  const host = url.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  )
    return { ok: false, reason: "Les hôtes internes ne peuvent pas être scannés." };

  // Si l'hôte est déjà une IP littérale
  if (net.isIP(host)) {
    if (net.isIPv4(host) && isPrivateIPv4(host))
      return { ok: false, reason: "Adresse IP privée interdite." };
    if (net.isIPv6(host) && isPrivateIPv6(host))
      return { ok: false, reason: "Adresse IPv6 privée interdite." };
    return { ok: true, url };
  }

  // Résolution DNS → refuse si l'un des enregistrements pointe vers du privé
  try {
    const records = await lookup(host, { all: true });
    if (!records.length)
      return { ok: false, reason: "Le domaine ne résout aucune adresse." };
    for (const r of records) {
      if (r.family === 4 && isPrivateIPv4(r.address))
        return { ok: false, reason: "Le domaine résout vers une adresse privée." };
      if (r.family === 6 && isPrivateIPv6(r.address))
        return { ok: false, reason: "Le domaine résout vers une adresse privée." };
    }
  } catch {
    return { ok: false, reason: "Résolution DNS impossible pour ce domaine." };
  }

  return { ok: true, url };
}

export type SafeFetchOptions = RequestInit & { timeoutMs?: number };

type Epinglage = {
  dispatcher: { close(): Promise<void> };
  /** `fetch` issu du MÊME undici que le dispatcher : un Agent du paquet `undici` ne peut pas
   *  être passé au `fetch` global de Node (undici interne distinct → UND_ERR_INVALID_ARG). */
  fetch: typeof fetch;
};

/**
 * Construit un dispatcher undici qui épingle la connexion aux adresses `ips` déjà validées :
 * la résolution DNS que `fetch` referait est court-circuitée, donc un rebinding DNS entre la
 * validation et la connexion (TOCTOU) ne peut plus réorienter la requête vers une IP interne.
 * Le nom d'hôte reste utilisé pour le SNI/TLS et l'en-tête Host. Renvoie le dispatcher ET le
 * `fetch` du même undici (ils doivent provenir de la même instance). Renvoie `null` si undici
 * n'est pas disponible (ex. runtime Cloudflare Workers, où `global_fetch_strictly_public` bloque
 * déjà les cibles internes) ; l'appelant retombe alors sur le `fetch` global re-validé.
 */
async function dispatcherEpingle(ips: string[]): Promise<Epinglage | null> {
  try {
    const undici = await import("undici");
    const dispatcher = new undici.Agent({
      connect: {
        lookup(
          _hostname: string,
          options: { all?: boolean },
          callback: (
            err: Error | null,
            address: string | { address: string; family: number }[],
            family?: number
          ) => void
        ) {
          const entries = ips.map((address) => ({
            address,
            family: net.isIP(address) === 6 ? 6 : 4,
          }));
          if (options && options.all) callback(null, entries);
          else callback(null, entries[0].address, entries[0].family);
        },
      },
    }) as unknown as { close(): Promise<void> };
    return { dispatcher, fetch: undici.fetch as unknown as typeof fetch };
  } catch {
    return null;
  }
}

/**
 * `fetch` durci anti-SSRF : chaque saut (URL initiale ET chaque redirection) est re-validé via
 * {@link validateTargetUrl}. Une redirection vers une adresse interne/privée (ex. métadonnées
 * cloud `169.254.169.254`) ou un schéma non http(s) interrompt la requête au lieu d'être suivie.
 *
 * Passer `redirect: "manual"` désactive le suivi : la première réponse (y compris 3xx) est
 * renvoyée telle quelle, après validation de l'URL demandée.
 *
 * Renvoie `null` en cas d'échec réseau, de timeout, ou de cible refusée par la validation.
 */
export async function safeFetch(
  input: string,
  opts: SafeFetchOptions = {}
): Promise<Response | null> {
  const manual = opts.redirect === "manual";
  const maxHops = 5;
  let current = input;

  for (let hop = 0; hop <= maxHops; hop++) {
    const check = await validateTargetUrl(current);
    if (!check.ok) return null;

    // Épingle la connexion aux IP publiques validées : `fetch` ne refait pas sa propre
    // résolution (sinon un rebinding DNS pourrait viser une IP interne après validation).
    const ips = await adressesPubliques(check.url.hostname);
    if (!ips) return null;
    const epinglage = await dispatcherEpingle(ips);
    // Le dispatcher à IP épinglées et le fetch doivent venir du même undici ; sans undici
    // (Cloudflare Workers), repli sur le fetch global, chaque saut restant re-validé plus haut.
    const doFetch = epinglage?.fetch ?? fetch;

    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 12000);
    let res: Response;
    try {
      const init: RequestInit & { dispatcher?: unknown } = {
        ...opts,
        redirect: "manual",
        signal: ctrl.signal,
        // Marqueur de traçabilité ajouté en dernier : un appelant ne peut pas l'écraser.
        headers: { ...(opts.headers as Record<string, string> | undefined), ...engagementHeaders() },
      };
      if (epinglage) init.dispatcher = epinglage.dispatcher;
      res = await doFetch(check.url.toString(), init);
    } catch {
      return null;
    } finally {
      clearTimeout(t);
      // Fermeture best-effort SANS await : `close()` (gracieux) attend la fin de la requête,
      // or le corps de la réponse n'est lu que par l'appelant APRÈS le retour de safeFetch.
      // L'attendre ici interbloquerait (corps jamais consommé → requête jamais terminée).
      if (epinglage) epinglage.dispatcher.close().catch(() => {});
    }

    if (manual) return res;

    const location = res.headers.get("location");
    const isRedirect = res.status >= 300 && res.status < 400 && Boolean(location);
    if (!isRedirect) return res;
    if (hop === maxHops) return null; // trop de redirections → on abandonne

    try {
      current = new URL(location as string, check.url).toString();
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Adresses IP publiques d'un hôte, ou null si l'une d'elles est privée/réservée (ou si la
 * résolution échoue). À utiliser pour toute connexion TCP/TLS directe : on se connecte ensuite
 * à CES adresses, pas au nom (pas de seconde résolution exploitable par rebinding DNS).
 */
export async function adressesPubliques(host: string): Promise<string[] | null> {
  try {
    if (net.isIP(host)) return (net.isIPv4(host) ? isPrivateIPv4(host) : isPrivateIPv6(host)) ? null : [host];
    const records = await lookup(host, { all: true });
    if (!records.length) return null;
    for (const r of records)
      if ((r.family === 4 && isPrivateIPv4(r.address)) || (r.family === 6 && isPrivateIPv6(r.address))) return null;
    return records.map((r) => r.address);
  } catch {
    return null;
  }
}
