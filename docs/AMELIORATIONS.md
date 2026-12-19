# Sentinel — Catalogue d'améliorations (technique & visuel)

> 150 propositions concrètes et spécifiques au code, issues de trois audits parallèles
> (visuel/UX/a11y · perf/SEO/code · conversion/confiance/contenu), dédoublonnées et priorisées.
> Chaque item pointe un fichier réel. Aucune stat ni témoignage inventé.
>
> **Légende** — Priorité : `P0` correctif/crédibilité · `P1` fort impact · `P2` moyen · `P3` finition.
> Tags : `[visuel] [ux] [a11y] [perf] [seo] [aeo] [cro] [confiance] [contenu] [cohérence] [code]`.
> Effort : `S` (≤1 h) · `M` (quelques heures) · `L` (chantier).

## Plan d'application par lots

| Lot | Thème | Items | Pourquoi d'abord |
|----|-------|-------|------------------|
| **1** | Correctifs hero + factuel/juridique | 1–4, 15–18, 136, 137 | Corrige les régressions de charte du nouveau hero + erreurs de crédibilité ; rapide, fort impact confiance |
| **2** | Perf — gains rapides | 7, 8, 71, 72, 74, 78, 79, 81 | Images lourdes, rAF permanent, cache ; impact Web Vitals immédiat |
| **3** | États & contraste (a11y) | 87, 89, 98, 101, 104, 105, 106, 109 | Interactions trompeuses + contrastes AA limites |
| **4** | Cohérence produit & copy | 20–23, 27, 120, 124, 125 | Récit « 3 moteurs » et promesses alignés |
| **5** | SEO structure & données | 55, 57, 59, 60, 61, 147 | sitemap/noindex/canonical + données structurées |
| **6** | Confiance / dogfooding | 42, 45, 48, 50 | Exposer la posture sécu (différenciant majeur) |
| **7** | Chantiers | 26, 52, 75, 140, 141 | Scan sans compte, vraies pages, cache CDN, tests API |

---

## 1. Correctifs du nouveau hero « Ink Orbit » (cohérence charte)

1. Mapper les polices du hero sur la charte : `--ih-sans`→`var(--font-body)`, `--ih-serif`/titres→`var(--font-heading)` ; retirer Manrope/Newsreader/JetBrains (non chargées → H1 LCP en fallback Georgia). `app/globals.css`, `app/fonts.ts`. [visuel] fort/S · **P0**
2. Réaligner les jetons `--ih-*` (page/paper/ink/hachures) sur les tokens Sentinel (`--bg`/`--fg`/`--brand`) pour supprimer la rupture gris-hachuré → blanc au fold. `app/globals.css`. [visuel] fort/M · **P0**
3. Harmoniser le langage de boutons du hero (`.ih-btn` radius 2px + double anneau) sur les pilules `.btn`/`.btn-primary`. `app/globals.css`. [visuel] fort/S · **P0**
4. Traduire en français l'`aria-label` du canvas (« Ink sculpture… ») — WCAG 3.1.2, site `lang="fr"`. `components/InkOrbitHero.tsx`. [a11y] moyen/S · **P0**
5. Faire suivre au hero le mode sombre du site (`.dark`) au lieu de `prefers-color-scheme` + `theme="light"` figé. `components/Hero.tsx`, `InkOrbitHero.tsx`. [visuel] fort/M · P1
6. Appliquer les préférences du panneau a11y (high-contrast, oled) au hero (couleurs via tokens, pas hex en dur). `app/globals.css`. [a11y] moyen/M · P1
7. Arrêter la boucle `requestAnimationFrame` de la sculpture après N s d'inactivité (reprise au survol/focus). `components/InkOrbitHero.tsx`. [perf] fort/M · P1
8. Élaguer le code mort du hero expédié au client (DemoDialog, Portrait, Check, D_STEPS, D_ACCENTS — inutilisés car `proof=null`/`demoSteps=[]`). `components/InkOrbitHero.tsx`. [perf] moyen/M · P1
9. Baisser la densité du nuage (`density`<1, `maxDpr` 1.5) sous un seuil de largeur / `hardwareConcurrency`. `components/InkOrbitHero.tsx`. [perf] moyen/S · P2
10. Court-circuiter les écouteurs `prefers-color-scheme` quand `theme!=="auto"`. `components/InkOrbitHero.tsx`. [perf] faible/S · P2
11. Contraster/agrandir ou retirer le HUD mono ~10px de la sculpture. `app/globals.css`. [visuel] faible/S · P2
12. Lisser la couture hero pleine largeur → bande de stats `container-x`. `components/Hero.tsx`. [visuel] moyen/S · P2
13. Définir `--ih-h` / revoir le `min-height` du hero (évite de repousser le contenu sous le fold sur petits portables). `app/globals.css`. [ux] faible/S · P2
14. `tabIndex={-1}` sur `#contenu` (cible du skip-link) sur les pages publiques. `components/Hero.tsx`. [a11y] moyen/S · P1

## 2. Correctifs factuels & juridiques (crédibilité)

15. Corriger la fausse citation « art. L.233-3 du CIBS » → CGI art. 293 B (franchise TVA), partout. `components/Pricing.tsx`, `app/mentions-legales/page.tsx`, `app/cgv/page.tsx`. [confiance] fort/S · **P0**
16. Réparer les renvois « page Tarifs » morts dans les CGV (créer `/tarifs` ou pointer `/#tarifs`). `app/cgv/page.tsx`. [confiance] moyen/S · **P0**
17. Lever l'ambiguïté sous-traitant DB « Neon / Supabase » (nommer le réel). `app/confidentialite/page.tsx`. [confiance] moyen/S · **P0**
18. Homogénéiser l'identité éditeur (« KAYZEN EI » vs « Tarek BELHADJ, micro-entreprise »). `lib/company.ts`, pages légales. [cohérence] faible/S · P1
19. Dater les contenus légaux (« dernière mise à jour »). `app/cgv|cgu|confidentialite|mentions-legales`. [confiance] moyen/S · P1
20. Résoudre la tension « Pentest IA » (accroche) vs « sans IA par défaut » (confidentialité) : expliciter le moteur actif par défaut. `lib/accueil.ts`, `app/confidentialite`. [cohérence] fort/M · P1

## 3. Cohérence produit « 3 moteurs » & licences

21. Aligner le récit « 3 moteurs » dans le légal (CGV ne cite que Strix/OSS ; mentions que Strix) — ajouter Decepticon. `app/cgv`, `app/mentions-legales`. [cohérence] moyen/S · P1
22. Créditer les licences OSS de tous les moteurs (Nuclei, testssl.sh, Decepticon), refléter `NOTICE`. `app/mentions-legales`. [confiance] moyen/S · P1
23. Glossaire unique de nommage des moteurs. `lib/`, composants. [cohérence] faible/S · P2
24. Vérifier le statut du nom « Decepticon » (risque de marque). `components/Engines.tsx`. [confiance] moyen/S · P2
25. Aligner la baseline produit (3 variantes). `components/Footer.tsx`, `Group.tsx`, `lib/accueil.ts`. [cohérence] faible/S · P3

## 4. Conversion (CRO)

26. Scan sans compte puis gate sur le détail des résultats (URL→scan→compte). `app/api/scan/route.ts`. [cro] fort/L · P1
27. Uniformiser le libellé du CTA de scan (5 variantes). `Header/Hero/Offers/Pricing/Engines`. [cro] moyen/S · P1
28. Afficher le plan Gratuit comme carte de prix. `components/Pricing.tsx`, `lib/plans.ts`. [cro] fort/M · P1
29. Sourcer le prix « à partir de 290 € » depuis une source unique. `components/Pricing.tsx`, `lib/plans.ts`. [cohérence] moyen/M · P2
30. Réassurance signup « Gratuit, sans CB · 30 scans/mois ». `components/auth/AuthCard.tsx`. [cro] fort/S · P1
31. Ajouter « Continuer avec GitHub » (SSO) — GitHub App déjà présente. `components/auth/AuthCard.tsx`. [cro] fort/L · P2
32. Validation du mot de passe en direct. `components/auth/AuthCard.tsx`. [cro] faible/M · P3
33. CTA secondaire du hero → lien interne (`/#tarifs`) plutôt que booking agence externe. `components/Hero.tsx`. [cro] moyen/S · P2
34. Questions FAQ d'objection d'achat (prix ? annulation ? durée ? « si vous cassez mon site ? »). `lib/faq.ts`. [cro] fort/M · P1
35. Micro-réassurance au point de clic sous chaque CTA de prix. `components/Pricing.tsx`. [cro] moyen/S · P2
36. Clarifier « 20 pentests/mois » vs budget IA 30 $ (plafond IA bloquant). `components/Pricing.tsx`, `lib/plans.ts`. [cro] moyen/M · P2
37. Expliciter le passage gratuit→payant (0 pentest en gratuit). parcours Pricing/dashboard. [cro] moyen/S · P2
38. Clarifier la hiérarchie d'action entre les 2 offres (btn-primary vs btn-ghost). `components/Offers.tsx`. [cro] moyen/S · P2
39. Tableau « Sentinel vs scanner vs pentest manuel » (sans chiffres concurrents inventés). nouveau composant. [cro] moyen/M · P2
40. Remonter les réassurances au-dessus du bouton d'audit. `ContactForm.tsx`, `CtaFinal.tsx`. [cro] moyen/S · P2
41. Reléguer/illustrer le placeholder « aucun exemple de rapport » (première impression de vide). `components/EnBref.tsx`. [ux] faible/S · P2

## 5. Confiance / dogfooding sécurité

42. Page publique `/securite` (Trust) exposant la posture : CSP à nonce, HSTS preload, COOP/CORP, zéro traceur. nouvelle page. [confiance] fort/M · P1
43. Lier `security.txt` + politique de divulgation (VDP) depuis le footer. `Footer.tsx`, `.well-known`. [confiance] moyen/M · P2
44. Badge « hébergement/transferts UE encadrés (CCT) ». `app/confidentialite` / page sécurité. [confiance] moyen/M · P2
45. Encart « autorisation écrite + vérification de propriété » (différenciant, aujourd'hui noyé). `lib/accueil.ts` / composant. [confiance] fort/M · P1
46. Badge « preuves chiffrées + secrets masqués ». `Features` / page sécurité. [confiance] moyen/S · P2
47. Contact RGPD/DPO explicite au footer. `components/Footer.tsx`. [confiance] faible/S · P3
48. Publier un exemple de rapport daté (env. test KAYZEN) — trou de preuve majeur. `components/EnBref.tsx`. [confiance] fort/M · P1
49. Preuve sociale honnête (lien avis Google réel, appartenance groupe) sans inventer. `Hero`/sections. [confiance] fort/M · P2
50. Légender les chiffres du bandeau CONFIANCE (« capacités techniques, pas résultats clients »). `lib/accueil.ts`. [confiance] faible/S · P2
51. Montrer un extrait de PoC anonymisé. `Features`/`HowItWorks`. [confiance] fort/M · P2

## 6. Architecture de pages / SEO structure

52. Créer de vraies pages `/tarifs`, `/faq`, `/contact` (aujourd'hui simples ancres ; CGV les référencent). `app/`. [cro]/[seo] fort/L · P1
53. Page `/faq` dédiée avec JSON-LD `FAQPage` isolé (AEO/GEO). `app/faq`. [contenu] moyen/M · P2
54. Landing « essai pentest gratuit » indexable (signup est noindex). `app/`. [cro] moyen/M · P2
55. Compléter `sitemap.ts` (cgv, cgu, confidentialite, mentions, accessibilite, signup, login). `app/sitemap.ts`. [seo] moyen/S · P1
56. Remplacer `public/robots.txt` statique par `app/robots.ts` (metadataBase). [seo] faible/S · P2
57. `robots:{index:false}` explicite sur `/dashboard/**` et pages à jeton. `app/dashboard/layout.tsx`, pages token. [seo] moyen/S · P1
58. Réaligner `lastModified` de l'accueil (figé 16/09/2026) sur une date réelle. `app/sitemap.ts`. [seo] faible/S · P3
59. Harmoniser les canonical sur toutes les pages publiques via un helper. `app/*`. [seo] faible/S · P2

## 7. SEO / données structurées / AEO-GEO

60. JSON-LD `BreadcrumbList` sur l'accueil et les pages clés. `app/page.tsx`. [seo] moyen/S · P2
61. Enrichir `Service`→`SoftwareApplication`/`Product` + `AggregateOffer` reflétant les paliers. `app/page.tsx`, `lib/plans.ts`. [seo] moyen/M · P2
62. OG dédiées par cours de blog (route OG dynamique). `app/blog/[slug]`. [seo] moyen/M · P2
63. Ajouter `Article.image` + `datePublished` au JSON-LD des cours. `app/blog/[slug]`. [seo] moyen/S · P2
64. Bloc AEO « réponse directe » (Q/R structurées) exploitant `EN_BREF`. `lib/accueil.ts`/`EnBref`. [aeo] moyen/M · P2
65. Vérifier/ordonner la hiérarchie des H2 + sommaire d'ancres (maillage). composants, `lib/accueil.ts`. [seo] moyen/M · P2
66. Maillage interne cours→pages produit et entre parcours. `content/cours`. [seo] moyen/M · P3
67. Helper `jsonLdScript()` unique (échappement) pour éviter la divergence. `app/page.tsx`, blog. [code] faible/S · P2
68. Retirer/geler `keywords` (ignorés par Google). `app/layout.tsx`. [seo] faible/S · P3
69. Enrichir les H2 en mots-clés produit (FAQ/Coverage génériques). `Faq`/`Coverage`. [contenu] moyen/M · P2
70. Documenter `inLanguage`/`hreflang` (fr-FR, areaServed FR/EU) ; `alternates` si version EN. `app/page.tsx`. [seo] faible/S · P3

## 8. Performance

71. Compresser/convertir `public/logo-mark.png` (262 Ko) en WebP/SVG (affiché 28–64px) — chargé partout. `public/`, composants. [perf] fort/S · P1
72. Optimiser `og-image.png` (466 Ko), `logo-full.png`, `icon-512`, `icon-maskable` (pngquant/oxipng). `public/`. [perf] moyen/S · P1
73. Fournir un SVG de marque pour les logos décoratifs. `public/`. [perf] moyen/S · P2
74. En-têtes `Cache-Control` longue durée pour assets statiques. `next.config.mjs`/`wrangler.jsonc`. [perf] moyen/S · P1
75. Nonce par déploiement (ou hash) pour pages publiques → activer ISR/cache CDN pleine page. `proxy.ts`, `app/layout.tsx`. [perf] fort/L · P2
76. Cache mémoire du parse des cours Markdown (relu à chaque requête). `lib/blog.ts`. [perf] moyen/M · P2
77. Scinder les gros composants client en `next/dynamic` (DocumentRapport, ScanResultView, PentestConsole, DashboardClient). [perf] moyen/M · P2
78. Paralléliser les appels DB séquentiels du layout dashboard (`Promise.all`). `app/dashboard/layout.tsx`. [perf] moyen/S · P1
79. `fetchpriority="high"` + `decoding="async"` sur le logo du hero. `components/Hero.tsx`. [perf] faible/S · P2
80. Ajouter `sizes` aux miniatures GroupReel/GroupMegaMenu, vérifier `loading="lazy"`. [perf] faible/S · P3
81. Vérifier le `preload` des 2 polices variables ; `preload:false` si non-ATF. `app/fonts.ts`. [perf] faible/S · P2
82. Prefetch de `/signup` depuis le hero (lien `<a>` nu). `components/Hero.tsx`. [perf] faible/S · P2
83. Relever `tsconfig` target ES2020→ES2022. `tsconfig.json`. [perf] faible/S · P3
84. Pause hors écran du marquee GroupReel (`apv-reel` 60s infini). `globals.css`/GroupReel. [perf] faible/S · P3
85. Throttle rAF du scroll de HowItWorks. `components/HowItWorks.tsx`. [perf] faible/S · P2
86. Vérifier nettoyage + pause hors-écran des `setInterval`/`setTimeout` des composants client. plusieurs. [perf] faible/M · P2

## 9. États & micro-interactions

87. Features : retirer le hover-lift des cartes non cliquables (ou les rendre cliquables). `components/Features.tsx`. [ux] moyen/S · P1
88. Uniformiser le hover entre grilles `.card` sœurs. `Engines/Offers/Problem/Coverage/KillChain`. [visuel] moyen/S · P2
89. FAQ : fermer les réponses par défaut (ouvrir la 1re). `components/Faq.tsx`. [ux] moyen/S · P1
90. FAQ : état hover sur le bouton de ligne. `components/Faq.tsx`. [visuel] faible/S · P2
91. Onglets de rapport : renforcer l'indicateur d'onglet actif. `ScanResultView.tsx`. [visuel] moyen/S · P2
92. Aligner le squelette `dashboard/loading.tsx` sur la page réelle. [ux] moyen/S · P2
93. Remplacer la progression de scan factice (`setInterval`) par un état réel/indéterminé honnête. `DashboardClient.tsx`. [ux] moyen/M · P2
94. Champ URL scanner : utiliser la classe `.input` (focus cohérent). `DashboardClient.tsx`. [visuel] faible/S · P2
95. Harmoniser icône/mouvement des CTA milieu de page avec header/hero. `Pricing/Offers/Engines`. [visuel] faible/S · P3
96. Reveal léger au scroll sur les sections (classe `.reveal` inutilisée), en respectant reduced-motion. [visuel] faible/M · P3
97. Validation inline immédiate du format d'URL avant envoi réseau. `DashboardClient.tsx`. [ux] faible/S · P2

## 10. Responsive / mobile / cibles tactiles

98. Intégrer `--topbanner-h` dans `scroll-margin-top` (ancres atterrissent sous l'en-tête). `globals.css`. [ux] moyen/S · P1
99. Regrouper les 6 boutons d'action du scan dans un menu « Exporter » (cibles <44px). `DashboardClient.tsx`. [a11y] moyen/S · P2
100. Agrandir filtres/onglets/sélecteurs du rapport (`!py-1.5` ~30px) au min tactile. `ScanResultView.tsx`. [a11y] moyen/S · P2
101. Rendre visible au focus le bouton « re-scanner » (`opacity-0 group-hover`). `DashboardClient.tsx`. [a11y] moyen/S · P1
102. Plafonner le filigrane de pied de page (17.5vw) avec `min()`. `globals.css`. [visuel] faible/S · P3
103. FindingRow : agrandir liens CVE/« Copier » (0.7rem) sur mobile. `ScanResultView.tsx`. [a11y] faible/S · P3

## 11. Mode sombre & contraste (WCAG/RGAA)

104. Badge « Le plus choisi » : `--on-brand` au lieu de `text-white` (AA limite). `components/Pricing.tsx`. [a11y] moyen/S · P1
105. CTA header : `--on-brand` au lieu de `text-white` (faible en sombre). `components/Header.tsx`. [a11y] moyen/S · P1
106. Assombrir le surtitre `.eyebrow` terracotta (≈4:1, petit texte). `globals.css`. [a11y] moyen/S · P1
107. Footer : remplacer `text-white/65` par tokens `--fg-muted`. `components/Footer.tsx`. [a11y] moyen/S · P2
108. Vérifier la lisibilité de `::selection` sur `band-dark`. `globals.css`. [a11y] faible/S · P3
109. Vérifier le contraste `text-muted` sur `band-dark` (stats Hero, KillChain). [a11y] moyen/S · P2

## 12. Accessibilité (divers)

110. Uniformiser la nav en `<Link>` (liens `<a href="/#...">` rechargent depuis `/blog`). `Header`/`Footer`. [ux] faible/S · P2
111. `aria-controls` du mega-menu pointe un `div` absent au repos : corriger. `Header.tsx`. [a11y] faible/S · P2
112. FAQ fermée : ajouter `hidden`/`inert` au contenu. `Faq.tsx`. [a11y] faible/S · P2
113. Vérifier le polyfill `inert` du honeypot contact. `ContactForm.tsx`. [a11y] faible/S · P3
114. Cohérence des `alt` de logo (décoratif `alt=""` vs renseigné). `Header`/`Footer`/`AuthCard`. [a11y] faible/S · P3
115. Skip-link visible au focus sur les pages publiques. [a11y] faible/M · P2
116. Intégrer `npm run a11y:sweep` (axe) au CI. `.github/workflows/ci.yml`. [a11y]/[code] moyen/S · P2
117. Styliser le chevron des `<details>/<summary>` « Exigences de conformité ». `ScanResultView.tsx`. [visuel] faible/S · P3

## 13. Typographie & structure vitrine

118. Varier le rythme des sections (11+ sections `py-24` identiques) : alternance fond/plein/bande. composants. [visuel] moyen/M · P2
119. Repositionner la ToC `EnBref` (arrive avant tout contenu produit). `app/page.tsx`. [ux] moyen/M · P2
120. Raccourcir la description du hero (~45 mots) : promesse courte + réassurance. `components/Hero.tsx`. [contenu] moyen/S · P1
121. Réduire le jargon ATF non défini (PoC, kill-chain, MCP, SARIF) ou l'expliciter. `Hero`/`Engines`/`HowItWorks`. [contenu] moyen/M · P2
122. Clarifier « Audit initial offert » vs « sur devis ». `CtaFinal`/`Pricing`. [contenu] moyen/S · P2
123. Expliciter « paiement en trois étapes ». `TopBanner`/`Pricing`. [contenu] faible/S · P3
124. Nuancer « Opérationnel en moins de 10 minutes » (vaut pour le scan passif). `HowItWorks.tsx`. [contenu] moyen/S · P2
125. Aligner le bandeau promo « −30 % » (renvoie vers l'agence) sur Sentinel ou préciser « offre agence ». `TopBanner.tsx`. [cro]/[cohérence] moyen/S · P2
126. Harmoniser la devise ($ vs €). `ComparatifOffres`/`plans`. [contenu] faible/S · P3
127. Expliciter « TVA non applicable » en langage clair. pages légales. [contenu] faible/S · P3
128. Harmoniser le libellé blog (« Cours » vs « Cours de cybersécurité »). `Header`/`Footer`. [cohérence] faible/S · P3

## 14. Discipline des tokens / dette visuelle

129. Remplacer les blancs en dur (`bg-white/.03`, `text-white/70`) par tokens `band-dark`. `Footer`/`TopBanner`. [visuel] faible/M · P2
130. Vérifier que `ComparatifOffres` réutilise `.card`/tokens. `Pricing.tsx`. [visuel] faible/S · P3
131. Cadrer l'échelle des rayons (`.card` 1rem vs 0.75rem vs `rounded-2xl/3xl`). `globals.css`/composants. [visuel] faible/S · P2
132. Factoriser le mapping sévérité/grade dupliqué. `ScanResultView`/`DashboardClient`. [code] faible/S · P2
133. Documenter/converger les 3 styles de puce (`.chip`/`.badge`/`data-tint`). `globals.css`. [visuel] faible/M · P3
134. Harmoniser les 2 systèmes d'icônes (SVG maison vitrine vs `lucide` dashboard). [visuel] faible/M · P3
135. Nettoyer le `{" "}` parasite du lockup header. `Header.tsx`. [visuel] faible/S · P3

## 15. Qualité de code / tests / observabilité

136. Supprimer `components/Nuee.tsx` (431 l., mort depuis le nouveau hero). [code] moyen/S · P1
137. Extraire un composant `<BrandLogo>` unique (7 copies du `<img>` logo). composants. [code] moyen/S · P1
138. Centraliser la justification des 10 désactivations `no-img-element` via `<BrandLogo>`. [code] faible/S · P2
139. Factoriser un hook `useThemeMotion` (prefers-color-scheme + reduced-motion dupliqué). `InkOrbitHero.tsx`. [code] faible/S · P2
140. Tests d'intégration des routes API critiques (auth, scan, jobs, billing/webhook, autorisations) — 49 routes, 0 test. `tests/`. [code] fort/L · P1
141. Vérifier/renforcer le test du refus « domaine non autorisé » (promesse forte). `garde-fous.test.ts`, `lib/autorisations.ts`. [code] fort/M · P1
142. Scinder `lib/rapport.ts` (858 l.) et `lib/scanner.ts` (753 l.) par responsabilité. [code] moyen/M · P3
143. Scinder `DocumentRapport.tsx` (1242 l.) en sous-composants testables. [code] moyen/M · P3
144. Tests de rendu/contrat des composants marketing (Problem/Features/Pricing/Offers/Coverage). `tests/`. [code] faible/M · P3
145. Activer l'observabilité Workers + log structuré des erreurs API (`observability:false`). `wrangler.jsonc`. [code] moyen/M · P2
146. Lighthouse CI (budget Web Vitals) dans `ci.yml`. [code]/[perf] moyen/M · P2
147. Aligner `manifest.theme_color` (#1f3b61) et `viewport.themeColor` (#ffffff). `manifest.ts`/`layout.tsx`. [code]/[seo] faible/S · P2
148. Vérifier l'exclusion du déploiement de `lighthouse-prod-avant.json` (915 Ko) et `tsbuildinfo`. `.gitignore`/tracing. [code] faible/S · P3
149. Documenter la frontière `lib/` (singulier=génération vs pluriel=persistance) dans un README. `lib/`. [code] faible/S · P3
150. Encapsuler la mutation hors-React de `headingRef.textContent` (anti-régression). `InkOrbitHero.tsx`. [code] faible/S · P3

---

### Points forts constatés (à préserver)
Bandeau cookies conforme CNIL (refus = poids égal, 13 mois, Échap) · CSP stricte à nonce, sans `unsafe-inline` · honnêteté des contenus (pas de faux rapport ni fausses stats) · pages légales FR/EU présentes (rétractation art. L.221-21/D.221-5, RGPD avec durées de conservation) · `focus-visible` global cohérent · respect de `prefers-reduced-motion`/`-contrast`/`-transparency` · tableau `sr-only` doublant les graphiques · piège de focus + Échap du menu mobile.
