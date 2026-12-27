/**
 * Référence des ports et protocoles réseau à connaître, avec le remplacement sécurisé
 * de chaque protocole en clair. Module pur (aucune dépendance), utilisable côté client
 * comme côté serveur, et testé dans tests/outils.test.ts.
 *
 * Numéros de ports : valeurs standard de l'IANA (Service Name and Transport Protocol
 * Port Number Registry). Aucun chiffre inventé.
 */

export type Transport = "TCP" | "UDP";

export type PortEntry = {
  /** Numéro de port, ou plage (ex. « 137-139 »). */
  port: string;
  /** Transports concernés. */
  transport: Transport[];
  /** Sigle ou nom court du protocole. */
  protocol: string;
  /** À quoi il sert, en une ligne. */
  usage: string;
  /**
   * Chiffrement : `clair` = données en clair (à éviter sur un réseau non maîtrisé),
   * `securise` = chiffré par conception, `variable` = dépend de la configuration.
   */
  chiffrement: "clair" | "securise" | "variable";
  /** Remplacement chiffré recommandé, pour les protocoles en clair. */
  remplacement?: string;
};

/** Ports et protocoles les plus demandés en audit et en certification (Security+, CySA+). */
export const PORTS: PortEntry[] = [
  { port: "20-21", transport: ["TCP"], protocol: "FTP", usage: "Transfert de fichiers", chiffrement: "clair", remplacement: "SFTP (22) ou FTPS (990)" },
  { port: "22", transport: ["TCP"], protocol: "SSH / SFTP / SCP", usage: "Administration à distance et transfert de fichiers chiffrés", chiffrement: "securise" },
  { port: "23", transport: ["TCP"], protocol: "Telnet", usage: "Console distante", chiffrement: "clair", remplacement: "SSH (22)" },
  { port: "25", transport: ["TCP"], protocol: "SMTP", usage: "Envoi d'e-mails entre serveurs", chiffrement: "variable", remplacement: "SMTP+STARTTLS, ou SMTPS (465)" },
  { port: "53", transport: ["TCP", "UDP"], protocol: "DNS", usage: "Résolution des noms de domaine", chiffrement: "clair", remplacement: "DNS over TLS (853) ou DNS over HTTPS (443)" },
  { port: "67-68", transport: ["UDP"], protocol: "DHCP", usage: "Attribution automatique des adresses IP", chiffrement: "clair", remplacement: "Pas de variante chiffrée : activer le DHCP snooping sur les commutateurs" },
  { port: "69", transport: ["UDP"], protocol: "TFTP", usage: "Transfert de fichiers simplifié", chiffrement: "clair", remplacement: "SFTP (22)" },
  { port: "80", transport: ["TCP"], protocol: "HTTP", usage: "Web en clair", chiffrement: "clair", remplacement: "HTTPS (443)" },
  { port: "110", transport: ["TCP"], protocol: "POP3", usage: "Relève d'e-mails", chiffrement: "clair", remplacement: "POP3S (995)" },
  { port: "123", transport: ["UDP"], protocol: "NTP", usage: "Synchronisation de l'heure", chiffrement: "variable" },
  { port: "137-139", transport: ["TCP", "UDP"], protocol: "NetBIOS", usage: "Partage de fichiers Windows hérité", chiffrement: "clair", remplacement: "SMB 3 chiffré (445)" },
  { port: "143", transport: ["TCP"], protocol: "IMAP", usage: "Consultation d'e-mails sur le serveur", chiffrement: "clair", remplacement: "IMAPS (993)" },
  { port: "161-162", transport: ["UDP"], protocol: "SNMP", usage: "Supervision d'équipements réseau", chiffrement: "clair", remplacement: "SNMPv3 (authentifié et chiffré)" },
  { port: "389", transport: ["TCP", "UDP"], protocol: "LDAP", usage: "Annuaire (comptes, groupes)", chiffrement: "clair", remplacement: "LDAPS (636)" },
  { port: "443", transport: ["TCP"], protocol: "HTTPS", usage: "Web chiffré par TLS", chiffrement: "securise" },
  { port: "445", transport: ["TCP"], protocol: "SMB", usage: "Partage de fichiers Windows", chiffrement: "variable", remplacement: "SMB 3 avec chiffrement activé" },
  { port: "465 / 587", transport: ["TCP"], protocol: "SMTPS / Submission", usage: "Envoi d'e-mails chiffré par le client", chiffrement: "securise" },
  { port: "500", transport: ["UDP"], protocol: "IKE (IPsec)", usage: "Négociation de tunnels VPN IPsec", chiffrement: "securise" },
  { port: "636", transport: ["TCP"], protocol: "LDAPS", usage: "Annuaire chiffré par TLS", chiffrement: "securise" },
  { port: "993", transport: ["TCP"], protocol: "IMAPS", usage: "IMAP chiffré par TLS", chiffrement: "securise" },
  { port: "995", transport: ["TCP"], protocol: "POP3S", usage: "POP3 chiffré par TLS", chiffrement: "securise" },
  { port: "1433", transport: ["TCP"], protocol: "Microsoft SQL Server", usage: "Base de données SQL Server", chiffrement: "variable" },
  { port: "1521", transport: ["TCP"], protocol: "Oracle DB", usage: "Base de données Oracle", chiffrement: "variable" },
  { port: "3306", transport: ["TCP"], protocol: "MySQL / MariaDB", usage: "Base de données MySQL", chiffrement: "variable" },
  { port: "3389", transport: ["TCP"], protocol: "RDP", usage: "Bureau à distance Windows", chiffrement: "variable", remplacement: "RDP via VPN ou passerelle, jamais exposé directement" },
  { port: "5432", transport: ["TCP"], protocol: "PostgreSQL", usage: "Base de données PostgreSQL", chiffrement: "variable" },
  { port: "5900", transport: ["TCP"], protocol: "VNC", usage: "Bureau à distance", chiffrement: "clair", remplacement: "VNC via tunnel SSH, ou VPN" },
  { port: "6379", transport: ["TCP"], protocol: "Redis", usage: "Cache / base clé-valeur", chiffrement: "variable", remplacement: "TLS activé + jamais exposé publiquement" },
  { port: "8080", transport: ["TCP"], protocol: "HTTP alternatif", usage: "Serveurs web et proxys en clair", chiffrement: "clair", remplacement: "HTTPS (443)" },
];

export type FiltrePort = "tous" | "clair" | "securise";

/** Filtre et recherche sur la table des ports (recherche dans port, protocole et usage). */
export function filtrerPorts(entries: PortEntry[], filtre: FiltrePort, recherche: string): PortEntry[] {
  const q = recherche.trim().toLowerCase();
  return entries.filter((e) => {
    if (filtre === "clair" && e.chiffrement !== "clair") return false;
    if (filtre === "securise" && e.chiffrement !== "securise") return false;
    if (!q) return true;
    return (
      e.port.toLowerCase().includes(q) ||
      e.protocol.toLowerCase().includes(q) ||
      e.usage.toLowerCase().includes(q) ||
      (e.remplacement?.toLowerCase().includes(q) ?? false)
    );
  });
}

/** Nombre de protocoles en clair à remplacer : utile pour l'accroche de la page. */
export function enClair(entries: PortEntry[] = PORTS): number {
  return entries.filter((e) => e.chiffrement === "clair").length;
}
