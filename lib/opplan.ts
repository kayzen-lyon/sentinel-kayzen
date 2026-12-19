/**
 * OPPLAN — plan d'opération d'un engagement (Plan mode de Decepticon, adapté).
 *
 * Décrit ce que l'engagement se propose de faire AVANT exécution : objectif, périmètre,
 * phases de la kill-chain visées et critères de succès. Dérivé des données déjà portées par
 * le job (playbook, mode, hôte) — aucune donnée nouvelle en base. Module pur, sans dépendance
 * serveur : utilisable côté client (rapport). Voir docs/DECEPTICON-INTEGRATION.md (ticket A4).
 */

import { KILL_CHAIN } from "./killchain";

export type Opplan = {
  objectif: string;
  perimetre: string[];
  horsPerimetre: string[];
  /** Phases de la kill-chain visées, dans l'ordre. */
  phases: { id: string; numero: string; nom: string; objectif: string }[];
  criteresSucces: string[];
};

/** Objectif par défaut selon le mode, quand aucun playbook n'est précisé. */
const OBJECTIF_MODE: Record<string, string> = {
  deep: "Engagement approfondi : cartographie large de la surface, exploitation et chaînage des vulnérabilités à fort impact.",
  standard: "Engagement standard : exploitation prouvée des vulnérabilités applicatives courantes (OWASP Top 10).",
};

/**
 * Construit l'OPPLAN d'un job. `objectifPlaybook` est la description du playbook choisi
 * (lib/playbooks.ts) quand il y en a un ; sinon on retombe sur l'objectif du mode.
 * `mode` étant « standard » par défaut, une valeur inconnue est traitée comme telle.
 */
export function construireOpplan(input: {
  hote: string;
  mode: string;
  objectifPlaybook?: string | null;
  horsPerimetre?: string[];
}): Opplan {
  const objectif =
    input.objectifPlaybook?.trim() || OBJECTIF_MODE[input.mode] || OBJECTIF_MODE.standard;
  return {
    objectif,
    perimetre: [input.hote],
    horsPerimetre: input.horsPerimetre ?? [],
    phases: KILL_CHAIN.map((p) => ({ id: p.id, numero: p.numero, nom: p.nom, objectif: p.objectif })),
    criteresSucces: [
      "Chaque vulnérabilité est prouvée par un PoC reproductible (jamais une alerte spéculative).",
      "Chaque constat porte un score CVSS et sa classification OWASP.",
      "L'impact réel est démontré (données atteignables, privilèges obtenus).",
      "Un plan de remédiation priorisé accompagne le rapport.",
    ],
  };
}
