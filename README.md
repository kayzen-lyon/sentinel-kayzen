<h1 align="center">Sentinel by KAYZEN</h1>

<p align="center"><b>Pentest IA : des agents autonomes testent votre application, exploitent les vulnérabilités et les prouvent par des PoC, uniquement sur les domaines que vous autorisez par écrit. Scan passif gratuit.</b></p>

<p align="center">
  <a href="https://sentinel.kayzen-lyon.com"><img src="https://img.shields.io/badge/Site-sentinel.kayzen--lyon.com-B7481F" alt="Site : sentinel.kayzen-lyon.com"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licence-FSL--1.1--MIT-1F3B61" alt="Licence : FSL-1.1-MIT"></a>
  <a href="https://sentinel.kayzen-lyon.com"><img src="https://img.shields.io/badge/Plateformes-Web-0BBE6D" alt="Plateformes : Web"></a>
  <a href="https://github.com/kayzen-lyon/sentinel-kayzen/actions/workflows/ci.yml"><img src="https://github.com/kayzen-lyon/sentinel-kayzen/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://sentinel.kayzen-lyon.com"><img src="docs/captures/apercu-site.png" alt="Capture d'écran du site Sentinel by KAYZEN" width="860"></a>
</p>

[![Sécurité : divulgation coordonnée](https://img.shields.io/badge/sécurité-SECURITY.md-brightgreen.svg)](SECURITY.md)


Site vitrine de **Sentinel**, la nouvelle entité cybersécurité du groupe **Kayzen**
(aux côtés de [Nexus](https://nexus.kayzen-lyon.com) — SEO/IA — et
[Konforme](https://konforme.kayzen-lyon.com) — accessibilité EAA).

Sentinel propose du **pentest IA autonome** basé sur le moteur open-source
[Strix](https://strix.ai) : des agents qui trouvent, exploitent et prouvent les
vulnérabilités par des PoC réels. Offre **hybride** : audit managé par l'agence
Kayzen **+** plateforme self-service intégrée à la CI/CD.

## Application self-service (opérationnelle)

Au-delà de la vitrine, le projet embarque un **outil fonctionnel** :

- **Authentification** e-mail + mot de passe (sessions JWT httpOnly, `bcrypt`).
- **Scanner de sécurité passif réel** (`lib/scanner.ts`) : le client saisit son URL et
  Sentinel analyse en direct HTTPS/HSTS, en-têtes de sécurité, CSP, cookies, CORS,
  fuites serveur, `security.txt` et expositions (`.env`, `.git`…). Note **A→F** + score.
- **Scan approfondi du JavaScript client** (`lib/jssurface.ts`, domaine vérifié) : secrets
  exposés (clés cloud, jetons, clés privées — valeurs masquées) et **carte de surface**
  (endpoints, formulaires, paramètres → classes d'attaque), réutilisée pour cibler Strix.
- **Contrôle qualité des findings du pentest** : audit de périmètre des preuves
  (`lib/scopeAudit.ts`), relecture contradictoire par un second modèle
  (`worker/github-actions/validate_findings.py`), grille de triage en 7 questions
  (`lib/triage.ts`) et registre de couverture dans le rapport (`lib/coverage.ts`).
- **Garde anti-SSRF** (`lib/ssrf.ts`) : refuse localhost, IP privées et métadonnées cloud.
- **Dashboard** `/dashboard` protégé, avec historique des scans par utilisateur.

> Le scan est **passif et non-intrusif** (requêtes GET). Le pentest offensif complet
> (moteur Strix, exploitation, PoC) reste l'offre **audit managé**, exécutée sur infra Docker.

### Variables d'environnement

| Variable | Rôle | Requis |
|---|---|---|
| `AUTH_SECRET` | Clé de signature des sessions JWT | **Oui en prod** (défini sur Vercel) |
| `DATABASE_URL` | Postgres (Neon, Vercel Postgres ou Supabase) — comptes + historique | Oui pour l'auth |

**Brancher la base (Neon, gratuit) :** dans Vercel → projet → **Storage → Create Database
→ Neon**. La variable `DATABASE_URL` (ou `POSTGRES_URL`) est injectée automatiquement ;
au premier appel, le schéma (`users`, `scans`) est créé tout seul. Sans base, le scan
fonctionne quand même (mode démo, sans historique persistant).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (design tokens dans `app/globals.css`)
- Polices `Outfit` (titres) + `Inter` (corps) via `next/font`
- Charte graphique reprise à l'identique de Nexus (bleu `#2563EB`, base zinc-950,
  échelle nombre d'or, typographie fluide `clamp()`).

## Démarrer

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # build de production
npm run start    # sert le build
```

## Structure

```
app/
  layout.tsx           # metadata SEO + Open Graph, fonts, skip-link
  page.tsx             # assemblage des sections + JSON-LD
  globals.css          # design tokens (charte Kayzen) + prose légal
  icon.png             # favicon (emblème) — auto-détecté par Next
  apple-icon.png       # icône iOS
  mentions-legales/    # \
  confidentialite/     #  } pages légales (structure FR + placeholders)
  cgu/                 #  }
  accessibilite/       # /
components/             # Header, Hero, Problem, Features, HowItWorks,
                        # Offers, Coverage, Pricing, Group, Faq, CtaFinal,
                        # Footer, LegalShell
public/
  logo-full.png        # logo complet détouré (fond transparent)
  logo-mark.png        # emblème seul (header, footer, favicon)
  og-image.png         # image de partage 1200×630
```

## Identité de marque

Logo officiel **Sentinel by Kayzen** (bouclier + aigle métallique) intégré :
fond blanc détouré → PNG transparents. L'emblème sert de marque dans le header,
le footer et le favicon ; le wordmark navy est réservé aux fonds clairs
(`logo-full.png`).

## Code source & qualité

Le code de Sentinel est **public** sous **Functional Source License 1.1, MIT Future
License** (FSL-1.1-MIT, voir [`LICENSE`](LICENSE)) : vous pouvez le lire, l'étudier,
le modifier et l'utiliser en interne, pour l'enseignement, la recherche ou des
prestations rendues à un client. **Il est interdit de l'exploiter dans un produit ou
service commercial concurrent de Sentinel.** Chaque version devient automatiquement
disponible sous licence MIT deux ans après sa publication.

Chaîne de vérification **100 % open source**, exécutée en CI sur chaque PR
([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) :

| Étape | Outil | Rôle |
|---|---|---|
| Types | `tsc` | typage strict |
| Lint | ESLint + `eslint-plugin-security` | qualité + patterns dangereux |
| SAST | Semgrep (OWASP Top 10, React, Next.js, secrets) | analyse statique |
| Secrets | gitleaks | fuite de secrets dans git |
| Dépendances | OSV-Scanner + `npm audit` | CVE des paquets |
| MàJ | Dependabot | mises à jour de sécurité |

En local : `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`.
Contribuer : [`CONTRIBUTING.md`](CONTRIBUTING.md) · Sécurité : [`SECURITY.md`](SECURITY.md).

## À personnaliser avant mise en ligne

- **Pages légales** — la structure est en place, mais chaque champ `[À COMPLÉTER]`
  (SIRET, hébergeur, DPO, durées…) doit être renseigné et **relu par un juriste**.
  Ces pages sont volontairement en `noindex` tant qu'elles ne sont pas finalisées.
- **Tarifs** (`components/Pricing.tsx`) — valeurs indicatives à valider.
- **Contact** — `contact@kayzen-lyon.fr` en `mailto` ; brancher un vrai formulaire /
  l'URL de la plateforme self-service.
- **Statistiques du hero** (100+, 24/7…) — à remplacer par des chiffres vérifiables.

## Licence

[FSL-1.1-MIT](LICENSE) © 2026 Tarek BELHADJ (Kayzen Web). Composants tiers adaptés : voir [NOTICE](NOTICE).

---

<!-- kayzen-ecosysteme -->
## Écosystème KAYZEN

Ce projet fait partie des outils publiés par [KAYZEN](https://www.kayzen-lyon.com), agence web et studio produit à Lyon (Tarek Belhadj).
Autres outils : [Kleaner](https://kleaner.kayzen-lyon.com) (nettoyeur PC) · [KAYZEN Flux](https://flux.kayzen-lyon.com) (vidéos et musiques) · [DocuSûr](https://docusur.kayzen-lyon.com) (PDF locaux) · [Kreate](https://kreate.kayzen-lyon.com) (DESIGN.md) · [Konsent](https://konsent.kayzen-lyon.com) (audit RGPD) · [Kloud](https://kloud.kayzen-lyon.com) (Telegram en lecteur) · [Sillage](https://sillage.kayzen-lyon.com) (audience sans cookie) · [Nexus](https://nexus.kayzen-lyon.com) (SEO et IA) · [Sentinel](https://sentinel.kayzen-lyon.com) (pentest IA) · [Omnillink](https://omnillink.kayzen-lyon.com) (API de liens) · [Kosmos](https://kosmos.kayzen-lyon.com) (astronomie).

Un site, une application ou un outil sur mesure ? [Parlons-en](https://www.kayzen-lyon.com/contact) · contact@kayzen-lyon.fr
