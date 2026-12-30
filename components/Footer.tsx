/* eslint-disable @next/next/no-img-element -- vignettes locales ; next/image impose un style en ligne que la CSP interdit */
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import { COMPANY, FLAGSHIP_APPS } from "@/lib/company";

/**
 * Pied de page en ligne, identique à celui de kayzen-lyon.com (guide docs/guide-footer-et-animations-kayzen.md) :
 * 1. contact sur une seule bande (e-mail, téléphone, bouton) ;
 * 2. six applications phares en vignettes, catalogue complet sur www ;
 * 3. marque + réseaux et plan du site de Sentinel en colonnes ;
 * 4. barre du bas : © et liens légaux (mentions, confidentialité, CGV, CGU, rétractation, cookies).
 * Pas de bloc d'adresse ni de carte : l'adresse du siège ne figure que dans les mentions légales.
 * Le libellé « Renoncer au contrat ici » est fixé par l'art. D. 221-5 du Code de la consommation.
 */

const COLS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Sentinel",
    links: [
      { label: "Le service", href: "/#service" },
      { label: "Plateforme", href: "/#plateforme" },
      { label: "Couverture OWASP", href: "/#couverture" },
      { label: "Tarifs", href: "/tarifs" },
      { label: "Exemple d'audit", href: "/exemple-audit" },
      { label: "Cours de cybersécurité", href: "/blog" },
      { label: "Outils gratuits", href: "/outils" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Plateforme",
    links: [
      { label: "Créer un compte", href: "/signup" },
      { label: "Connexion", href: "/login" },
      { label: "Console", href: "/dashboard" },
      { label: "Scanner un site", href: "/dashboard/scan" },
      { label: "Exemple de rapport", href: "/exemple-audit" },
    ],
  },
  {
    title: "Groupe KAYZEN",
    links: [
      { label: "Agence KAYZEN", href: COMPANY.agency },
      { label: "Nos produits", href: "https://www.kayzen-lyon.com/produits" },
      { label: "Tarifs de l'agence", href: "https://www.kayzen-lyon.com/tarifs" },
      { label: "Réserver un échange de 30 min", href: COMPANY.bookingUrl },
      { label: "Accessibilité", href: "/accessibilite" },
    ],
  },
];

const LEGAL = [
  { label: "Mentions légales", href: "/mentions-legales" },
  { label: "Confidentialité", href: "/confidentialite" },
  { label: "CGV", href: "/cgv" },
  { label: "CGU", href: "/cgu" },
  { label: "Renoncer au contrat ici", href: "/retractation" },
];

const GROUP_TITLE = "font-heading text-sm font-semibold text-white";
const social =
  "flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/75 transition-colors duration-200 hover:border-brand hover:bg-brand hover:text-white";

const isExternal = (href: string) => href.startsWith("http");

export default function Footer() {
  return (
    <footer className="bg-navy-deep text-white">
      {/* Avis demandé à tous, sans contrepartie : la gratuité ne dépend jamais d'un avis (règles de Google). */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <p className="max-w-3xl text-sm leading-relaxed text-white/80">
            <strong className="font-semibold text-white">{"Un scan de sécurité est gratuit chaque mois, sans carte bancaire."}</strong> {"Ce site vous a été utile ? Votre avis Google, positif ou non, aide d'autres personnes à nous découvrir."}
          </p>
          <div className="flex shrink-0 flex-wrap gap-x-6">
            <a href="https://www.kayzen-lyon.com/avis-google" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-gold-bright underline underline-offset-4 transition-colors hover:text-white">
              {"Laisser un avis Google"} <span className="sr-only">{"(nouvel onglet)"}</span>
            </a>
            <a href="https://www.kayzen-lyon.com/produits" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-gold-bright underline underline-offset-4 transition-colors hover:text-white">
              {"Tous les outils KAYZEN"} <span className="sr-only">{"(nouvel onglet)"}</span>
            </a>
          </div>
        </div>
      </div>
      {/* Ouverture : le contact, sur une seule bande. */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-8">
            <a href={`mailto:${COMPANY.email}`} className="break-words font-heading text-lg font-semibold tracking-tight text-white transition-colors hover:text-gold md:text-xl">
              {COMPANY.email}
            </a>
            <a href={COMPANY.phoneHref} className="font-heading text-lg font-semibold tracking-tight text-white/75 transition-colors hover:text-white md:text-xl">
              {COMPANY.phone}
            </a>
          </div>
          <a href={COMPANY.bookingUrl} className="btn btn-primary shrink-0 self-start lg:self-auto">
            Réserver un échange de 30 min
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-8 pt-12">
        {/* 1. Vitrine des applications du groupe */}
        <nav aria-label="Applications développées par KAYZEN">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-heading text-xl font-bold tracking-tight text-white">Nos applications</p>
              <p className="mt-1 max-w-xl text-sm text-white/65">
                Des applications conçues par notre équipe, avec un accès direct aux outils disponibles.
              </p>
            </div>
            <a
              href="https://www.kayzen-lyon.com/produits"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-gold transition-colors hover:text-white"
            >
              <span className="link-grow">Tous les produits</span>
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-9">
            {FLAGSHIP_APPS.map((app) => (
              <li key={app.name}>
                <a
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition-colors duration-200 hover:border-gold/50 focus-visible:border-gold"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-white/5">
                    <img
                      src={app.thumb}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={320}
                      height={200}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>
                  <div className="px-3 py-2.5">
                    <span className="text-sm font-medium leading-tight text-white/90 group-hover:text-white">{app.name}</span>
                    <span className="sr-only"> (nouvel onglet)</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* 2. Marque et plan du site */}
        <div className="mt-12 grid grid-cols-1 gap-10 border-t border-white/10 pt-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <BrandLogo width={40} height={40} loading="lazy" className="w-10 shrink-0 transition-transform duration-500 group-hover:scale-105" />
              <span className="flex flex-col leading-none">
                <span className="font-heading text-lg font-bold uppercase tracking-tight text-white">Sentinel</span>{" "}
                <span className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-white/70">by Kayzen</span>
                <span className="sr-only"> — accueil</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Scan de sécurité et test d’intrusion, une application du groupe KAYZEN.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <a href={COMPANY.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn de KAYZEN (nouvel onglet)" className={social}>
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.200 24 24 23.227 24 22.271V1.729C24 .774 23.200 0 22.222 0h.003z" />
                </svg>
              </a>
              <a href={COMPANY.twitter} target="_blank" rel="noopener noreferrer" aria-label="X de KAYZEN (nouvel onglet)" className={social}>
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path d="M18.244 2.250h3.308l-7.227 8.260 8.502 11.240H16.170l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {COLS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <p className={`${GROUP_TITLE} mb-2`}>{col.title}</p>
                <ul>
                  {col.links.map((l) => {
                    const cls = "flex min-h-11 items-center text-sm text-white/75 transition-colors duration-150 hover:text-white sm:min-h-8";
                    return (
                      <li key={l.label}>
                        {isExternal(l.href) ? (
                          <a href={l.href} target="_blank" rel="noopener noreferrer" className={cls}>
                            <span className="link-grow">{l.label}</span>
                            <span className="sr-only"> (nouvel onglet)</span>
                          </a>
                        ) : (
                          <Link href={l.href} className={cls}>
                            <span className="link-grow">{l.label}</span>
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* 3. Barre du bas : © et liens légaux. SIRET, TVA, hébergeur et registrar : /mentions-legales. */}
        <div className="mt-8 flex flex-col gap-2 border-t border-white/10 pt-4 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-white/75">© {new Date().getFullYear()} {COMPANY.legalName}</p>
          <ul className="flex flex-wrap items-center gap-x-5">
            {LEGAL.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center text-xs text-white/75 transition-colors hover:text-white">
                  <span className="link-grow">{l.label}</span>
                </Link>
              </li>
            ))}
            <li>
              <CookieSettingsLink />
            </li>
          </ul>
        </div>
      </div>

      {/* Signature en filigrane (texte posé en CSS, .apv-foot-mark). Décorative. */}
      <div aria-hidden="true" className="apv-foot-mark" />
    </footer>
  );
}
