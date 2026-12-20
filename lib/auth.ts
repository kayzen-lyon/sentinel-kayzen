import { cookies } from "next/headers";
import { dbConfigured, query } from "./db";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  verifySessionToken,
  type SessionUser,
} from "./jwt";

export { SESSION_COOKIE, createSessionToken, verifySessionToken };
export type { SessionUser };

/** Session courante (Server Components / Route Handlers). */
export async function getSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session) return null;
  // Révocation : un changement/reset de mot de passe incrémente users.session_epoch ;
  // un token dont l'epoch ne correspond plus est rejeté (CWE-613). Base indisponible :
  // on conserve la session déjà prouvée par la signature (fail-open, comme le rate-limit).
  if (dbConfigured) {
    try {
      const rows = await query<{ session_epoch: number }>(
        `SELECT session_epoch FROM users WHERE id = $1`,
        [session.id]
      );
      if (!rows[0] || rows[0].session_epoch !== (session.epoch ?? 0)) return null;
    } catch {
      /* conserver la session */
    }
  }
  return session;
}

export function sessionCookieOptions(maxAge = SESSION_MAX_AGE) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
