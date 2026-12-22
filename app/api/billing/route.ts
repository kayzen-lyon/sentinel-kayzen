import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { canManage } from "@/lib/orgs";
import { getActiveOrg } from "@/lib/activeorg";
import { getOrgPlan, getUsage, PLANS } from "@/lib/plans";
import { scansPayes } from "@/lib/kayzen";

export const runtime = "nodejs";

/** Offre, limites et consommation de l'organisation active. `?relire=1` : au retour d'un paiement. */
export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!dbConfigured) return NextResponse.json({ error: "Base non configurée." }, { status: 503 });

  const { orgId, role } = await getActiveOrg(session);
  const plan = await getOrgPlan(orgId, new URL(req.url).searchParams.has("relire"));
  const [usage, credits] = await Promise.all([getUsage(orgId), scansPayes(orgId)]);
  return NextResponse.json({
    plan: plan.plan,
    label: PLANS[plan.plan].label,
    periodEnd: plan.periodEnd,
    exempt: plan.exempt,
    relie: plan.relie,
    credits,
    limits: PLANS[plan.plan].limits,
    usage,
    canManage: canManage(role),
  });
}
