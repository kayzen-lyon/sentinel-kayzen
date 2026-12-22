import { ensureSchema, query } from "./db";
import { binding } from "./cloudflare";
import { OFFRES, type Suite } from "./offres";

/**
 * Lien entre une organisation Sentinel et un compte KAYZEN.
 *
 * Tout se paie et se résilie sur compte.kayzen-lyon.com ; Sentinel n'encaisse rien. Il retient quel
 * compte est relié et relit son droit de Worker à Worker (liaison `COMPTE`, entrée `Droits`) : ni
 * adresse publique, ni jeton. Compte injoignable : le dernier droit connu tient encore GRACE_JOURS.
 */
export const COMPTE_URL = "https://compte.kayzen-lyon.com";
export const GRACE_JOURS = 3;

type Droit = { connu: boolean; droit: boolean; fin: string | null; par_offre: string | null };
type Compte = {
  droit(compte: string, offre: string): Promise<Droit>;
  credits(compte: string, offre: string): Promise<number>;
  reserver(compte: string, offre: string): Promise<number | null>;
  rendre(compte: string, reservation: number): Promise<boolean>;
};
type Lien = { compte_id: string; offre: "pro" | "premium" | null; fin: string | null; verifie_le: string | null };

const compte = () => binding<Compte>("COMPTE");

export function droitActif(fin: string | null, maintenant = Date.now()): boolean {
  const t = fin ? Date.parse(fin) : NaN;
  return Number.isFinite(t) && t + GRACE_JOURS * 86_400_000 > maintenant;
}
/** Relire le droit : souvent sans offre (achat en cours), rarement avec. */
export function aRelire(verifieLe: string | null, actif: boolean, maintenant = Date.now()): boolean {
  return !verifieLe || maintenant - Date.parse(verifieLe) > (actif ? 3_600_000 : 20_000);
}

async function lien(orgId: string): Promise<Lien | null> {
  await ensureSchema();
  const r = await query<Lien>(`SELECT compte_id, offre, fin, verifie_le FROM kayzen_liens WHERE org_id = $1`, [orgId]);
  const l = r[0];
  const iso = (d: unknown) => (d ? new Date(d as string).toISOString() : null);
  return l ? { ...l, fin: iso(l.fin), verifie_le: iso(l.verifie_le) } : null;
}

/** Abonnement en cours de l'organisation. */
export async function abonnement(orgId: string, forcer = false): Promise<{ relie: boolean; offre: "pro" | "premium" | null; fin: string | null }> {
  const l = await lien(orgId);
  if (!l) return { relie: false, offre: null, fin: null };
  let actif = Boolean(l.offre) && droitActif(l.fin);
  const c = compte();
  if (c && (forcer || aRelire(l.verifie_le, actif))) {
    try {
      let offre: "pro" | "premium" | null = null;
      let fin: string | null = null;
      for (const o of ["premium", "pro"] as const) {
        const d = await c.droit(l.compte_id, OFFRES[o].id);
        if (!d.droit) continue;
        offre = o;
        fin = d.fin ?? "2999-12-31T00:00:00.000Z";
        break;
      }
      await query(`UPDATE kayzen_liens SET offre = $2, fin = $3, verifie_le = now() WHERE org_id = $1`, [orgId, offre, fin]);
      l.offre = offre;
      l.fin = fin;
      actif = Boolean(offre) && droitActif(fin);
    } catch (e) {
      console.error("Droit KAYZEN non lu :", e instanceof Error ? e.message : e);
    }
  }
  return { relie: true, offre: actif ? l.offre : null, fin: actif ? l.fin : null };
}

/** Un compte KAYZEN ne sert qu'une organisation : le lien se déplace. */
export async function relier(orgId: string, compteId: string): Promise<void> {
  await ensureSchema();
  await query(`DELETE FROM kayzen_liens WHERE compte_id = $1 AND org_id <> $2`, [compteId, orgId]);
  await query(
    `INSERT INTO kayzen_liens (org_id, compte_id) VALUES ($1, $2)
     ON CONFLICT (org_id) DO UPDATE SET
       offre = CASE WHEN kayzen_liens.compte_id = EXCLUDED.compte_id THEN kayzen_liens.offre END,
       fin = CASE WHEN kayzen_liens.compte_id = EXCLUDED.compte_id THEN kayzen_liens.fin END,
       compte_id = EXCLUDED.compte_id, verifie_le = NULL`,
    [orgId, compteId]
  );
}

/** Scans payés à l'unité et pas encore utilisés. */
export async function scansPayes(orgId: string): Promise<number> {
  const [l, c] = [await lien(orgId), compte()];
  if (!l || !c) return 0;
  return c.credits(l.compte_id, OFFRES.scan.id).catch(() => 0);
}

/** Retient un scan payé avant de le lancer ; `rendre` le restitue si le scan échoue. */
export async function reserverScan(orgId: string): Promise<{ rendre: () => Promise<void> } | null> {
  const [l, c] = [await lien(orgId), compte()];
  if (!l || !c) return null;
  const id = await c.reserver(l.compte_id, OFFRES.scan.id).catch(() => null);
  if (!id) return null;
  return {
    rendre: async () => {
      await c.rendre(l.compte_id, id).catch((e) => console.error(`Scan payé ${id} non restitué :`, e));
    },
  };
}

// ---------- connexion par le compte KAYZEN ----------
const COOKIE = "kz_session";

export function kzSession(cookies: string | null): string | null {
  const v = (cookies ?? "").split(";").map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  return v && /^[A-Za-z0-9._~%-]{8,512}$/.test(v) ? v : null;
}

/** `null` : non connecté. Lève si le compte ne répond pas : les deux cas ne se traitent pas pareil. */
export async function compteKayzen(cookies: string | null): Promise<{ id: string; email: string } | null> {
  const s = kzSession(cookies);
  if (!s) return null;
  const r = await fetch(`${COMPTE_URL}/api/moi`, {
    headers: { cookie: `${COOKIE}=${s}`, accept: "application/json" },
    signal: AbortSignal.timeout(6000),
  });
  if (!r.ok) throw new Error(`compte KAYZEN : HTTP ${r.status}`);
  const b = (await r.json()) as { connecte?: boolean; compte?: { id?: unknown; email?: unknown } };
  const { id, email } = b.compte ?? {};
  return b.connecte && typeof id === "string" && typeof email === "string" && email.includes("@") ? { id, email: email.toLowerCase() } : null;
}

export function connexionUrl(origine: string, suite: Suite | null): string {
  const retour = `${origine}/api/auth/kayzen?retour=1${suite ? `&suite=${suite}` : ""}`;
  return `${COMPTE_URL}/connexion?${new URLSearchParams({ site: "sentinel", retour })}`;
}
export function paiementUrl(origine: string, suite: Suite): string {
  const o = OFFRES[suite];
  const retour = `${origine}/dashboard/${suite === "scan" ? "scan" : "abonnement"}?achat=${suite}`;
  return `${COMPTE_URL}/payer?${new URLSearchParams({ offre: o.id, periode: o.periode, site: "sentinel", retour })}`;
}
