/**
 * Formats d'export et déduplication des findings, partagés entre le scan passif
 * et le pentest autonome. Forme normalisée commune pour n'écrire chaque format
 * (CSV, JUnit, SARIF) qu'une fois.
 */

export type NormFinding = {
  id: string;
  title: string;
  severity: string | null;
  category?: string | null;
  detail?: string | null;
  recommendation?: string | null;
  cvss?: number | null;
  status?: string | null;
  /** Exigences de conformité liées (ex. « PCI 6.2.4 · ISO A.8.26 »). */
  controls?: string | null;
};

const SEVERITY_RANK: Record<string, number> = {
  critical: 5,
  high: 4,
  medium: 3,
  low: 2,
  info: 1,
};

function rank(sev: string | null | undefined): number {
  return SEVERITY_RANK[(sev || "").toLowerCase()] ?? 0;
}

/**
 * Regroupe les findings identiques (même titre + même gravité, insensible à la
 * casse) : garde le premier, ajoute « (×N) » au titre quand il se répète. Rend
 * les rapports lisibles quand un moteur remonte plusieurs fois la même faille.
 */
export function dedupeFindings<T extends NormFinding>(findings: T[]): (T & { occurrences: number })[] {
  const byKey = new Map<string, T & { occurrences: number }>();
  for (const f of findings) {
    const key = `${(f.severity || "").toLowerCase()}|${(f.title || f.id).trim().toLowerCase()}`;
    const existing = byKey.get(key);
    if (existing) existing.occurrences += 1;
    else byKey.set(key, { ...f, occurrences: 1 });
  }
  return [...byKey.values()].sort((a, b) => rank(b.severity) - rank(a.severity));
}

function csvCell(v: unknown): string {
  let s = v == null ? "" : String(v);
  // Neutralise l'injection de formule (CWE-1236), même précédée d'espaces ou de
  // contrôles (Excel/Sheets les ignorent avant d'interpréter = + - @). On préfixe
  // d'une apostrophe (le tableur affiche alors en texte) avant le guillemetage.
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV : une ligne d'en-tête puis une ligne par finding (BOM pour Excel). */
export function findingsToCsv(findings: NormFinding[]): string {
  const header = ["id", "titre", "gravite", "categorie", "cvss", "statut", "detail", "recommandation", "conformite"];
  const lines = [header.join(",")];
  for (const f of findings) {
    lines.push(
      [f.id, f.title, f.severity, f.category, f.cvss, f.status, f.detail, f.recommendation, f.controls]
        .map(csvCell)
        .join(",")
    );
  }
  return "﻿" + lines.join("\r\n");
}

/** Constat enrichi pour un agent de code : champs optionnels en plus de la forme normalisée. */
export type AgentFinding = NormFinding & {
  why?: string | null;
  owasp?: string | null;
  cwe?: string | null;
  wstg?: string | null;
  repro?: string | null;
  snippet?: { label: string; code: string } | null;
  url?: string | null;
};

/**
 * Bloc Markdown prêt à coller dans un agent de code (Claude, Cursor, Copilot…) pour faire
 * corriger un constat. Reprend l'idée « Copy for agent » d'OpenHack : on remet au développeur
 * (ou à son IA) tout le contexte utile — constat, enjeu, correctif, exemple, vérification —
 * en une fois, dans les mots du rapport. Les sections vides sont omises.
 */
export function findingToPrompt(f: AgentFinding): string {
  const sev = (f.severity || "").toLowerCase();
  const sevLabel =
    { critical: "critique", high: "élevée", medium: "moyenne", low: "faible", info: "informative" }[sev] ||
    f.severity ||
    "—";
  const refs = [f.owasp, f.cwe, f.wstg, f.controls].filter(Boolean).join(" · ");
  const out: string[] = [];
  out.push(`## Faille de sécurité à corriger : ${f.title}`);
  const meta = [`- Gravité : ${sevLabel}`];
  if (f.category) meta.push(`- Catégorie : ${f.category}`);
  if (refs) meta.push(`- Références : ${refs}`);
  if (f.url) meta.push(`- URL : ${f.url}`);
  out.push(meta.join("\n"));
  if (f.detail) out.push(`### Constat\n${f.detail}`);
  if (f.why) out.push(`### Pourquoi c'est important\n${f.why}`);
  if (f.recommendation) out.push(`### Correctif attendu\n${f.recommendation}`);
  if (f.snippet) out.push(`### Exemple de configuration (${f.snippet.label})\n\`\`\`\n${f.snippet.code}\n\`\`\``);
  if (f.repro) out.push(`### Vérifier après correction\n\`\`\`\n${f.repro}\n\`\`\``);
  out.push(
    "Applique le correctif dans le code ou la configuration du projet, en respectant les conventions existantes, puis explique en une phrase ce que tu as changé."
  );
  return out.join("\n\n");
}

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * JUnit XML : chaque finding est un `testcase`. Les gravités critique/élevée/moyenne
 * deviennent des `failure` (fait échouer un job CI), les autres passent. Format lu
 * par GitHub Actions, GitLab CI, Jenkins… pour afficher les failles comme des tests.
 */
export function findingsToJUnit(suite: string, target: string, findings: NormFinding[]): string {
  const isFailure = (sev: string | null | undefined) => rank(sev) >= 3;
  const failures = findings.filter((f) => isFailure(f.severity)).length;
  const cases = findings
    .map((f) => {
      const name = xmlEscape(`[${(f.severity || "info").toUpperCase()}] ${f.title || f.id}`);
      const classname = xmlEscape(f.category || "security");
      if (!isFailure(f.severity)) return `    <testcase name="${name}" classname="${classname}" />`;
      const msg = xmlEscape(f.title || f.id);
      const body = xmlEscape([f.detail, f.recommendation].filter(Boolean).join("\n\n"));
      return `    <testcase name="${name}" classname="${classname}">\n      <failure message="${msg}">${body}</failure>\n    </testcase>`;
    })
    .join("\n");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<testsuites>\n` +
    `  <testsuite name="${xmlEscape(suite)}" hostname="${xmlEscape(target)}" tests="${findings.length}" failures="${failures}">\n` +
    `${cases}\n` +
    `  </testsuite>\n` +
    `</testsuites>\n`
  );
}
