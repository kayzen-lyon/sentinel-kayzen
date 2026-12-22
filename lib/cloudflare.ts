/**
 * Liaisons du Worker (`wrangler.jsonc`), telles qu'OpenNext les range pour la requête en cours.
 * Lues par le symbole global : `getCloudflareContext()` lève hors de Cloudflare, alors qu'en
 * développement et dans les tests l'absence de liaison est un état normal.
 */
const CONTEXT = Symbol.for("__cloudflare-context__");

export function binding<T>(name: string): T | null {
  const context = (globalThis as Record<symbol, unknown>)[CONTEXT] as { env?: Record<string, unknown> } | undefined;
  return (context?.env?.[name] as T | undefined) ?? null;
}
