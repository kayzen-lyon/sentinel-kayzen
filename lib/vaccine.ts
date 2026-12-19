/**
 * Vaccin offensif — boucle « attaque → défense → vérification » de Decepticon, adaptée.
 *
 * Pour une vulnérabilité marquée corrigée, propose un rejeu ciblé (re-test de la seule faille)
 * et les critères qui attestent que la correction tient. Module pur, sans dépendance serveur :
 * la logique de vérification ne dépend pas d'un moteur. L'exécution réelle du rejeu arrive avec
 * le moteur offensif (Phase 5). Voir docs/DECEPTICON-INTEGRATION.md (ticket A6).
 */

export type Vaccin = {
  nativeId: string;
  titre: string;
  /** Ce qu'il faut rejouer pour confirmer la correction. */
  rejeu: string;
  /** Signes attendus d'une correction effective. */
  criteres: string[];
};

export type ConstatVaccinable = {
  native_id: string;
  title: string | null;
  status: string;
};

/** Seuls les constats corrigés sont candidats au rejeu de vérification. */
export function estVaccinable(c: Pick<ConstatVaccinable, "status">): boolean {
  return c.status === "fixed";
}

/**
 * Construit le vaccin d'un constat corrigé : le rejeu à mener et les critères de réussite.
 * Renvoie null si le constat n'est pas corrigé (rien à vérifier).
 */
export function vaccinPourConstat(c: ConstatVaccinable): Vaccin | null {
  if (!estVaccinable(c)) return null;
  const titre = c.title || c.native_id;
  return {
    nativeId: c.native_id,
    titre,
    rejeu: `Rejouer uniquement le vecteur de « ${titre} » sur le même point d'entrée, avec le PoC d'origine.`,
    criteres: [
      "Le PoC d'origine ne reproduit plus la vulnérabilité.",
      "Aucune variante proche (même classe d'attaque, paramètre voisin) ne la reproduit.",
      "La réponse applicative ne révèle plus l'information ou le comportement exploité.",
    ],
  };
}

/** Vaccins de tous les constats corrigés d'une liste, dans l'ordre reçu. */
export function vaccins(constats: ConstatVaccinable[]): Vaccin[] {
  return constats.map(vaccinPourConstat).filter((v): v is Vaccin => v !== null);
}
