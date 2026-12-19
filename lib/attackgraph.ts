/**
 * Chaîne d'attaque — reconstitue le cheminement de l'engagement à partir des constats,
 * en les replaçant dans la kill-chain (lib/killchain.ts). Remplace le graphe Neo4j de
 * Decepticon par un modèle léger, sans base de graphe : les constats sont groupés par phase,
 * et chaque phase non vide est reliée à la suivante (progression de l'attaque).
 *
 * Module pur, sans dépendance serveur (utilisable côté client, rapport).
 * Voir docs/DECEPTICON-INTEGRATION.md (ticket A5).
 */

import { KILL_CHAIN, phasePourFinding, type FindingPourPhase } from "./killchain";

export type ConstatGraphe = FindingPourPhase & {
  id: string;
  titre: string;
  severite?: string | null;
};

export type NoeudChaine = {
  phaseId: string;
  numero: string;
  nom: string;
  constats: { id: string; titre: string; severite: string }[];
};

export type ChaineAttaque = {
  /** Phases non vides, dans l'ordre de la kill-chain. */
  noeuds: NoeudChaine[];
  /** Arêtes reliant chaque phase non vide à la suivante (phaseId → phaseId). */
  aretes: { de: string; vers: string }[];
};

/**
 * Construit la chaîne d'attaque : un nœud par phase de la kill-chain qui porte au moins un
 * constat, relié au nœud de la phase non vide suivante. Une chaîne vide (aucun constat)
 * renvoie des listes vides — le rendu dégrade proprement.
 */
export function construireChaine(constats: ConstatGraphe[]): ChaineAttaque {
  const noeuds: NoeudChaine[] = [];
  for (const phase of KILL_CHAIN) {
    const dedans = constats
      .filter((c) => phasePourFinding(c) === phase.id)
      .map((c) => ({ id: c.id, titre: c.titre, severite: (c.severite || "info").toLowerCase() }));
    if (dedans.length) {
      noeuds.push({ phaseId: phase.id, numero: phase.numero, nom: phase.nom, constats: dedans });
    }
  }
  const aretes = noeuds.slice(1).map((n, i) => ({ de: noeuds[i].phaseId, vers: n.phaseId }));
  return { noeuds, aretes };
}
