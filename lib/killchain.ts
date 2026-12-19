/**
 * Taxonomie de la kill-chain Red Team et roster d'agents spécialistes.
 *
 * Reprend la structure d'un engagement offensif réaliste de Decepticon
 * (BitterSecurity/Decepticon, Apache-2.0, voir NOTICE) — reconnaissance, recherche de
 * vulnérabilités, exploitation, post-exploitation, mouvement latéral, C2, analyse — et son
 * roster d'agents organisés par phase. Données de référence : elles décrivent la méthode,
 * elles ne créent aucun constat.
 *
 * Réutilisé par la vitrine (components/KillChain.tsx) et, à terme, par le classement des
 * findings dans la console (voir docs/DECEPTICON-INTEGRATION.md, ticket A2).
 */

export type PhaseKillChain = {
  /** Identifiant stable (slug), utilisé comme clé et pour le classement des findings. */
  id: string;
  /** Numéro d'ordre affiché ("01" … "07"). */
  numero: string;
  /** Nom court de la phase. */
  nom: string;
  /** Ce que fait l'équipe d'agents pendant cette phase. */
  objectif: string;
  /** Agents de la phase (rôles, pas des conteneurs). */
  agents: string[];
};

export const KILL_CHAIN: PhaseKillChain[] = [
  {
    id: "reconnaissance",
    numero: "01",
    nom: "Reconnaissance",
    objectif:
      "Cartographier la surface d'attaque : domaines et sous-domaines, services exposés, " +
      "technologies, points d'entrée et formulaires — comme le ferait un attaquant avant de frapper.",
    agents: ["Orchestrateur", "Reconnaissance"],
  },
  {
    id: "recherche-vulnerabilites",
    numero: "02",
    nom: "Recherche de vulnérabilités",
    objectif:
      "Identifier les faiblesses atteignables à partir de la surface cartographiée : " +
      "mauvaises configurations, CVE connues, logique applicative fragile, secrets exposés.",
    agents: ["Recherche de vulnérabilités", "Analyste"],
  },
  {
    id: "exploitation",
    numero: "03",
    nom: "Exploitation",
    objectif:
      "Prouver chaque faille par une exploitation réelle et un PoC reproductible — jamais " +
      "une alerte spéculative. Chaque constat porte un score CVSS et sa classification OWASP.",
    agents: ["Exploitation"],
  },
  {
    id: "post-exploitation",
    numero: "04",
    nom: "Post-exploitation",
    objectif:
      "Mesurer l'impact réel une fois l'accès obtenu : escalade de privilèges, accès aux " +
      "données sensibles, persistance — pour chiffrer ce qu'un attaquant obtiendrait vraiment.",
    agents: ["Post-exploitation", "Active Directory", "Cloud"],
  },
  {
    id: "mouvement-lateral",
    numero: "05",
    nom: "Mouvement latéral",
    objectif:
      "Enchaîner les vulnérabilités et pivoter d'un composant à l'autre pour reconstituer " +
      "la chaîne d'attaque complète, de l'entrée initiale à l'objectif.",
    agents: ["Post-exploitation", "Active Directory"],
  },
  {
    id: "commande-controle",
    numero: "06",
    nom: "Commande & contrôle",
    objectif:
      "Reproduire le canal de contrôle d'un adversaire dans un bac à sable isolé, pour " +
      "démontrer ce qui resterait invisible à une défense mal instrumentée.",
    agents: ["Orchestrateur", "Post-exploitation"],
  },
  {
    id: "analyse-rapport",
    numero: "07",
    nom: "Analyse & rapport",
    objectif:
      "Relecture contradictoire des constats, audit de périmètre des preuves et registre de " +
      "couverture, puis rapport professionnel : impact, remédiation priorisée et rejeu de vérification.",
    agents: ["Analyste"],
  },
];

/** Correspondance catégorie OWASP Top 10 → phase de la kill-chain (préfixe « A01 »… « A10 »). */
const PHASE_PAR_OWASP: Record<string, string> = {
  A01: "exploitation", // Contrôle d'accès défaillant (IDOR, élévation)
  A02: "recherche-vulnerabilites", // Défaillances cryptographiques
  A03: "exploitation", // Injection
  A04: "recherche-vulnerabilites", // Conception non sécurisée
  A05: "reconnaissance", // Mauvaise configuration
  A06: "recherche-vulnerabilites", // Composants vulnérables / obsolètes
  A07: "exploitation", // Défaillances d'authentification
  A08: "recherche-vulnerabilites", // Intégrité logicielle et des données
  A09: "reconnaissance", // Défauts de journalisation / supervision
  A10: "exploitation", // SSRF
};

export type FindingPourPhase = {
  /** Code OWASP du constat, ex. "A03:2021" ou "A03". */
  owasp?: string | null;
  cwe?: string | null;
  title?: string | null;
  category?: string | null;
  /** Nature du constat telle que normalisée par le rapport. */
  nature?: "exploitation" | "configuration" | null;
};

/**
 * Déduit la phase de la kill-chain d'un constat, sans nouvelle donnée en base : on s'appuie
 * sur la catégorie OWASP, la nature et des indices dans l'intitulé. Heuristique assumée —
 * les constats web se concentrent sur les phases 01→04 ; les phases plus tardives
 * (post-exploitation, mouvement latéral) n'apparaissent que si un constat les signale.
 * Renvoie toujours un id présent dans KILL_CHAIN.
 */
export function phasePourFinding(f: FindingPourPhase): string {
  const texte = `${f.title ?? ""} ${f.category ?? ""}`.toLowerCase();
  if (/(escalade|privil[eè]g|exfiltr|post[- ]exploit|persistan)/.test(texte)) return "post-exploitation";
  if (/(mouvement lat[eé]ral|lat[eé]ral|pivot)/.test(texte)) return "mouvement-lateral";
  const code = (f.owasp ?? "").trim().slice(0, 3).toUpperCase();
  if (code in PHASE_PAR_OWASP) return PHASE_PAR_OWASP[code];
  if (f.nature === "configuration") return "reconnaissance";
  return "recherche-vulnerabilites";
}

/**
 * Regroupe des éléments par phase de kill-chain, dans l'ordre des phases, en ne gardant que
 * les phases non vides. `phaseDe` renvoie l'id de phase d'un élément (voir phasePourFinding).
 */
export function grouperParPhase<T>(
  items: readonly T[],
  phaseDe: (item: T) => string
): { phase: PhaseKillChain; items: T[] }[] {
  return KILL_CHAIN.map((phase) => ({
    phase,
    items: items.filter((it) => phaseDe(it) === phase.id),
  })).filter((g) => g.items.length > 0);
}

export type AgentSpecialiste = {
  id: string;
  nom: string;
  domaine: string;
};

/**
 * Agents spécialistes mobilisés selon la cible, au-delà des phases génériques.
 * Reflètent les « Domain Specialists » de Decepticon (AD, Cloud, Smart Contracts, Reversing, Analyste).
 */
export const AGENTS_SPECIALISTES: AgentSpecialiste[] = [
  { id: "active-directory", nom: "Active Directory", domaine: "Environnements Windows / AD : relais, Kerberos, chemins d'escalade." },
  { id: "cloud", nom: "Cloud", domaine: "AWS / Azure / GCP : IAM, buckets, métadonnées, mauvaises configurations." },
  { id: "smart-contracts", nom: "Smart Contracts", domaine: "Web3 / EVM : réentrance, contrôle d'accès, logique économique." },
  { id: "reversing", nom: "Reversing", domaine: "Analyse de binaires, preuves issues du code machine." },
  { id: "analyste", nom: "Analyste", domaine: "Triage, relecture contradictoire, qualité des constats et du rapport." },
];
