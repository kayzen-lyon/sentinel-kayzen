/**
 * Origine publique à utiliser dans les liens envoyés par e-mail et les redirections de paiement.
 *
 * Priorité — uniquement des sources de confiance, jamais l'en-tête Host de la requête en
 * production (il est falsifiable et empoisonnerait les liens de réinitialisation / invitation
 * en y plaçant un domaine attaquant porteur d'un token valide — CWE-640) :
 *   1. APP_URL / APP_BASE_URL : origine canonique configurée ;
 *   2. VERCEL_PROJECT_PRODUCTION_URL : domaine de production fourni par la plateforme ;
 *   3. hors production seulement : l'origine de la requête (dev local).
 * En production sans origine de confiance configurée, on lève une erreur au lieu de composer
 * un lien à partir d'un hôte potentiellement falsifié.
 */
export function publicOrigin(req: Request): string {
  const configured = process.env.APP_URL || process.env.APP_BASE_URL;
  if (configured) return configured.replace(/\/$/, "");

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelProd)
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;

  if (process.env.NODE_ENV !== "production") return new URL(req.url).origin;

  throw new Error(
    "Origine publique non configurée : définir APP_URL pour composer les liens e-mail."
  );
}
