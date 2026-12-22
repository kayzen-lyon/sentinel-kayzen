"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { formatDate } from "@/lib/format";
import { OFFRES, type PlanId, type Suite } from "@/lib/offres";

type Limits = Record<string, number | null>;
type Billing = {
  plan: PlanId;
  label: string;
  periodEnd: string | null;
  exempt: boolean;
  relie: boolean;
  credits: number;
  limits: Limits;
  usage: Record<string, number>;
  canManage: boolean;
};

const ROWS: { key: string; label: string; unit?: string }[] = [
  { key: "passiveScans", label: "Scans inclus ce mois-ci" },
  { key: "domains", label: "Domaines" },
  { key: "members", label: "Membres (invitations comprises)" },
  { key: "schedules", label: "Sites surveillés automatiquement" },
];
const ESPACE = "https://compte.kayzen-lyon.com/espace";

function Meter({ used, limit, unit }: { used: number; limit: number | null; unit?: string }) {
  const fmt = (n: number) => (unit ? `${n.toFixed(2)} ${unit}` : String(n));
  if (limit === null)
    return <span className="text-sm text-muted">{fmt(used)} · illimité</span>;
  if (limit === 0) return <span className="text-sm text-muted">Non inclus dans cette offre</span>;
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const full = used >= limit;
  return (
    <div className="flex items-center gap-3">
      <svg
        className="h-2 w-40 flex-none overflow-hidden rounded-full bg-hover"
        viewBox="0 0 100 2"
        preserveAspectRatio="none"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
      >
        <rect x="0" y="0" height="2" width={pct} data-tint="fill" data-tone={full ? "risk" : "brand"} />
      </svg>
      <span className={`text-sm tabular-nums ${full ? "font-semibold text-risk" : "text-fg"}`}>
        {fmt(used)} / {fmt(limit)}
        {full && " — limite atteinte"}
      </span>
    </div>
  );
}

export default function BillingPanel() {
  const params = useSearchParams();
  const [data, setData] = useState<Billing | null>(null);
  const [error, setError] = useState<string | null>(null);
  const achat = params.get("achat");
  const [essais, setEssais] = useState(0);

  // Au retour d'un paiement, Stripe confirme en quelques secondes : on relit cinq fois au plus.
  useEffect(() => {
    const ac = new AbortController();
    let minuterie: ReturnType<typeof setTimeout> | undefined;
    fetch(`/api/billing${achat ? "?relire=1" : ""}`, { signal: ac.signal })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) return setError(d.error || "Chargement impossible.");
        setData(d);
        if ((achat === "pro" || achat === "premium") && d.plan !== achat && essais < 5)
          minuterie = setTimeout(() => setEssais((n) => n + 1), 3000);
      })
      .catch(() => {});
    return () => {
      ac.abort();
      clearTimeout(minuterie);
    };
  }, [achat, essais]);

  const actif = data && (achat === "pro" || achat === "premium") && data.plan === achat;
  const aProposer: Suite[] = !data ? [] : data.plan === "free" ? ["scan", "pro", "premium"] : data.plan === "pro" ? ["scan", "premium"] : [];

  return (
    <div className="min-h-screen">
      <main className="container-x py-8 lg:py-10">
        <h1 className="font-heading text-3xl font-bold text-fg">Abonnement &amp; utilisation</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Offre et consommation de l&apos;organisation active. Les compteurs mensuels repartent à
          zéro le 1er de chaque mois.
        </p>

        {achat && achat !== "deja" && data && (
          <p role="status" className="mt-4 rounded-lg border border-safe/30 bg-safe/10 px-4 py-2.5 text-sm text-fg">
            {actif
              ? `Votre offre ${data.label} est active.`
              : "Si vous avez payé, votre offre s'active dans la minute. Si elle n'apparaît pas, écrivez à contact@kayzen-lyon.fr."}
          </p>
        )}
        {achat === "deja" && (
          <p role="status" className="mt-4 rounded-lg border border-border bg-hover px-4 py-2.5 text-sm text-fg">
            Votre offre actuelle comprend déjà ce que vous vouliez acheter : rien n&apos;a été débité.
          </p>
        )}
        {params.get("erreur") === "role" && (
          <p role="alert" className="mt-4 rounded-lg border border-risk/30 bg-risk/10 px-4 py-2.5 text-sm text-risk">
            Seul un propriétaire ou un admin de l&apos;organisation peut acheter.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-risk/30 bg-risk/10 px-4 py-2.5 text-sm text-risk">
            {error}
          </p>
        )}

        {!data && !error && <div className="skeleton mt-8 h-40 w-full max-w-3xl" />}

        {data && (
          <>
            <section className="mt-8 card max-w-3xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-subtle">Offre actuelle</p>
                  <p className="mt-1 font-heading text-2xl font-bold text-fg">{data.label}</p>
                  <p className="mt-1 text-sm text-muted">
                    {data.exempt
                      ? "Offre attribuée par Kayzen."
                      : data.periodEnd && data.plan !== "free"
                        ? `Payé jusqu'au ${formatDate(data.periodEnd)}`
                        : "Sans abonnement."}
                  </p>
                </div>
                {data.relie && (
                  <a href={ESPACE} className="btn btn-ghost">
                    Factures et résiliation
                  </a>
                )}
              </div>
              {data.credits > 0 && (
                <p className="mt-4 text-sm text-fg">
                  <strong>{data.credits}</strong> scan{data.credits > 1 ? "s" : ""} à l&apos;unité disponible{data.credits > 1 ? "s" : ""}.
                </p>
              )}
              {!data.canManage && (
                <p className="mt-4 text-sm text-muted">
                  Seul un propriétaire ou un admin de l&apos;organisation peut modifier l&apos;abonnement.
                </p>
              )}
              {data.canManage && aProposer.length > 0 && (
                <ul className="mt-6 grid gap-3 border-t border-border pt-6 sm:grid-cols-3">
                  {aProposer.map((o) => (
                    <li key={o} className="flex flex-col gap-3 rounded-lg border border-border p-4">
                      <span className="text-sm font-semibold text-fg">{OFFRES[o].nom}</span>
                      <span className="text-sm text-muted">
                        <strong className="text-lg text-fg">{OFFRES[o].prix}</strong> {OFFRES[o].unite}
                      </span>
                      <a href={`/api/auth/kayzen?suite=${o}`} className={`btn mt-auto ${o === "scan" ? "btn-ghost" : "btn-primary"}`}>
                        {o === "scan" ? "Acheter" : "Choisir"}
                        <span className="sr-only"> {OFFRES[o].nom}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {data.plan === "pro" && (
                <p className="mt-3 text-xs text-subtle">
                  Passer à Premium ouvre un second abonnement : résiliez ensuite Pro depuis « Factures et résiliation ».
                </p>
              )}
            </section>

            <section className="mt-6 card max-w-3xl p-6">
              <h2 className="font-heading text-lg font-semibold text-fg">Utilisation</h2>
              <ul className="mt-4 divide-y divide-border/60">
                {ROWS.map((r) => (
                  <li key={r.key} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="text-sm text-fg">{r.label}</span>
                    <Meter used={data.usage[r.key] ?? 0} limit={data.limits[r.key] ?? null} unit={r.unit} />
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-subtle">
                Offre Entreprise et audit managé : sur devis, via la page Contact.
              </p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
