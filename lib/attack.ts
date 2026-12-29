/**
 * Matrice MITRE ATT&CK Enterprise, version curée et francisée. Module pur.
 * Les 14 tactiques dans l'ordre de la chaîne d'attaque, avec quelques techniques
 * notables par tactique. Chaque technique porte son identifiant ATT&CK réel, une
 * explication courte et la contre-mesure défensive associée.
 * Source des identifiants : attack.mitre.org (ATT&CK Enterprise).
 */

export type Technique = {
  /** Identifiant ATT&CK, ex. T1566. */
  id: string;
  nom: string;
  /** Ce que fait l'attaquant, en une phrase. */
  description: string;
  /** Comment s'en protéger ou la détecter. */
  defense: string;
};

export type Tactique = {
  /** Identifiant ATT&CK, ex. TA0001. */
  id: string;
  nom: string;
  /** Le but que poursuit l'attaquant à cette étape. */
  objectif: string;
  techniques: Technique[];
};

export const TACTIQUES: Tactique[] = [
  {
    id: "TA0043",
    nom: "Reconnaissance",
    objectif: "Récolter des informations sur la cible avant d'attaquer.",
    techniques: [
      {
        id: "T1595",
        nom: "Scan actif",
        description: "L'attaquant sonde vos adresses IP et vos ports pour cartographier ce qui est exposé.",
        defense: "Réduisez la surface exposée, fermez les ports inutiles et surveillez les scans dans les journaux du pare-feu.",
      },
      {
        id: "T1589",
        nom: "Collecte d'identités",
        description: "Récupération d'adresses e-mail, de noms et de postes, souvent via les réseaux sociaux et les fuites.",
        defense: "Limitez les informations publiques sensibles et sensibilisez les équipes au phishing ciblé.",
      },
      {
        id: "T1598",
        nom: "Hameçonnage de renseignement",
        description: "Faux messages destinés à soutirer des informations plutôt qu'un accès immédiat.",
        defense: "Formez les utilisateurs, et vérifiez toute demande inhabituelle par un second canal.",
      },
    ],
  },
  {
    id: "TA0042",
    nom: "Développement de ressources",
    objectif: "Mettre en place l'infrastructure et les moyens de l'attaque.",
    techniques: [
      {
        id: "T1583",
        nom: "Acquisition d'infrastructure",
        description: "Achat ou location de serveurs, de domaines et de comptes pour héberger l'attaque.",
        defense: "Bloquez les domaines récemment enregistrés et surveillez les domaines proches du vôtre (typosquatting).",
      },
      {
        id: "T1586",
        nom: "Compromission de comptes",
        description: "Reprise de comptes existants (e-mail, réseaux sociaux) pour gagner en crédibilité.",
        defense: "Activez l'authentification à deux facteurs partout et surveillez les connexions anormales.",
      },
      {
        id: "T1588",
        nom: "Obtention de capacités",
        description: "Récupération d'exploits, de maliciels ou de certificats volés prêts à l'emploi.",
        defense: "Maintenez les systèmes à jour pour neutraliser les exploits connus.",
      },
    ],
  },
  {
    id: "TA0001",
    nom: "Accès initial",
    objectif: "Entrer dans le système d'information pour la première fois.",
    techniques: [
      {
        id: "T1566",
        nom: "Hameçonnage",
        description: "E-mail ou message piégé poussant la victime à ouvrir une pièce jointe ou un lien malveillant.",
        defense: "Filtrage des e-mails, bannière « expéditeur externe », et sensibilisation régulière.",
      },
      {
        id: "T1190",
        nom: "Exploitation d'une application exposée",
        description: "Attaque d'une faille sur un site, une API ou un VPN accessible depuis Internet.",
        defense: "Mises à jour rapides, pare-feu applicatif (WAF) et scans réguliers — exactement ce que fait Sentinel.",
      },
      {
        id: "T1078",
        nom: "Comptes valides",
        description: "Connexion avec des identifiants volés ou par défaut, sans rien exploiter.",
        defense: "Double authentification, suppression des comptes inactifs et détection des connexions improbables.",
      },
    ],
  },
  {
    id: "TA0002",
    nom: "Exécution",
    objectif: "Faire tourner du code malveillant sur la machine.",
    techniques: [
      {
        id: "T1059",
        nom: "Interpréteur de commandes",
        description: "Usage de PowerShell, Bash ou autres scripts pour exécuter les actions de l'attaquant.",
        defense: "Journalisez PowerShell, restreignez les scripts et appliquez la liste blanche d'applications.",
      },
      {
        id: "T1204",
        nom: "Exécution par l'utilisateur",
        description: "La victime ouvre elle-même un fichier ou active une macro piégée.",
        defense: "Désactivez les macros par défaut et ouvrez les pièces jointes dans un bac à sable.",
      },
      {
        id: "T1053",
        nom: "Tâche planifiée",
        description: "Création d'une tâche programmée pour lancer le code à intervalle régulier.",
        defense: "Surveillez la création de tâches planifiées et de services.",
      },
    ],
  },
  {
    id: "TA0003",
    nom: "Persistance",
    objectif: "Garder l'accès même après un redémarrage ou un changement de mot de passe.",
    techniques: [
      {
        id: "T1547",
        nom: "Démarrage automatique",
        description: "Inscription du maliciel dans les clés de démarrage pour qu'il se relance à chaque ouverture de session.",
        defense: "Surveillez les points de démarrage (registre, services, tâches) et comparez à une référence.",
      },
      {
        id: "T1136",
        nom: "Création de compte",
        description: "Ajout d'un nouveau compte, parfois administrateur, pour revenir plus tard.",
        defense: "Alertez sur toute création de compte et revoyez régulièrement les comptes privilégiés.",
      },
      {
        id: "T1505",
        nom: "Composant serveur (web shell)",
        description: "Dépôt d'un web shell sur un serveur web pour le contrôler à distance.",
        defense: "Contrôlez l'intégrité des fichiers du site et surveillez les fichiers inattendus — Sentinel repère ce type d'anomalie.",
      },
    ],
  },
  {
    id: "TA0004",
    nom: "Élévation de privilèges",
    objectif: "Obtenir des droits plus élevés, idéalement administrateur.",
    techniques: [
      {
        id: "T1068",
        nom: "Exploitation pour élévation",
        description: "Usage d'une faille locale pour passer d'un compte limité à un compte privilégié.",
        defense: "Appliquez les correctifs de sécurité et le principe du moindre privilège.",
      },
      {
        id: "T1548",
        nom: "Contournement du contrôle d'élévation",
        description: "Abus des mécanismes légitimes (UAC, sudo) pour grimper en droits.",
        defense: "Durcissez la configuration d'UAC/sudo et journalisez les élévations.",
      },
      {
        id: "T1055",
        nom: "Injection de processus",
        description: "Insertion de code dans un processus légitime pour hériter de ses droits et se cacher.",
        defense: "Un EDR moderne détecte les injections ; surveillez les comportements anormaux des processus.",
      },
    ],
  },
  {
    id: "TA0005",
    nom: "Évasion de défense",
    objectif: "Passer inaperçu et échapper aux outils de sécurité.",
    techniques: [
      {
        id: "T1070",
        nom: "Effacement de traces",
        description: "Suppression des journaux et de l'historique pour masquer les actions menées.",
        defense: "Centralisez les journaux hors de la machine (puits de logs) pour qu'ils ne soient pas effaçables localement.",
      },
      {
        id: "T1027",
        nom: "Fichiers obfusqués",
        description: "Code chiffré ou encodé pour échapper à l'analyse par signatures.",
        defense: "Analyse comportementale plutôt que par signatures, et bac à sable à l'ouverture.",
      },
      {
        id: "T1562",
        nom: "Désactivation des défenses",
        description: "Arrêt de l'antivirus, du pare-feu ou de la journalisation.",
        defense: "Protégez la désinstallation par mot de passe et alertez quand un service de sécurité s'arrête.",
      },
    ],
  },
  {
    id: "TA0006",
    nom: "Accès aux identifiants",
    objectif: "Voler des mots de passe et des jetons d'authentification.",
    techniques: [
      {
        id: "T1110",
        nom: "Force brute",
        description: "Essai massif de mots de passe jusqu'à trouver le bon.",
        defense: "Verrouillage après plusieurs échecs, mots de passe longs et double authentification.",
      },
      {
        id: "T1555",
        nom: "Vol dans les gestionnaires",
        description: "Extraction des mots de passe stockés dans le navigateur ou un gestionnaire.",
        defense: "Chiffrez les coffres, exigez une phrase maîtresse forte et limitez l'accès local.",
      },
      {
        id: "T1003",
        nom: "Extraction d'identifiants système",
        description: "Récupération des empreintes de mots de passe depuis la mémoire ou la base de comptes (ex. LSASS).",
        defense: "Activez les protections mémoire (Credential Guard) et limitez les droits d'administration.",
      },
    ],
  },
  {
    id: "TA0007",
    nom: "Découverte",
    objectif: "Comprendre l'environnement une fois à l'intérieur.",
    techniques: [
      {
        id: "T1082",
        nom: "Découverte du système",
        description: "Collecte d'informations sur la machine : version, logiciels, configuration.",
        defense: "Détectez les rafales de commandes de reconnaissance inhabituelles.",
      },
      {
        id: "T1083",
        nom: "Découverte des fichiers",
        description: "Exploration des dossiers à la recherche de données intéressantes.",
        defense: "Surveillez les accès massifs aux fichiers et chiffrez les données sensibles.",
      },
      {
        id: "T1018",
        nom: "Découverte des machines distantes",
        description: "Cartographie des autres machines du réseau pour préparer le rebond.",
        defense: "Segmentez le réseau pour limiter ce qu'une machine compromise peut voir.",
      },
    ],
  },
  {
    id: "TA0008",
    nom: "Mouvement latéral",
    objectif: "Se déplacer de machine en machine dans le réseau.",
    techniques: [
      {
        id: "T1021",
        nom: "Services distants",
        description: "Usage de RDP, SSH ou SMB avec des identifiants volés pour atteindre d'autres machines.",
        defense: "Segmentation réseau, double authentification sur l'accès distant et surveillance des connexions internes.",
      },
      {
        id: "T1550",
        nom: "Jeton d'authentification alternatif",
        description: "Réutilisation d'un jeton ou d'une empreinte (pass-the-hash, pass-the-ticket) sans le mot de passe.",
        defense: "Renouvelez les jetons, limitez leur durée et isolez les comptes à privilèges.",
      },
      {
        id: "T1534",
        nom: "Hameçonnage interne",
        description: "Depuis un compte compromis, envoi de messages piégés à des collègues de confiance.",
        defense: "Appliquez les mêmes filtres aux e-mails internes et alertez sur les envois de masse soudains.",
      },
    ],
  },
  {
    id: "TA0009",
    nom: "Collecte",
    objectif: "Rassembler les données ciblées avant de les sortir.",
    techniques: [
      {
        id: "T1005",
        nom: "Données locales",
        description: "Copie des fichiers sensibles présents sur la machine compromise.",
        defense: "Classez et chiffrez les données sensibles, et limitez qui peut y accéder.",
      },
      {
        id: "T1114",
        nom: "Collecte d'e-mails",
        description: "Extraction des boîtes mail à la recherche d'informations et de pièces jointes.",
        defense: "Chiffrez les boîtes, surveillez les règles de transfert créées et les exports de masse.",
      },
      {
        id: "T1056",
        nom: "Capture de saisie",
        description: "Enregistreur de frappe ou capture d'écran pour récolter mots de passe et données.",
        defense: "Un EDR détecte les enregistreurs de frappe ; la double authentification limite leur intérêt.",
      },
    ],
  },
  {
    id: "TA0011",
    nom: "Commande et contrôle",
    objectif: "Piloter les machines compromises à distance.",
    techniques: [
      {
        id: "T1071",
        nom: "Protocole applicatif",
        description: "Communication cachée dans du trafic banal (HTTP, DNS) pour passer les pare-feu.",
        defense: "Inspectez le trafic sortant et repérez les flux réguliers vers des destinations inconnues.",
      },
      {
        id: "T1573",
        nom: "Canal chiffré",
        description: "Chiffrement des échanges avec le serveur de contrôle pour échapper à l'analyse.",
        defense: "Analyse des métadonnées (volume, fréquence, destination) plutôt que du contenu.",
      },
      {
        id: "T1105",
        nom: "Transfert d'outils",
        description: "Téléchargement d'outils supplémentaires sur la machine une fois l'accès obtenu.",
        defense: "Bloquez les téléchargements depuis des sources inconnues et surveillez les nouveaux exécutables.",
      },
    ],
  },
  {
    id: "TA0010",
    nom: "Exfiltration",
    objectif: "Sortir les données volées du réseau.",
    techniques: [
      {
        id: "T1041",
        nom: "Exfiltration par le canal de contrôle",
        description: "Les données partent par le même canal que les commandes de l'attaquant.",
        defense: "Surveillez les volumes sortants anormaux et plafonnez les débits par poste.",
      },
      {
        id: "T1048",
        nom: "Exfiltration par protocole alternatif",
        description: "Usage d'un autre protocole (DNS, FTP) pour contourner la surveillance du canal principal.",
        defense: "Contrôlez les protocoles autorisés en sortie et inspectez les requêtes DNS volumineuses.",
      },
      {
        id: "T1567",
        nom: "Exfiltration via un service web",
        description: "Envoi des données vers un service légitime (stockage cloud, dépôt de code) pour se fondre dans le trafic.",
        defense: "Restreignez les services cloud autorisés et surveillez les envois vers des comptes externes.",
      },
    ],
  },
  {
    id: "TA0040",
    nom: "Impact",
    objectif: "Détruire, chiffrer ou perturber pour nuire ou extorquer.",
    techniques: [
      {
        id: "T1486",
        nom: "Chiffrement pour rançon",
        description: "Rançongiciel qui chiffre les fichiers et réclame un paiement pour la clé.",
        defense: "Sauvegardes hors ligne testées régulièrement — la seule parade fiable à la rançon.",
      },
      {
        id: "T1490",
        nom: "Blocage de la restauration",
        description: "Suppression des sauvegardes et des points de restauration pour empêcher le retour en arrière.",
        defense: "Isolez les sauvegardes (immuables, hors ligne) hors de portée des comptes du réseau.",
      },
      {
        id: "T1498",
        nom: "Déni de service réseau",
        description: "Saturation des serveurs pour rendre le service indisponible.",
        defense: "Protection anti-DDoS en amont (ex. via l'hébergeur ou un CDN) et plan de continuité.",
      },
    ],
  },
];

/** Nombre total de techniques répertoriées, toutes tactiques confondues. */
export const compterTechniques = () =>
  TACTIQUES.reduce((total, t) => total + t.techniques.length, 0);

/**
 * Filtre les tactiques et leurs techniques selon une recherche libre.
 * La recherche porte sur le nom de tactique, le nom de technique, l'identifiant
 * et la description. Une tactique n'est conservée que si au moins une de ses
 * techniques correspond (ou si son propre nom correspond).
 */
export function chercherTactiques(tactiques: Tactique[], recherche: string): Tactique[] {
  const q = recherche.trim().toLowerCase();
  if (!q) return tactiques;

  return tactiques
    .map((tactique) => {
      const tactiqueMatch =
        tactique.nom.toLowerCase().includes(q) || tactique.id.toLowerCase().includes(q);
      const techniques = tactique.techniques.filter(
        (tech) =>
          tech.nom.toLowerCase().includes(q) ||
          tech.id.toLowerCase().includes(q) ||
          tech.description.toLowerCase().includes(q),
      );
      if (tactiqueMatch) return tactique;
      if (techniques.length > 0) return { ...tactique, techniques };
      return null;
    })
    .filter((t): t is Tactique => t !== null);
}
