import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ThreatMatrix from "@/components/outils/ThreatMatrix";
import { TACTIQUES, compterTechniques } from "@/lib/attack";
import { PARTAGE } from "@/lib/partage";

export const metadata: Metadata = {
  title: "Matrice MITRE ATT&CK en français",
  description:
    "Les 14 tactiques et les techniques d'attaque de MITRE ATT&CK, cliquables, avec une explication claire et la contre-mesure défensive de chacune. Gratuit, en français.",
  alternates: { canonical: "/outils/matrice-attack" },
  openGraph: {
    ...PARTAGE,
    url: "/outils/matrice-attack",
    title: "Matrice MITRE ATT&CK en français — Sentinel by Kayzen",
    description: "Tactiques et techniques d'attaque, cliquables, avec la défense associée. Gratuit, en français.",
  },
};

const SITE = "https://sentinel.kayzen-lyon.com";

export default function PageMatrice() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Outils", item: `${SITE}/outils` },
          { "@type": "ListItem", position: 3, name: "Matrice MITRE ATT&CK", item: `${SITE}/outils/matrice-attack` },
        ],
      },
      {
        "@type": "LearningResource",
        name: "Matrice MITRE ATT&CK en français",
        learningResourceType: "Référence interactive",
        isAccessibleForFree: true,
        teaches: "Les tactiques et techniques d'attaque de MITRE ATT&CK et les défenses associées",
        url: `${SITE}/outils/matrice-attack`,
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
            <li aria-current="page" className="text-fg">Matrice MITRE ATT&amp;CK</li>
          </ol>
        </nav>

        <span className="eyebrow mt-6 block">Référence gratuite</span>
        <h1 className="mt-4 max-w-3xl font-heading font-bold text-fg" data-size="4xl">
          Matrice MITRE ATT&amp;CK en français
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          MITRE ATT&amp;CK décrit comment les attaquants opèrent, étape par étape. Voici les{" "}
          {TACTIQUES.length} tactiques dans l&apos;ordre de la chaîne d&apos;attaque et {compterTechniques()} techniques
          notables. Cliquez une technique pour lire ce qu&apos;elle fait et comment s&apos;en défendre.
        </p>

        <ThreatMatrix />

        <p className="mt-10 max-w-3xl rounded-lg border border-border bg-sunken px-4 py-3 text-sm text-muted">
          Une « tactique » est un objectif de l&apos;attaquant (entrer, persister, exfiltrer…) ; une « technique » est
          une façon concrète d&apos;y parvenir. Comprendre cette grille aide à savoir où placer ses défenses. Pour la
          méthode d&apos;un test offensif encadré, lisez le cours{" "}
          <Link href="/blog/methodologie-pentest" className="text-brand-light hover:underline">
            sur la méthodologie du pentest
          </Link>.
        </p>

        <p className="mt-6 text-xs text-subtle">
          Identifiants (TA…, T…) : nomenclature officielle MITRE ATT&amp;CK Enterprise. Sélection pédagogique, non exhaustive.
        </p>
      </main>
      <Footer />
    </>
  );
}
