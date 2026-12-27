/**
 * Grandes fuites de données marquantes. Module pur.
 *
 * Sélection d'incidents parmi les plus documentés publiquement, pour illustrer
 * l'ampleur et la nature des fuites. Les chiffres sont ceux largement rapportés
 * par les entreprises concernées et la presse ; ils donnent un ordre de grandeur.
 * Ce n'est pas un flux temps réel : pour vérifier si une adresse e-mail précise
 * est concernée, on renvoie vers Have I Been Pwned.
 */

export type TypeDonnee =
  | "E-mails"
  | "Mots de passe"
  | "Noms"
  | "Téléphones"
  | "Dates de naissance"
  | "Adresses"
  | "Cartes bancaires"
  | "Passeports / pièces d'identité"
  | "Questions secrètes";

export type Fuite = {
  entreprise: string;
  annee: number;
  /** Nombre de comptes ou d'enregistrements touchés, en texte (ordre de grandeur). */
  ampleur: string;
  donnees: TypeDonnee[];
  description: string;
};

export const FUITES: Fuite[] = [
  {
    entreprise: "Yahoo",
    annee: 2013,
    ampleur: "≈ 3 milliards de comptes",
    donnees: ["E-mails", "Mots de passe", "Noms", "Dates de naissance", "Questions secrètes"],
    description:
      "La plus grande fuite connue. Révélée en 2016-2017, elle a fini par toucher la totalité des comptes Yahoo existants à l'époque.",
  },
  {
    entreprise: "Facebook",
    annee: 2019,
    ampleur: "≈ 533 millions d'utilisateurs",
    donnees: ["Noms", "Téléphones", "E-mails", "Dates de naissance", "Adresses"],
    description:
      "Données extraites (scraping) via une faille de la fonction d'import de contacts, rendues publiques gratuitement en 2021.",
  },
  {
    entreprise: "Marriott / Starwood",
    annee: 2018,
    ampleur: "≈ 339 millions de clients",
    donnees: ["Noms", "E-mails", "Téléphones", "Adresses", "Passeports / pièces d'identité", "Cartes bancaires"],
    description:
      "Les systèmes de réservation Starwood étaient compromis depuis 2014. L'incident a valu une lourde amende au titre du RGPD.",
  },
  {
    entreprise: "LinkedIn",
    annee: 2012,
    ampleur: "≈ 165 millions de comptes",
    donnees: ["E-mails", "Mots de passe"],
    description:
      "Mots de passe stockés sans « sel » et donc faciles à casser. L'ampleur réelle n'a été connue qu'en 2016, quand les données ont été mises en vente.",
  },
  {
    entreprise: "Equifax",
    annee: 2017,
    ampleur: "≈ 147 millions de personnes",
    donnees: ["Noms", "Dates de naissance", "Adresses", "Cartes bancaires", "Passeports / pièces d'identité"],
    description:
      "Exploitation d'une faille connue et non corrigée (Apache Struts) sur une agence de crédit — des données très sensibles, par nature difficiles à changer.",
  },
  {
    entreprise: "Adobe",
    annee: 2013,
    ampleur: "≈ 153 millions de comptes",
    donnees: ["E-mails", "Mots de passe", "Questions secrètes"],
    description:
      "Mots de passe chiffrés de façon réversible et mal protégés, avec les indices de rappel en clair — un cas d'école de mauvais stockage.",
  },
  {
    entreprise: "Canva",
    annee: 2019,
    ampleur: "≈ 137 millions de comptes",
    donnees: ["E-mails", "Noms", "Mots de passe"],
    description:
      "Fuite d'empreintes de mots de passe (hachées) et d'informations de profil, revendiquée puis diffusée par l'attaquant.",
  },
  {
    entreprise: "Dropbox",
    annee: 2012,
    ampleur: "≈ 68 millions de comptes",
    donnees: ["E-mails", "Mots de passe"],
    description:
      "Partie d'un identifiant réutilisé par un employé. L'ampleur n'a été confirmée qu'en 2016 — illustration du risque de réutilisation des mots de passe.",
  },
];

/** Tous les types de données rencontrés, triés, pour servir de filtres. */
export const TYPES_DONNEES: TypeDonnee[] = Array.from(
  new Set(FUITES.flatMap((f) => f.donnees)),
).sort((a, b) => a.localeCompare(b, "fr"));

/**
 * Filtre et trie les fuites. `recherche` porte sur l'entreprise, la description
 * et l'année ; `type`, s'il est fourni, ne garde que les fuites exposant ce type
 * de donnée. Le résultat est trié de la plus récente à la plus ancienne.
 */
export function chercherFuites(
  fuites: Fuite[],
  recherche: string,
  type: TypeDonnee | null,
): Fuite[] {
  const q = recherche.trim().toLowerCase();
  return fuites
    .filter((f) => {
      const texteOk =
        !q ||
        f.entreprise.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        String(f.annee).includes(q);
      const typeOk = !type || f.donnees.includes(type);
      return texteOk && typeOk;
    })
    .slice()
    .sort((a, b) => b.annee - a.annee);
}
