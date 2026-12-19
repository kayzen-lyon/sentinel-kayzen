import WithdrawalLink from "@/components/WithdrawalLink";
import VerifyEmailBanner from "@/components/dashboard/VerifyEmailBanner";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { headers } from "next/headers";
import { getSession } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { emailConfigured } from "@/lib/email";
import { isEmailVerified } from "@/lib/users";
import { getActiveOrg } from "@/lib/activeorg";
import { getOrgPlan, PLANS } from "@/lib/plans";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  // Sans session, chaque page redirige elle-même vers /login : pas de coque à afficher.
  if (!session) return <>{children}</>;

  // Les deux lectures DB ne dépendent que de la session : on les lance en parallèle
  // (bandeau de confirmation d'e-mail + libellé du plan) au lieu de les enchaîner.
  const [unverified, planLabel] = await Promise.all([
    // Bandeau : seulement si l'envoi d'e-mails est activé (sinon rien à confirmer).
    dbConfigured && emailConfigured
      ? isEmailVerified(session.id).then((v) => !v, () => false)
      : Promise.resolve(false),
    dbConfigured
      ? getActiveOrg(session)
          .then(({ orgId }) => getOrgPlan(orgId))
          .then((p) => PLANS[p.plan].label as string | null)
          .catch(() => null)
      : Promise.resolve<string | null>(null),
  ]);

  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <>
      {/* Charte du tableau de bord posée dès l'analyse du HTML : pas d'éclair de l'ancienne couleur.
          DashboardShell la retire en quittant l'espace (navigation côté client). */}
      <script nonce={nonce} dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.espace='dashboard'" }} />
      <DashboardShell
        user={{ email: session.email, name: session.name ?? null }}
        planLabel={planLabel}
        banner={unverified ? <VerifyEmailBanner email={session.email} /> : null}
      >
        {children}
        <WithdrawalLink />
      </DashboardShell>
    </>
  );
}
