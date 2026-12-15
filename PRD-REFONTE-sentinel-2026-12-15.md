# PRD — Refonte de sentinel.kayzen-lyon.com (2026-12-15)

## Constat (production avant refonte)
- Application Next.js 16 (React 19, Tailwind 4), Worker Cloudflare `sentinel-kayzen` via OpenNext, base PostgreSQL, comptes, console de pentest, blog de cours. Une seule langue (français).
- Dépôt : `kayzen-lyon/sentinel-kayzen`, branche `main` (dernier commit 2026-12-02). La config Wrangler n'est pas dans Git ; la version active (`1c5928f9`, 2026-12-08, déposée par API) est plus récente que Git : on part de Git et on le signale.
- Lighthouse mobile production : performance 83, accessibilité 100, bonnes pratiques 100, SEO 100 (`lighthouse-prod-avant.json`).
- Écarts avec www : pas de bandeau haut, pas de méga-menu, pied de page en bloc long (adresse, carte, SIRET, hébergeur), second appel à l'action « Demander un audit managé » au lieu de « Réserver un échange de 30 min ».
- Identité : « Kayzen Web » partout, hébergeur déclaré Vercel (le site est servi par Cloudflare), « Lyon » en positionnement (méta, JSON-LD, FAQ, pied de page), nom de Tarek dans le texte d'accueil, `llms.txt` avec des liens Vercel périmés, CGV « hors taxes, TVA en sus » contredisant la mention de TVA.
- Pas de tâche planifiée sur le Worker (le cron de `vercel.json` n'existe plus côté Cloudflare) : constaté, non modifié.

## Cible
Même enveloppe que www (bandeau, en-tête intelligent, méga-menu, thème clair sans flash, progression, accessibilité, héros à deux appels à l'action, pied de page en ligne) ; contenu et fonctions du produit inchangés ; identité KAYZEN EI correcte partout ; aucune liaison, aucun secret, aucune tâche planifiée modifiés.

## Lots
0. Repérage, audit, PRD, suivi.
1. Gabarit : bandeau, méga-menu « Groupe KAYZEN » (agence + applications), pied de page en ligne, appels à l'action.
2. Mentions légales et identité : bloc `faits-legaux.md`, Cloudflare + IONOS, TVA L. 233-3 CIBS.
3. Contenu : France + Europe, « Lyon » hors adresse légale, offres cohérentes avec les quotas réels, prix nets, paiement en trois étapes, FAQ.
4. Langues : une seule langue existe (français) ; aucun sélecteur affiché.
5. Contrôles : types, lint, tests, build OpenNext, SEO, Lighthouse, audit npm, react-doctor, liens.
6. Préversion, 7. Publication.

## Décisions prises
- **Pas de sélecteur de langue** : le site n'existe qu'en français ; afficher 12 langues sans contenu serait faux. Aucune nouvelle langue (vague dédiée).
- **Appel à l'action principal du produit conservé** (« Scanner mon site ») en premier ; le second devient « Réserver un échange de 30 min » (www/rendez-vous). Le bandeau porte « Obtenir mon devis » (www) et la remise de fin d'année de l'agence (−30 %, jusqu'au 31/12/2026).
- **Méga-menu** composé de l'agence (services de www) et des applications du groupe ; le menu propre à Sentinel garde ses ancres. « Couverture » passe au pied de page pour ne pas allonger la barre.
- **Pied de page** : six applications phares comme sur www (JURIS LIMEN, CRM, Inbox, Kleaner, KAYZ, Kloud), vignettes locales (la CSP n'autorise que `'self'`). SIRET, TVA, hébergeur et registrar quittent le pied de page (ils restent dans les mentions légales). Lien « Renoncer au contrat ici » conservé (obligation de l'art. D. 221-5).
- **Hébergeur** : Cloudflare, Inc. (en-tête `Server: cloudflare`), IONOS pour le domaine. La base PostgreSQL n'est plus nommée (« Neon / Supabase ») dans les mentions ; la politique de confidentialité garde la liste des sous-traitants.
- **Offres** : « cibles illimitées » remplacé par les quotas réels de `lib/plans.ts` (10 domaines, 20 pentests par mois) ; « 24/7 » retiré ; prix nets (TVA non applicable L. 233-3 CIBS) ; audit managé avec « paiement en trois étapes ».
- **Nom de Tarek** retiré du texte d'accueil et conservé seulement dans mentions légales, CGV et confidentialité (responsable de traitement).
- **Infrastructure** : `wrangler.jsonc` reconstitué à l'identique de la version active (ASSETS, WORKER_SELF_REFERENCE, compat 2026-11-01, drapeaux, limite CPU 30 s, aucun cron, secrets inchangés) ; `@opennextjs/cloudflare` et `wrangler` ajoutés aux devDependencies.
- **Cron absent** : la surveillance quotidienne annoncée (1×/jour) n'a plus de déclencheur depuis le passage à Cloudflare. Je ne crée aucune tâche planifiée (consigne) ; à décider par Tarek. Le texte « offre Vercel Hobby » du tableau de bord est retiré.
