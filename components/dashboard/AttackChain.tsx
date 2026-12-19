import { construireChaine, type ConstatGraphe } from "@/lib/attackgraph";

/* Chaîne d'attaque : les constats replacés dans la kill-chain, phase reliée à la suivante.
   Rendu en flux horizontal (colonnes + flèches), repliable en colonne sur petit écran.
   Données : lib/attackgraph.ts. Composant de présentation, sans état. */
export default function AttackChain({ constats }: { constats: ConstatGraphe[] }) {
  const { noeuds } = construireChaine(constats);
  if (noeuds.length === 0) return null;

  return (
    <div className="mt-6 card p-5">
      <h2 className="font-heading text-lg font-semibold text-fg">Chaîne d&apos;attaque</h2>
      <p className="mt-1 text-sm text-muted">
        Cheminement de l&apos;engagement, de la reconnaissance jusqu&apos;à l&apos;impact.
      </p>
      <ol className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-0 lg:overflow-x-auto">
        {noeuds.map((n, i) => (
          <li key={n.phaseId} className="flex items-stretch lg:min-w-[200px] lg:flex-1">
            <div className="flex-1 rounded-xl border border-border p-3">
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-sm font-bold text-brand" aria-hidden="true">
                  {n.numero}
                </span>
                <h3 className="font-heading text-sm font-semibold text-fg">{n.nom}</h3>
              </div>
              <ul className="mt-2 space-y-1">
                {n.constats.map((c) => (
                  <li
                    key={c.id}
                    className="truncate rounded-md px-2 py-0.5 text-[0.7rem] font-medium"
                    data-tint="soft"
                    data-tone={sevTone(c.severite)}
                    title={`${c.severite} · ${c.titre}`}
                  >
                    {c.titre}
                  </li>
                ))}
              </ul>
            </div>
            {i < noeuds.length - 1 && (
              <span
                className="flex items-center justify-center px-2 text-subtle lg:px-1"
                aria-hidden="true"
              >
                <span className="lg:hidden">↓</span>
                <span className="hidden lg:inline">→</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function sevTone(sev: string): string {
  if (sev === "critical" || sev === "high") return "risk";
  if (sev === "medium" || sev === "low") return "warn";
  return "brand-light";
}
