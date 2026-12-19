import { KILL_CHAIN, AGENTS_SPECIALISTES } from "@/lib/killchain";

/* « La kill-chain » : montre que Sentinel enchaîne un vrai engagement Red Team autonome,
   phase par phase, et pas un simple scanner. Données : lib/killchain.ts. Section statique. */
export default function KillChain() {
  return (
    <section className="border-t border-border py-24">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">La kill-chain</span>
          <h2 className="mt-4 font-heading font-bold text-fg" data-size="4xl">
            Une vraie chaîne d'attaque, pas un scanner
          </h2>
          <p className="mt-4 text-lg text-muted">
            Les agents de Sentinel exécutent un engagement offensif complet, de la
            reconnaissance jusqu'au rapport — en enchaînant les vulnérabilités exactement
            comme le ferait un adversaire réel.
          </p>
        </div>

        <ol className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {KILL_CHAIN.map((phase) => (
            <li key={phase.id} className="card flex flex-col p-6">
              <div className="flex items-baseline gap-3">
                <span
                  className="font-heading text-2xl font-bold text-brand"
                  aria-hidden="true"
                >
                  {phase.numero}
                </span>
                <h3 className="font-heading text-lg font-semibold text-fg">
                  {phase.nom}
                </h3>
              </div>
              <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-muted">
                {phase.objectif}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {phase.agents.map((agent) => (
                  <li
                    key={agent}
                    className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted"
                  >
                    {agent}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="mt-12 rounded-2xl border border-border p-8 band-dark">
          <h3 className="font-heading text-xl font-semibold text-fg">
            Des agents spécialistes selon la cible
          </h3>
          <p className="mt-2 text-muted">
            Au-delà des phases génériques, Sentinel mobilise des agents dédiés à votre
            terrain — chacun avec sa propre expertise offensive.
          </p>
          <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AGENTS_SPECIALISTES.map((a) => (
              <div key={a.id}>
                <dt className="font-heading font-semibold text-fg">{a.nom}</dt>
                <dd className="mt-1 text-[0.9rem] leading-relaxed text-muted">
                  {a.domaine}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
