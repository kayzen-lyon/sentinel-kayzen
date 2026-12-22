/**
 * Offres de Sentinel. Les prix sont ceux du catalogue du compte KAYZEN
 * (compte.kayzen-lyon.com/offres.json) : c'est lui qui encaisse, et sa recette compare chaque jour
 * les montants affichés ici aux siens. Module pur, utilisable côté client.
 */

export type PlanId = "free" | "pro" | "premium" | "enterprise";
export type Suite = "scan" | "pro" | "premium";

export type Limits = {
  passiveScans: number | null; // scans / mois
  domains: number | null; // domaines (vérifiés ou en attente)
  pentests: number | null; // pentests autonomes / mois
  members: number | null; // membres + invitations en attente
  schedules: number | null; // sites surveillés automatiquement
  aiBudgetUsd: number | null; // coût IA cumulé des pentests / mois
};

/** `null` = illimité (les limites anti-abus de lib/ratelimit restent actives). */
export const PLANS: Record<PlanId, { label: string; limits: Limits }> = {
  free: {
    label: "Gratuit",
    limits: { passiveScans: 1, domains: 1, pentests: 0, members: 2, schedules: 0, aiBudgetUsd: 0 },
  },
  pro: {
    label: "Pro",
    limits: { passiveScans: 10, domains: 3, pentests: 0, members: 5, schedules: 3, aiBudgetUsd: 0 },
  },
  premium: {
    label: "Premium",
    limits: { passiveScans: null, domains: 10, pentests: 0, members: 10, schedules: 10, aiBudgetUsd: 0 },
  },
  enterprise: {
    label: "Entreprise",
    limits: { passiveScans: null, domains: null, pentests: null, members: null, schedules: null, aiBudgetUsd: null },
  },
};

export const OFFRES: Record<Suite, { id: string; nom: string; prix: string; unite: string; periode: "unique" | "mois" }> = {
  scan: { id: "sentinel_scan", nom: "Scan à l’unité", prix: "9,90 €", unite: "par scan", periode: "unique" },
  pro: { id: "sentinel_pro", nom: "Sentinel Pro", prix: "49 €", unite: "/ mois", periode: "mois" },
  premium: { id: "sentinel_premium", nom: "Sentinel Premium", prix: "99 €", unite: "/ mois", periode: "mois" },
};

export const estSuite = (v: unknown): v is Suite => v === "scan" || v === "pro" || v === "premium";

export type Frequency = "daily" | "weekly" | "monthly";
export const FREQUENCES: Record<Frequency, string> = { daily: "Tous les jours", weekly: "Toutes les semaines", monthly: "Tous les mois" };

/** Rythmes ouverts par l'offre, le plus courant d'abord. */
export function frequencesDe(plan: PlanId): Frequency[] {
  if (plan === "premium" || plan === "enterprise") return ["weekly", "daily", "monthly"];
  return plan === "pro" ? ["monthly"] : [];
}
