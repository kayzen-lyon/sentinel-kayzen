import { PLANS, type Limits, type PlanId } from "@/lib/offres";

/** Tableau comparatif des offres : quotas réels de la plateforme (lib/plans.ts), rien d'autre. */
const LIGNES: { cle: keyof Limits; libelle: string; format?: (n: number) => string }[] = [
  { cle: "passiveScans", libelle: "Scans inclus par mois" },
  { cle: "domains", libelle: "Domaines" },
  { cle: "pentests", libelle: "Tests d’intrusion" },
  { cle: "schedules", libelle: "Sites surveillés automatiquement" },
  { cle: "members", libelle: "Membres de l’équipe" },
];
const ORDRE: PlanId[] = ["free", "pro", "premium", "enterprise"];

function valeur(n: number | null, format?: (n: number) => string): string {
  if (n === null) return "Sans limite fixe";
  if (n === 0) return "Non inclus";
  return format ? format(n) : String(n);
}

export default function ComparatifOffres() {
  return (
    <div
      role="region"
      aria-label="Comparatif des offres, faire défiler horizontalement si nécessaire"
      tabIndex={0}
      className="mx-auto mt-14 max-w-4xl overflow-x-auto rounded-2xl border border-border bg-card"
    >
      <table className="w-full text-left text-sm">
        <caption className="px-5 pt-5 text-left font-heading text-lg font-semibold text-fg">
          Comparatif des offres
          <span className="mt-1 block text-sm font-normal text-muted">
            « Sans limite fixe » : seul un plafond anti-abus s’applique (8 scans par tranche de 10 minutes). Entreprise : sur devis.
          </span>
        </caption>
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className="px-5 py-3 font-semibold text-fg">Fonction</th>
            {ORDRE.map((p) => (
              <th key={p} scope="col" className="px-5 py-3 text-right font-semibold text-fg">
                {PLANS[p].label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {LIGNES.map((l) => (
            <tr key={l.cle} className="border-b border-border last:border-0">
              <th scope="row" className="px-5 py-3 font-normal text-muted">{l.libelle}</th>
              {ORDRE.map((p) => (
                <td key={p} className="px-5 py-3 text-right tabular-nums text-fg">
                  {valeur(PLANS[p].limits[l.cle], l.format)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
