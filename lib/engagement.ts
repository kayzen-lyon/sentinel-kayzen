/**
 * Marqueur de trafic par engagement. Chaque scan / test porte un identifiant propagé,
 * sans fil explicite, via AsyncLocalStorage ; `safeFetch` l'ajoute à CHAQUE requête
 * sortante sous l'en-tête `X-Sentinel-Engagement`. Un propriétaire de site peut ainsi
 * reconnaître le trafic de Sentinel, le corréler à un scan précis et le filtrer s'il le
 * souhaite — transparence et traçabilité (repris de la pratique d'OpenHack, idée seulement).
 *
 * Disponible sous Node (Vercel) comme sous Cloudflare Workers (nodejs_compat).
 */
import { AsyncLocalStorage } from "node:async_hooks";

const store = new AsyncLocalStorage<string>();

/** Nom de l'en-tête ajouté à chaque requête d'un scan/engagement en cours. */
export const MARQUEUR = "x-sentinel-engagement";

/** Exécute `fn` dans le contexte d'un engagement : toutes ses requêtes porteront le marqueur. */
export function withEngagement<T>(id: string, fn: () => T): T {
  return store.run(id, fn);
}

/**
 * Ouvre un contexte d'engagement pour la suite de l'exécution en cours (sans emballer de
 * rappel), et renvoie l'identifiant utilisé. Pratique dans une fonction longue comme runScan,
 * où tout le travail enchaîné hérite alors du marqueur. Génère un identifiant si aucun n'est
 * fourni (ex. scan non persisté).
 */
export function enterEngagement(id?: string): string {
  const value = id && id.trim() ? id.trim() : crypto.randomUUID();
  store.enterWith(value);
  return value;
}

/** Identifiant de l'engagement courant, s'il y en a un. */
export function engagementCourant(): string | undefined {
  return store.getStore();
}

/** En-têtes de traçabilité à fusionner dans une requête sortante (vide hors engagement). */
export function engagementHeaders(): Record<string, string> {
  const id = store.getStore();
  return id ? { [MARQUEUR]: id } : {};
}
