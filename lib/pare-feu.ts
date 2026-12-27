/**
 * Moteur de simulation de pare-feu, pédagogique et pur (aucun effet de bord).
 *
 * Modèle volontairement simplifié pour l'apprentissage : une règle filtre par
 * protocole, port et zone source (Internet ou réseau local). Les règles sont
 * ordonnées ; la PREMIÈRE qui correspond décide du sort du paquet. Si aucune ne
 * correspond, la politique par défaut s'applique — sur un vrai pare-feu, elle
 * doit bloquer (« tout ce qui n'est pas explicitement autorisé est interdit »).
 */

export type Protocole = "TCP" | "UDP" | "tous";
export type Zone = "internet" | "lan" | "tous";
export type Action = "autoriser" | "bloquer";

export type Regle = {
  id: string;
  action: Action;
  protocole: Protocole;
  /** Port TCP/UDP visé, ou "tous" pour n'importe lequel. */
  port: number | "tous";
  zoneSource: Zone;
};

export type Paquet = {
  id: string;
  description: string;
  protocole: Exclude<Protocole, "tous">;
  port: number;
  zoneSource: Exclude<Zone, "tous">;
  /** Verdict attendu dans le scénario guidé. */
  attendu: Action;
};

export type Verdict = {
  action: Action;
  /** Index (0-based) de la règle qui a décidé, ou null si politique par défaut. */
  regleIndex: number | null;
};

/** Vrai si la règle s'applique au paquet (protocole, port et zone compatibles). */
export function regleCorrespond(regle: Regle, paquet: Paquet): boolean {
  const protoOk = regle.protocole === "tous" || regle.protocole === paquet.protocole;
  const portOk = regle.port === "tous" || regle.port === paquet.port;
  const zoneOk = regle.zoneSource === "tous" || regle.zoneSource === paquet.zoneSource;
  return protoOk && portOk && zoneOk;
}

/**
 * Évalue un paquet contre une liste de règles ordonnées : la première règle qui
 * correspond l'emporte. Aucune correspondance → politique par défaut.
 */
export function evaluer(regles: Regle[], paquet: Paquet, politiqueDefaut: Action): Verdict {
  for (let i = 0; i < regles.length; i++) {
    if (regleCorrespond(regles[i], paquet)) {
      return { action: regles[i].action, regleIndex: i };
    }
  }
  return { action: politiqueDefaut, regleIndex: null };
}

/** Compte les paquets dont le verdict correspond au résultat attendu. */
export function compterReussites(
  regles: Regle[],
  paquets: Paquet[],
  politiqueDefaut: Action,
): number {
  return paquets.filter((p) => evaluer(regles, p, politiqueDefaut).action === p.attendu).length;
}

/** Scénario guidé livré avec l'outil : objectif, paquets de test et exemple de règles. */
export const SCENARIO = {
  objectif:
    "Autoriser le site web (ports 80 et 443) depuis Internet, réserver l'administration (SSH 22 et RDP 3389) au réseau local, et bloquer tout le reste.",
  politiqueDefaut: "bloquer" as Action,
  paquets: [
    { id: "p1", description: "Visite du site en HTTP", protocole: "TCP", port: 80, zoneSource: "internet", attendu: "autoriser" },
    { id: "p2", description: "Visite du site en HTTPS", protocole: "TCP", port: 443, zoneSource: "internet", attendu: "autoriser" },
    { id: "p3", description: "Connexion SSH depuis Internet", protocole: "TCP", port: 22, zoneSource: "internet", attendu: "bloquer" },
    { id: "p4", description: "Connexion SSH depuis le bureau (LAN)", protocole: "TCP", port: 22, zoneSource: "lan", attendu: "autoriser" },
    { id: "p5", description: "Bureau à distance (RDP) depuis Internet", protocole: "TCP", port: 3389, zoneSource: "internet", attendu: "bloquer" },
    { id: "p6", description: "Accès base de données depuis Internet", protocole: "TCP", port: 3306, zoneSource: "internet", attendu: "bloquer" },
    { id: "p7", description: "Bureau à distance (RDP) depuis le LAN", protocole: "TCP", port: 3389, zoneSource: "lan", attendu: "autoriser" },
  ] satisfies Paquet[],
  /** Un jeu de règles qui résout le scénario, proposé via « Charger l'exemple ». */
  exempleRegles: [
    { id: "r1", action: "autoriser", protocole: "TCP", port: 80, zoneSource: "internet" },
    { id: "r2", action: "autoriser", protocole: "TCP", port: 443, zoneSource: "internet" },
    { id: "r3", action: "autoriser", protocole: "TCP", port: 22, zoneSource: "lan" },
    { id: "r4", action: "autoriser", protocole: "TCP", port: 3389, zoneSource: "lan" },
  ] satisfies Regle[],
};

/** Ports proposés dans le constructeur de règles (valeurs standard). */
export const PORTS_COURANTS: { valeur: number | "tous"; label: string }[] = [
  { valeur: "tous", label: "Tous les ports" },
  { valeur: 80, label: "80 — HTTP" },
  { valeur: 443, label: "443 — HTTPS" },
  { valeur: 22, label: "22 — SSH" },
  { valeur: 3389, label: "3389 — RDP" },
  { valeur: 3306, label: "3306 — MySQL" },
  { valeur: 25, label: "25 — SMTP" },
  { valeur: 53, label: "53 — DNS" },
];
