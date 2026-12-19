/**
 * Déclenchement du runner Strix via l'API GitHub `repository_dispatch`.
 *
 * Le moteur Strix tourne dans un workflow GitHub Actions éphémère (gratuit), pas sur une
 * infra locale. Cette fonction envoie l'événement qui démarre le workflow ; le runner récupère
 * la charge utile (`client_payload`), exécute Strix, et repousse les findings vers l'API
 * d'ingestion (`/api/jobs/ingest`).
 *
 * Variables d'environnement (Vercel) :
 *  - GITHUB_DISPATCH_TOKEN : PAT (scope `repo`) autorisé sur le dépôt runner.
 *  - GITHUB_RUNNER_REPO    : "owner/repo" du dépôt qui héberge le workflow.
 *  - APP_BASE_URL          : URL publique de Sentinel (pour construire l'URL d'ingestion).
 */

export const githubConfigured = Boolean(
  process.env.GITHUB_DISPATCH_TOKEN && process.env.GITHUB_RUNNER_REPO
);

/**
 * Moteur d'exécution :
 *  - `strix` : agents IA offensifs (moteur historique) ;
 *  - `decepticon` : agent Red Team autonome multi-agents (Decepticon, Apache-2.0),
 *    exécuté en Docker Compose dans le runner GitHub Actions — jamais en serverless ;
 *  - `oss` : suite open source déterministe (Nuclei + testssl.sh), sans IA.
 */
export type ScanEngine = "strix" | "oss" | "decepticon";

/** Moteurs à base d'IA : playbooks et ciblage de surface s'y appliquent, budget LLM borné. */
export function estMoteurIa(engine: ScanEngine): boolean {
  return engine === "strix" || engine === "decepticon";
}

/**
 * Moteurs IA (Strix, Decepticon) : fermés sauf MOTEUR_IA=1. Le niveau gratuit de Gemini réutilise
 * les contenus envoyés ; le moteur open source, sans clé ni IA, reste celui de tous les pentests
 * clients par défaut.
 */
export function moteurIaActif(): boolean {
  return process.env.MOTEUR_IA === "1";
}

/** Moteur à utiliser : un moteur IA (Strix/Decepticon) seulement s'il est demandé ET actif. */
export function choisirMoteur(demande: unknown): ScanEngine {
  if (!moteurIaActif()) return "oss";
  if (demande === "strix") return "strix";
  if (demande === "decepticon") return "decepticon";
  return "oss";
}

export type DispatchPayload = {
  jobId: string;
  target: string;
  mode: string;
  ingestUrl: string;
  instruction?: string;
  engine?: ScanEngine;
};

/** event_type de repository_dispatch écouté par le workflow de chaque moteur. */
export function engineEventType(engine: ScanEngine | undefined): string {
  if (engine === "oss") return "oss-scan";
  if (engine === "decepticon") return "decepticon-scan";
  return "strix-scan";
}

export async function dispatchWorkerRun(payload: DispatchPayload): Promise<void> {
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  const repo = process.env.GITHUB_RUNNER_REPO;
  if (!token || !repo) throw new Error("Runner GitHub non configuré.");

  // Chaque moteur écoute son propre event_type de repository_dispatch.
  const eventType = engineEventType(payload.engine);

  const res = await fetch(`https://api.github.com/repos/${repo}/dispatches`, {
    method: "POST",
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "x-github-api-version": "2022-11-28",
      "content-type": "application/json",
      "user-agent": "SentinelByKayzen",
    },
    body: JSON.stringify({
      event_type: eventType,
      client_payload: payload,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Échec du déclenchement GitHub (${res.status}): ${body.slice(0, 200)}`);
  }
}

/** URL publique de l'app (pour construire l'URL d'ingestion transmise au runner). */
export function appBaseUrl(req: Request): string {
  if (process.env.APP_BASE_URL) return process.env.APP_BASE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  const url = new URL(req.url);
  return `${url.protocol}//${url.host}`;
}
