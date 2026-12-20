import { ensureSchema, query, dbConfigured } from "./db";

export type RateResult = { allowed: boolean; remaining: number; retryAfter?: number };

/**
 * Rate-limiting fenêtre glissante, stocké en Postgres (fiable entre instances serverless).
 * Si la base n'est pas configurée, on laisse passer (fail-open) — l'endpoint gère l'absence de DB.
 */
export async function checkRateLimit(
  bucket: string,
  limit: number,
  windowSec: number
): Promise<RateResult> {
  if (!dbConfigured) return { allowed: true, remaining: limit };
  try {
    await ensureSchema();
    const rows = await query<{ count: string; oldest: string | null }>(
      `SELECT count(*)::int AS count, min(created_at) AS oldest
         FROM rate_events
        WHERE bucket = $1 AND created_at > now() - ($2 || ' seconds')::interval`,
      [bucket, String(windowSec)]
    );
    const count = Number(rows[0]?.count ?? 0);
    if (count >= limit) {
      const oldest = rows[0]?.oldest ? new Date(rows[0].oldest).getTime() : Date.now();
      const retryAfter = Math.max(
        1,
        Math.ceil((oldest + windowSec * 1000 - Date.now()) / 1000)
      );
      return { allowed: false, remaining: 0, retryAfter };
    }
    await query(`INSERT INTO rate_events (bucket) VALUES ($1)`, [bucket]);
    // nettoyage opportuniste
    await query(
      `DELETE FROM rate_events WHERE bucket = $1 AND created_at < now() - ($2 || ' seconds')::interval`,
      [bucket, String(windowSec)]
    ).catch(() => {});
    return { allowed: true, remaining: limit - count - 1 };
  } catch {
    return { allowed: true, remaining: limit };
  }
}

/**
 * IP client pour les limites de débit (sécurité). On se fie à `x-real-ip`, posé par le
 * proxy Vercel (vraie IP, non falsifiable par le client), PAS à l'entrée de gauche de
 * X-Forwarded-For, que le client peut écrire pour se forger une IP et contourner les
 * limites pré-auth (CWE-807). Hors Vercel, on retient la dernière entrée du XFF
 * (ajoutée par le proxy de confiance le plus proche), jamais la première.
 */
export function clientIp(req: Request): string {
  const real = req.headers.get("x-real-ip");
  if (real && real.trim()) return real.trim();
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return "unknown";
}
