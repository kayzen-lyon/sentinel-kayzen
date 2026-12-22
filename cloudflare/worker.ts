/**
 * Point d'entrée du Worker : celui d'OpenNext, plus les tâches planifiées.
 *
 * OpenNext ne produit qu'un gestionnaire `fetch` : depuis le départ de Vercel, le cron de
 * `vercel.json` ne s'exécutait plus et aucune surveillance ne tournait. Chaque déclenchement devient
 * une requête interne vers la route, servie dans le même isolat.
 * Exclu de `tsc` (importe la sortie de construction) ; Wrangler le compile au déploiement.
 */
// @ts-expect-error -- produit par `opennextjs-cloudflare build`
import openNext from "../.open-next/worker.js";

type Ctx = { waitUntil(p: Promise<unknown>): void; passThroughOnException(): void };
type Env = { CRON_SECRET?: string; [k: string]: unknown };
const handler = openNext as { fetch(r: Request, env: Env, ctx: Ctx): Promise<Response> };

const worker = {
  fetch: handler.fetch,
  async scheduled(_c: unknown, env: Env, ctx: Ctx): Promise<void> {
    const r = await handler.fetch(
      new Request("https://sentinel.kayzen-lyon.com/api/cron/run-scheduled", { headers: { authorization: `Bearer ${env.CRON_SECRET ?? ""}` } }),
      env,
      ctx
    );
    const ligne = `Surveillance planifiée : HTTP ${r.status}, ${(await r.text()).slice(0, 500)}`;
    if (r.ok) console.log(ligne);
    else console.error(ligne);
  },
};
export default worker;
