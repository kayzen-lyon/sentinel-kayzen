import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createSessionToken, getSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { checkRateLimit, clientIp } from "@/lib/ratelimit";
import { getActiveOrg } from "@/lib/activeorg";
import { canManage, ensurePersonalOrg } from "@/lib/orgs";
import { createUser, findUserByEmail, isEmailVerified, markEmailVerified } from "@/lib/users";
import { hashPassword } from "@/lib/password";
import { logAudit } from "@/lib/audit";
import { publicOrigin } from "@/lib/origin";
import { abonnement, compteKayzen, connexionUrl, paiementUrl, relier } from "@/lib/kayzen";
import { estSuite } from "@/lib/offres";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Connexion et achat par le compte KAYZEN.
 *
 *   GET /api/auth/kayzen                          ouvre la console
 *   GET /api/auth/kayzen?suite=scan|pro|premium   relie le compte, puis ouvre la page de paiement
 *
 * Le compte KAYZEN a prouvé l'adresse (lien reçu par e-mail). Le lien est posé AVANT le paiement :
 * aucun achat ne reste sans organisation à servir.
 */
export async function GET(req: Request) {
  const origine = publicOrigin(req);
  const vers = (url: string) => NextResponse.redirect(url.startsWith("/") ? origine + url : url, { status: 303, headers: { "cache-control": "no-store" } });
  if (!dbConfigured) return vers("/login?erreur=indisponible");
  const rl = await checkRateLimit(`kayzen:${clientIp(req)}`, 30, 3600);
  if (!rl.allowed) return vers("/login?erreur=trop");

  const p = new URL(req.url).searchParams;
  const suite = estSuite(p.get("suite")) ? (p.get("suite") as "scan" | "pro" | "premium") : null;
  const ici = `/api/auth/kayzen${suite ? `?suite=${suite}` : ""}`;

  try {
    const compte = await compteKayzen(req.headers.get("cookie"));
    // Déjà revenu une fois du compte KAYZEN : ne pas tourner en rond.
    if (!compte) return vers(p.has("retour") ? "/login?erreur=kayzen" : connexionUrl(origine, suite));

    let orgId: string;
    let jeton: string | null = null;
    const session = await getSession();
    if (session) {
      const active = await getActiveOrg(session);
      if (!canManage(active.role)) return vers("/dashboard/abonnement?erreur=role");
      orgId = active.orgId;
    } else {
      let u = await findUserByEmail(compte.email);
      // Compte Sentinel créé avec cette adresse mais jamais confirmé : quelqu'un d'autre a pu le créer.
      // On n'y rattache rien sans son mot de passe.
      if (u && !(await isEmailVerified(u.id))) return vers(`/login?next=${encodeURIComponent(ici)}&email=${encodeURIComponent(compte.email)}`);
      if (!u) {
        u = await createUser(compte.email, await hashPassword(`Aa1${randomBytes(32).toString("base64url")}`), null);
        await markEmailVerified(u.id);
        await logAudit({ orgId: null, actorId: u.id, actorEmail: u.email, action: "auth.signup" }).catch(() => {});
      }
      orgId = await ensurePersonalOrg(u.id, u.name || u.email);
      jeton = await createSessionToken({ id: u.id, email: u.email, name: u.name }, u.session_epoch);
    }

    await relier(orgId, compte.id);
    const etat = await abonnement(orgId, true);
    const inutile = suite && (etat.offre === "premium" || etat.offre === suite);
    const res = vers(!suite ? "/dashboard" : inutile ? "/dashboard/abonnement?achat=deja" : paiementUrl(origine, suite));
    if (jeton) res.cookies.set(SESSION_COOKIE, jeton, sessionCookieOptions());
    return res;
  } catch (e) {
    console.error("Connexion par le compte KAYZEN en échec :", e);
    return vers("/login?erreur=technique");
  }
}
