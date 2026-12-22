import { ensureSchema, query } from "./db";
import { abonnement } from "./kayzen";
import { PLANS, type Limits, type PlanId } from "./offres";

/**
 * Quotas mensuels par organisation, selon son offre (lib/offres.ts).
 * Mois civil à l'heure de Paris.
 */

export { PLANS };
export type { Limits, PlanId };

export type Usage = {
  passiveScans: number;
  domains: number;
  pentests: number;
  members: number;
  schedules: number;
  aiBudgetUsd: number;
};

export type OrgPlan = {
  plan: PlanId;
  periodEnd: string | null;
  exempt: boolean; // offert via BILLING_EXEMPT_EMAILS
  relie: boolean; // compte KAYZEN relié
};

function exemptEmails(): string[] {
  return (process.env.BILLING_EXEMPT_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function getOrgPlan(orgId: string, forcer = false): Promise<OrgPlan> {
  await ensureSchema();
  const rows = await query<{ plan: string; owner_email: string }>(
    `SELECT o.plan, u.email AS owner_email FROM organizations o JOIN users u ON u.id = o.owner_id WHERE o.id = $1`,
    [orgId]
  );
  const r = rows[0];
  const exempt = Boolean(r && exemptEmails().includes(r.owner_email.toLowerCase()));
  // « enterprise » est posé à la main après signature d'un devis ; Pro et Premium viennent du compte KAYZEN.
  if (exempt || r?.plan === "enterprise") return { plan: "enterprise", periodEnd: null, exempt: true, relie: false };
  const a = await abonnement(orgId, forcer);
  return { plan: a.offre ?? "free", periodEnd: a.fin, exempt: false, relie: a.relie };
}

const MONTH = `date_trunc('month', now() AT TIME ZONE 'Europe/Paris') AT TIME ZONE 'Europe/Paris'`;

export async function getUsage(orgId: string): Promise<Usage> {
  await ensureSchema();
  const rows = await query<{
    scans: number;
    domains: number;
    pentests: number;
    members: number;
    schedules: number;
    cost: string | null;
  }>(
    `SELECT
       (SELECT count(*)::int FROM scans WHERE org_id = $1 AND NOT paye AND status <> 'error'
           AND created_at >= ${MONTH}) AS scans,
       (SELECT count(*)::int FROM verified_domains WHERE org_id = $1) AS domains,
       (SELECT count(*)::int FROM jobs WHERE org_id = $1 AND status <> 'cancelled'
           AND created_at >= ${MONTH}) AS pentests,
       (SELECT count(*)::int FROM org_members WHERE org_id = $1)
         + (SELECT count(*)::int FROM org_invitations
              WHERE org_id = $1 AND accepted_at IS NULL AND expires_at > now()) AS members,
       (SELECT count(*)::int FROM scheduled_scans WHERE org_id = $1 AND enabled) AS schedules,
       (SELECT COALESCE(sum(cost_usd), 0) FROM jobs WHERE org_id = $1
           AND created_at >= ${MONTH}) AS cost`,
    [orgId]
  );
  const r = rows[0];
  return {
    passiveScans: r?.scans ?? 0,
    domains: r?.domains ?? 0,
    pentests: r?.pentests ?? 0,
    members: r?.members ?? 0,
    schedules: r?.schedules ?? 0,
    aiBudgetUsd: Number(r?.cost ?? 0),
  };
}

export type QuotaKind = "passiveScans" | "domains" | "pentests" | "members" | "schedules";

const NOUN: Record<QuotaKind, string> = {
  passiveScans: "scan(s) par mois",
  domains: "domaine(s)",
  pentests: "pentests ce mois-ci",
  members: "membre(s), invitations comprises",
  schedules: "site(s) surveillé(s)",
};

/** Vérifie la limite de l'offre ; message d'erreur prêt à afficher, ou null si autorisé. */
export function quotaError(plan: PlanId, kind: QuotaKind, usage: Usage): string | null {
  const limit = PLANS[plan].limits[kind];
  if (limit === null) return null;
  if (limit === 0)
    return kind === "pentests"
      ? "Le pentest autonome se fait sur devis : écrivez-nous depuis la page Contact."
      : "La surveillance automatique commence avec l'offre Pro (49 € par mois), depuis l'onglet Abonnement.";
  if (usage[kind] < limit) return null;
  const suite =
    kind === "passiveScans"
      ? plan === "free"
        ? "Achetez un scan à 9,90 € ou passez à Pro (10 scans par mois)."
        : "Achetez un scan à 9,90 € ou passez à Premium (scans illimités)."
      : plan === "premium"
        ? "Écrivez-nous pour une offre sur mesure."
        : "Passez à l'offre supérieure depuis l'onglet Abonnement.";
  return `Limite de l'offre ${PLANS[plan].label} atteinte : ${limit} ${NOUN[kind]}. ${suite}`;
}

/** Budget IA mensuel : bloque un nouveau pentest une fois le plafond atteint. */
export function budgetError(plan: PlanId, usage: Usage): string | null {
  const limit = PLANS[plan].limits.aiBudgetUsd;
  if (limit === null || limit === 0) return null; // 0 : déjà couvert par pentests = 0
  if (usage.aiBudgetUsd < limit) return null;
  return `Budget IA mensuel de l'offre ${PLANS[plan].label} atteint (${limit} $). Il se renouvelle le 1er du mois.`;
}

/** Raccourci pour les routes : plan + usage + contrôle en un appel. */
export async function checkQuota(orgId: string, kind: QuotaKind): Promise<string | null> {
  const [{ plan }, usage] = await Promise.all([getOrgPlan(orgId), getUsage(orgId)]);
  const err = quotaError(plan, kind, usage);
  if (err) return err;
  return kind === "pentests" ? budgetError(plan, usage) : null;
}
