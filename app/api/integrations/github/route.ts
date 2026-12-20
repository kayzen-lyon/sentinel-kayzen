import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getSession } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { confirmerInstallation, listInstallationsForUser } from "@/lib/ghinstall";
import { logAudit } from "@/lib/audit";
import { moteurIaActif } from "@/lib/github";
import { appInstallUrl, githubAppConfigured } from "@/lib/githubApp";

export const runtime = "nodejs";

/** Cookie anti-CSRF du flux d'installation GitHub (voir ./setup). */
export const GH_SETUP_STATE_COOKIE = "gh_setup_state";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  const installations = dbConfigured ? await listInstallationsForUser(session.id) : [];
  const base = appInstallUrl();
  // Anti-CSRF : on génère un `state` imprévisible, passé à GitHub dans le lien d'installation
  // et revalidé au callback (./setup), pour qu'une requête forgée ne puisse pas lier une
  // installation au compte de la victime (CWE-352).
  const state = base ? randomBytes(16).toString("hex") : null;
  const res = NextResponse.json({
    configured: githubAppConfigured,
    installUrl: base && state ? `${base}?state=${state}` : base,
    installations,
    analysePr: moteurIaActif(),
  });
  if (state)
    res.cookies.set(GH_SETUP_STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 900,
    });
  return res;
}

/** Le responsable confirme qu'il peut faire analyser les dépôts de son installation. */
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!dbConfigured) return NextResponse.json({ error: "Base non configurée." }, { status: 503 });
  const body = (await req.json().catch(() => ({}))) as { installationId?: unknown; confirme?: unknown };
  const id = Number(body.installationId);
  if (!Number.isSafeInteger(id) || id <= 0 || body.confirme !== true)
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  const inst = await confirmerInstallation(id, session.id);
  if (!inst) return NextResponse.json({ error: "Installation introuvable." }, { status: 404 });
  await logAudit({
    orgId: inst.org_id,
    actorId: session.id,
    actorEmail: session.email,
    action: "github.confirmed",
    target: String(id),
  });
  return NextResponse.json({ ok: true, confirme_le: inst.confirme_le });
}
