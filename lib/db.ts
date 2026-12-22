import { Client, Pool, type ClientConfig } from "pg";
import { MIGRATIONS } from "./migrations";

// Connection string : Neon, Vercel Postgres ou Supabase — indifféremment.
const connectionString =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  "";

export const dbConfigured = Boolean(connectionString);

const config: ClientConfig = {
  connectionString,
  // TLS vérifié par défaut : Neon / Vercel Postgres / Supabase utilisent des certificats reconnus
  // par les autorités publiques, donc aucune CA manuelle n'est requise. DATABASE_CA_CERT ne sert
  // qu'aux fournisseurs à CA privée. La vérification ne peut être désactivée qu'explicitement
  // (DATABASE_INSECURE_TLS=true), sans quoi un MITM pourrait lire tout le trafic base (CWE-295).
  ssl: connectionString.includes("localhost")
    ? undefined
    : process.env.DATABASE_CA_CERT
      ? { ca: process.env.DATABASE_CA_CERT, rejectUnauthorized: true }
      : process.env.DATABASE_INSECURE_TLS === "true"
        ? { rejectUnauthorized: false }
        : { rejectUnauthorized: true },
};

function exigerBase(): void {
  if (!dbConfigured)
    throw new Error("Base de données non configurée. Définissez DATABASE_URL (Neon, Vercel Postgres ou Supabase).");
}

let pool: Pool | null = null;

export function getPool(): Pool {
  exigerBase();
  // 3 par défaut ; réglable, ex. PG_POOL_MAX=1 pour une base de test mono-connexion.
  pool ??= new Pool({ ...config, max: Number(process.env.PG_POOL_MAX) || 3 });
  return pool;
}

/**
 * Cloudflare Workers interdit d'utiliser, dans une requête, une connexion ouverte par une autre
 * (« code had hung ») : pas de pool partagé là-bas, mais une connexion par requête HTTP, réutilisée
 * par toutes ses lectures et fermée avec elle.
 */
const SUR_WORKERS = globalThis.navigator?.userAgent === "Cloudflare-Workers";
const connexions = new WeakMap<object, Promise<Client>>();

async function ouvrir(): Promise<Client> {
  exigerBase();
  const c = new Client(config);
  await c.connect();
  return c;
}

function connexionDeLaRequete(): { client: Promise<Client>; partagee: boolean } {
  const ctx = (globalThis as Record<symbol, { ctx?: object } | undefined>)[Symbol.for("__cloudflare-context__")]?.ctx;
  if (!ctx) return { client: ouvrir(), partagee: false };
  let client = connexions.get(ctx);
  if (!client) {
    client = ouvrir().then((c) => {
      const oublier = () => connexions.delete(ctx); // coupée : la lecture suivante en rouvre une
      c.on("error", oublier);
      c.on("end", oublier);
      return c;
    });
    client.catch(() => connexions.delete(ctx));
    connexions.set(ctx, client);
  }
  return { client, partagee: true };
}

export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  if (!SUR_WORKERS) return (await getPool().query(text, params)).rows as T[];
  const { client, partagee } = connexionDeLaRequete();
  const c = await client;
  try {
    return (await c.query(text, params)).rows as T[];
  } finally {
    if (!partagee) c.end().catch(() => {});
  }
}

let schemaPromise: Promise<void> | null = null;
let schemaPret = false;

/**
 * Applique les migrations manquantes (lib/migrations.ts), une seule fois par instance.
 * Verrou consultatif + transaction : deux démarrages à froid simultanés ne lancent
 * pas le DDL en parallèle, et une migration en échec ne laisse rien à moitié appliqué.
 */
export async function ensureSchema(): Promise<void> {
  if (!dbConfigured || schemaPret) return;
  if (SUR_WORKERS) {
    // Une promesse créée par une autre requête ne se résout pas ici : chacune fait sa vérification
    // (verrou consultatif dans runMigrations) tant que l'instance n'a pas confirmé le schéma.
    await runMigrations();
    schemaPret = true;
    return;
  }
  schemaPromise ??= runMigrations().catch((e) => {
    schemaPromise = null; // nouvel essai au prochain appel
    throw e;
  });
  return schemaPromise;
}

async function runMigrations(): Promise<void> {
  // Connexion à part : la transaction ne doit pas se mêler aux autres lectures de la requête.
  const seule = SUR_WORKERS ? await ouvrir() : null;
  const client = seule ?? (await getPool().connect());
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext('sentinel_schema_migrations'))");
    await client.query(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
         id         text PRIMARY KEY,
         applied_at timestamptz NOT NULL DEFAULT now()
       )`
    );
    const done = new Set(
      (await client.query<{ id: string }>("SELECT id FROM schema_migrations")).rows.map((r) => r.id)
    );
    for (const m of MIGRATIONS) {
      if (done.has(m.id)) continue;
      await client.query(m.sql);
      await client.query("INSERT INTO schema_migrations (id) VALUES ($1)", [m.id]);
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    if (seule) seule.end().catch(() => {});
    else (client as import("pg").PoolClient).release();
  }
}
