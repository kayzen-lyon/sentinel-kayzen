import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { canManage, ensurePersonalOrg } from "@/lib/orgs";
import { getActiveOrg } from "@/lib/activeorg";
import { linkInstallationToUser } from "@/lib/ghinstall";
import { logAudit } from "@/lib/audit";
import { GH_SETUP_STATE_COOKIE } from "../route";

export const runtime = "nodejs";

/**
 * Callback de fin d'installation de la GitHub App. GitHub redirige ici avec `installation_id`.
 * On relie l'installation au compte Sentinel connecté, puis on renvoie vers la page intégrations.
 */
export async function GET(req: Request) {
  const session = await getSession();
  const url = new URL(req.url);
  const installationId = Number(url.searchParams.get("installation_id"));

  if (!session)
    return NextResponse.redirect(
      new URL(`/login?next=/dashboard/integrations`, url.origin)
    );
  if (!dbConfigured || !installationId)
    return NextResponse.redirect(new URL(`/dashboard/integrations`, url.origin));

  // Anti-CSRF : le `state` renvoyé par GitHub doit correspondre au cookie posé quand on a
  // envoyé l'utilisateur sur la page d'installation (./route). Sinon c'est une requête
  // forgée (CWE-352) : on refuse la liaison et on efface le cookie.
  const jar = await cookies();
  const expected = jar.get(GH_SETUP_STATE_COOKIE)?.value;
  const got = url.searchParams.get("state");
  if (!expected || !got || got !== expected) {
    const bad = NextResponse.redirect(
      new URL(`/dashboard/integrations?install_csrf=1`, url.origin)
    );
    bad.cookies.delete(GH_SETUP_STATE_COOKIE);
    return bad;
  }

  // Rattachée à l'organisation active seulement si l'on peut la gérer ; sinon espace personnel.
  const active = await getActiveOrg(session).catch(() => null);
  const orgId = active
    ? canManage(active.role)
      ? active.orgId
      : await ensurePersonalOrg(session.id, session.name || session.email).catch(() => null)
    : null;
  // Liaison non usurpable : une installation déjà rattachée à un autre compte n'est pas volée.
  const linked = await linkInstallationToUser(installationId, orgId, session.id).catch(
    () => false
  );
  await logAudit({
    orgId,
    actorId: session.id,
    actorEmail: session.email,
    action: linked ? "github.installed" : "github.install_conflict",
    target: String(installationId),
  });

  const done = NextResponse.redirect(
    new URL(
      `/dashboard/integrations?${linked ? "installed=1" : "install_conflict=1"}`,
      url.origin
    )
  );
  // State à usage unique : on efface le cookie une fois la liaison traitée.
  done.cookies.delete(GH_SETUP_STATE_COOKIE);
  return done;
}
