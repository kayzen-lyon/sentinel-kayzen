import type { Finding, ScanSummary, Severity } from "../scanner";
import type { ScanInsights } from "./types";
import { capGrade, categoryScores, enrichFindings, executiveSummary, quickWins } from "./scoring";

/** Note finale d'un ensemble de constats (module pur : vrai scan et exemple public). */
const SEVERITY_WEIGHT: Record<Severity, number> = { critical: 25, high: 15, medium: 8, low: 3, info: 0 };
const ORDRE: Severity[] = ["critical", "high", "medium", "low", "info"];

function lettre(score: number): string {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 65) return "C";
  if (score >= 50) return "D";
  if (score >= 35) return "E";
  return "F";
}

/** Enrichit et trie `findings` sur place, puis calcule la note et la synthèse. */
export function noter(
  findings: Finding[],
  url: string
): { score: number; grade: string; compte: Pick<ScanSummary, "counts" | "passed" | "total">; synthese: Pick<ScanInsights, "categoryScores" | "quickWins" | "summary" | "checks"> } {
  enrichFindings(findings, url);
  let score = 100;
  const counts: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  for (const f of findings) {
    if (f.state === "fail") score -= SEVERITY_WEIGHT[f.severity];
    else if (f.state === "warn") score -= Math.round(SEVERITY_WEIGHT[f.severity] / 2);
    if (f.state === "fail" || f.state === "warn") counts[f.severity]++;
  }
  score = Math.max(0, Math.min(100, score));
  findings.sort((a, b) => ORDRE.indexOf(a.severity) - ORDRE.indexOf(b.severity) || (a.state === "fail" ? -1 : 1));
  const grade = capGrade(lettre(score), findings);
  const scores = categoryScores(findings);
  return {
    score,
    grade,
    compte: { counts, passed: findings.filter((f) => f.state === "pass").length, total: findings.length },
    synthese: { categoryScores: scores, quickWins: quickWins(findings), summary: executiveSummary(grade, score, findings, scores), checks: findings.length },
  };
}
