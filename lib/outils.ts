/**
 * Catalogue des outils gratuits de Sentinel (pages /outils/*). Module pur.
 * `dispo: true` = page en ligne ; `dispo: false` = annoncé, page à venir.
 */

export type Outil = {
  slug: string;
  titre: string;
  accroche: string;
  dispo: boolean;
};

export const OUTILS: Outil[] = [
  {
    slug: "ports-et-protocoles",
    titre: "Ports et protocoles",
    accroche: "Les ports à connaître, leur usage et le remplacement chiffré de chaque protocole en clair. Cherchable et filtrable.",
    dispo: true,
  },
  {
    slug: "simulateur-pare-feu",
    titre: "Simulateur de pare-feu",
    accroche: "Écrivez des règles, envoyez des paquets de test et voyez laquelle décide. Scénarios guidés, tout dans le navigateur.",
    dispo: true,
  },
  {
    slug: "matrice-attack",
    titre: "Matrice MITRE ATT&CK",
    accroche: "Tactiques et techniques d'attaque, cliquables, avec une explication défensive pour chacune.",
    dispo: true,
  },
  {
    slug: "suivi-des-fuites",
    titre: "Suivi des fuites",
    accroche: "Les grandes fuites de données marquantes, leur ampleur et les données exposées. Et comment savoir si vous êtes concerné.",
    dispo: true,
  },
];

export const outilsDispo = () => OUTILS.filter((o) => o.dispo);
export const getOutil = (slug: string) => OUTILS.find((o) => o.slug === slug);
