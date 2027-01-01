import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BreachTracker from "@/components/outils/BreachTracker";
import { FUITES } from "@/lib/fuites";
import { PARTAGE } from "@/lib/partage";

export const metadata: Metadata = {
  title: "Suivi des grandes fuites de données",
  description:
    "Les grandes fuites de données marquantes, leur ampleur et les informations exposées, expliquées simplement. Et comment vérifier gratuitement si votre adresse e-mail est concernée.",
  alternates: { canonical: "/outils/suivi-des-fuites" },
  openGraph: {
    ...PARTAGE,
    url: "/outils/suivi-des-fuites",
    title: "Suivi des grandes fuites de données — Sentinel by Kayzen",
    description: "Les fuites marquantes, leur ampleur, les données exposées. Et comment savoir si vous êtes concerné.",
  },
};

const SITE = "https://sentinel.kayzen-lyon.com";

export default function PageFuites() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Outils", item: `${SITE}/outils` },
          { "@type": "ListItem", position: 3, name: "Suivi des fuites", item: `${SITE}/outils/suivi-des-fuites` },
        ],
      },
      {
        "@type": "LearningResource",
        name: "Suivi des grandes fuites de données",
        learningResourceType: "Référence",
        isAccessibleForFree: true,
        teaches: "L'ampleur et la nature des grandes fuites de données, et comment vérifier si l'on est concerné",
        url: `${SITE}/outils/suivi-des-fuites`,
      },
    ],
  };
  const ld = JSON.stringify(jsonLd).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <Header />
      <main id="contenu" className="container-x py-14 pt-24">
        <nav aria-label="Fil d'Ariane" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-fg">Accueil</Link></li>
            <li aria-hidden="true" className="text-subtle">›</li>
            <li><Link href="/outils" className="hover:text-fg">Outils</Link></li>
            <li aria-hidden="true" className="text-subtle">›</li>
            <li aria-current="page" className="text-fg">Suivi des fuites</li>
          </ol>
        </nav>

        <span className="eyebrow mt-6 block">Référence gratuite</span>
        <h1 className="mt-4 max-w-3xl font-heading font-bold text-fg" data-size="4xl">
          Suivi des grandes fuites de données
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Quelques-unes des fuites les plus marquantes, leur ampleur et les informations exposées.
          De quoi mesurer le phénomène — et, surtout, savoir comment vérifier si votre propre adresse
          e-mail a été concernée.
        </p>

        <BreachTracker />

        <p className="mt-10 max-w-3xl rounded-lg border border-border bg-sunken px-4 py-3 text-sm text-muted">
          La leçon de ces incidents : un mot de passe unique par service et la double authentification
          limitent fortement les dégâts quand un site fuite. Pour vous mettre à l&apos;abri, lisez le cours{" "}
          <Link href="/blog/mots-de-passe-solides" className="text-brand-light hover:underline">
            sur les mots de passe solides
          </Link>{" "}
          et{" "}
          <Link href="/blog/double-authentification" className="text-brand-light hover:underline">
            la double authentification
          </Link>.
        </p>

        <p className="mt-6 text-xs text-subtle">
          {FUITES.length} fuites présentées. Chiffres largement rapportés par les entreprises concernées et la
          presse ; ordres de grandeur. Ce n&apos;est pas un flux temps réel.
        </p>
      </main>
      <Footer />
    </>
  );
}
