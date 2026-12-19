# Intégration Decepticon → Sentinel — plan d'implémentation

> Source : [BitterSecurity/Decepticon](https://github.com/BitterSecurity/Decepticon)
> (Apache-2.0) — agent Red Team autonome multi-agents. Ce document trace comment en
> reprendre les apports dans Sentinel **sans trahir l'architecture** du projet.
> Style aligné sur [ROADMAP.md](../ROADMAP.md) : chaque ticket porte fichiers,
> dépendances, critères d'acceptation, effort.

## Contrainte d'architecture (le point qui structure tout)

Les deux projets sont construits à l'opposé l'un de l'autre :

| | Sentinel | Decepticon |
|---|---|---|
| Nature | App web Next.js 16 / Cloudflare Workers (serverless) | Agent Python/LangGraph (→ Rust) |
| Exécution offensive | **Strix** lancé en **GitHub Actions éphémère** | **Docker Compose** permanent (Kali, LiteLLM, PostgreSQL, Neo4j, LangGraph) |
| Spécialistes | Playbooks passés au moteur | Conteneurs à la demande (BloodHound CE, Sliver C2, REA/Ghidra) |
| Contrainte | **tout gratuit, aucun Docker local, aucun service payant/local** | stack Docker lourde, clés LLM requises |

**Conséquence** : on ne porte **pas** le moteur Decepticon dans l'app web. On reprend
(1) ses **concepts produit** dans l'app (serverless-safe), (2) son **moteur** uniquement
là où un moteur Docker peut vivre chez Sentinel — le **worker GitHub Actions**, exactement
comme Strix — (3) son **positionnement** dans la vitrine.

Licence : Decepticon est **Apache-2.0**, compatible avec FSL-1.1-MIT ; toute reprise de
concept ou de code est attribuée dans [`NOTICE`](../NOTICE).

---

## FRONT A — Concepts produit dans l'app (serverless, prioritaire)

Points d'ancrage existants : la table `jobs` porte déjà `agents_graph` (graphe d'agents
live), `playbook` et `instruction` (héritage Strix). Les concepts Decepticon s'y branchent.

### A1 — Taxonomie kill-chain ★ (livré — Phase 1)
- **Fichiers** : `lib/killchain.ts` (données de référence des phases + agents spécialistes),
  `components/KillChain.tsx` (section vitrine), `tests/killchain.test.ts`.
- **Apport Decepticon** : chaîne d'attaque réaliste (Recon → Vuln Research → Exploitation →
  Post-Exploitation → Mouvement latéral → C2 → Analyse) et roster d'agents spécialistes
  (Active Directory, Cloud, Smart Contracts, Reversing, Analyste).
- **Acceptation** : taxonomie unique réutilisable app + vitrine ; test unitaire vert.

### A2 — Classement des findings par phase kill-chain ★ (livré — Phase 2)
- **Fichiers** : `lib/killchain.ts` (fonction `phasePourFinding`), branche dans
  `components/dashboard/PentestConsole.tsx` et `PentestReport.tsx` (regroupement par phase).
- **Technique** : déduire la phase depuis la catégorie OWASP/CWE du constat et le nom de
  l'agent émetteur (`agents_graph`). Pas de nouvelle table : dérivation à l'affichage.
- **Effort** : Faible-Moyen. **Acceptation** : chaque constat est rangé sous une phase ;
  les phases vides n'apparaissent pas.

### A3 — RoE (Rules of Engagement) formalisées ★ (livré — Phase 2)
- **Apport Decepticon** : « operator-approved target and RoE » avant tout engagement Red.
- **Fichiers** : migration `012_roe` (table `engagement_roe` : `job_id` ou `autorisation_id`,
  `scope_in`, `scope_out`, `fenetre_debut`, `fenetre_fin`, `intensite`, `autorise_par`,
  `signe_le`) ; `lib/roe.ts` ; UI dans `app/dashboard/autorisations` et au lancement d'un
  pentest. Étend le verrou légal existant `isHostVerified` (`lib/domains.ts`) d'un contrat
  d'engagement documenté, pas seulement d'une preuve de propriété.
- **Effort** : Moyen. **Acceptation** : impossible de lancer un pentest offensif sans RoE
  acceptées ; RoE jointes au rapport.

### A4 — Plan mode / OPPLAN ★ (livré — Phase 3)
- **Apport Decepticon** : mode Plan optionnel (discussion + 7 documents de planification)
  avant exécution, piloté par un orchestrateur.
- **Fichiers** : réutilise `playbook` + `instruction` ; nouveau `lib/opplan.ts` (structure
  d'un plan d'opération : objectifs, hypothèses, périmètre, techniques visées, critères de
  succès) ; étape « Plan » dans `PentestConsole.tsx` avant soumission à approbation.
- **Effort** : Moyen. **Acceptation** : un OPPLAN peut être rédigé, revu et validé avant
  lancement ; versionné avec le job.

### A5 — Graphe de connaissance d'attaque (chaînes) ★ (livré — Phase 4)
- **Apport Decepticon** : Neo4j relie hôtes, identifiants, pivots, findings en chaînes.
- **Fichiers** : pas de Neo4j (serverless) → modèle **relationnel léger** dans Postgres
  (`attack_edges` : `job_id`, `from_node`, `to_node`, `relation`) + rendu graphe côté client
  (SVG, pas de dépendance lourde). `lib/attackgraph.ts`, composant `AttackChain.tsx`.
- **Effort** : Moyen-Élevé. **Acceptation** : au moins une chaîne d'attaque affichée depuis
  les findings reliés ; dégrade proprement si aucun lien.

### A6 — Cellule Blue / Offensive Vaccine ★ (livré — Phase 3)
- **Apport Decepticon** : boucle attaque → défense → vérification ; chaque finding devient
  une amélioration défensive vérifiée.
- **Fichiers** : réutilise le suivi de remédiation existant (`job_findings.status`,
  `remediationStats`) ; nouveau `lib/vaccine.ts` : pour un finding `fixed`, proposer un
  **rejeu ciblé** (re-scan de la seule vulnérabilité) et marquer `verified`. S'appuie sur la
  surveillance de surface (`lib/attaque/surveillance.ts`) déjà présente.
- **Effort** : Moyen. **Acceptation** : un finding corrigé peut être rejoué et passe
  `verified` si la faille a disparu.

---

## FRONT B — Moteur Decepticon dans le worker (GitHub Actions)

Même emplacement que Strix : le moteur offensif ne tourne **que** dans le worker, jamais
dans la route serverless (plafond de durée). On ajoute un **troisième moteur** à côté de
`strix` et `oss`.

### B1 — Troisième moteur `decepticon` ★ (livré — Phase 5)
- **Fichiers** : type `ScanEngine` (`lib/github.ts`) → ajouter `'decepticon'` ;
  colonne `jobs.engine` CHECK (`lib/migrations.ts`, migration `013_moteur_decepticon`) ;
  nouveau workflow `worker/github-actions/decepticon-pentest.yml` (lance le Docker Compose
  Decepticon dans le runner, exécute un engagement headless, *tail* les artefacts et pousse
  les findings vers l'API `ingest`, comme `push_findings.py`).
- **Dépendances** : clés LLM à tier gratuit (Gemini/Groq) + `--max-budget` ; `isHostVerified`
  obligatoire ; RoE (A3) obligatoires.
- **Effort** : Élevé. **Acceptation** : un job `engine='decepticon'` produit des findings
  réels dans la console ; coût LLM borné et affiché ; échec infra → statut `error` propre.
- **Garde-fous** : runner **privé** (logs non publics) ; quota strict ; aucun secret loggé.

### B2 — Normalisation des findings Decepticon → format Sentinel ★ (livré — Phase 5)
- **Fichiers** : `worker/github-actions/push_decepticon_findings.py` (mappe la sortie
  Decepticon vers `{nativeId, title, severity, cvss, payload}` attendu par `ingest`).
- **Effort** : Moyen. **Acceptation** : parité de format avec Strix/OSS dans la console.

---

## FRONT C — Vitrine / positionnement

### C1 — Section kill-chain (livré — Phase 1)
- **Fichiers** : `components/KillChain.tsx` inséré dans `app/page.tsx`.
- **Apport** : montrer que Sentinel enchaîne une vraie kill-chain Red Team, pas un scanner.

### C2 — Enrichir `Engines.tsx` et les offres ★ (livré — Phase 5)
- **Fichiers** : `components/Engines.tsx` (mentionner le moteur `decepticon` quand B1 est
  câblé), `components/Offers.tsx` / `lib/plans.ts` (offre « Red Team autonome »).
- **Effort** : Faible. **Acceptation** : cohérence vitrine ↔ moteurs réellement disponibles.

---

## Séquencement

1. **Phase 1 (livré)** : A1 + C1 — taxonomie kill-chain + section vitrine (serverless, testé).
2. **Phase 2 (livré)** : A2 (classement findings) + A3 (RoE) — valeur produit immédiate, sans Docker.
3. **Phase 3 (livré)** : A4 (OPPLAN) + A6 (Offensive Vaccine).
4. **Phase 4 (livré)** : A5 (graphe d'attaque).
5. **Phase 5 (livré)** : B1 + B2 (moteur Decepticon dans le worker) + C2 — le plus lourd, en dernier.

Chaque phase reste **build-verte** et testée avant la suivante.

## Reste à brancher (hors code applicatif)

Tout le cœur applicatif est livré, testé et build-vert. Côté runner, il reste une
opération d'exploitation, hors de ce dépôt :

- **Invocation headless de Decepticon** dans `worker/github-actions/decepticon-pentest.yml`
  (étape « Run engagement », POINT D'INTÉGRATION) : brancher le lancement non-interactif
  de la version installée, produisant `decepticon_out/findings.json` (+ `report.md`,
  `run.json`). Tant que ce n'est pas fait, un job `decepticon` remonte un statut `error`
  propre — le reste du pipeline (ingestion, console, rapport, kill-chain) fonctionne.
- **Secrets du dépôt runner** : `WORKER_INGEST_SECRET`, `GEMINI_API_KEY`, et l'activation
  `MOTEUR_IA=1` côté hébergeur pour exposer le moteur.
