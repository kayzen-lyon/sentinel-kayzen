import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FirewallSim from "@/components/outils/FirewallSim";
import { PARTAGE } from "@/lib/partage";

export const metadata: Metadata = {
  title: "Simulateur de pare-feu",
  description:
    "Simulateur de pare-feu gratuit : écrivez des règles, envoyez des paquets de test et voyez laquelle décide. Comprenez l'ordre des règles et la politique par défaut, directement dans le navigateur.",
  alternates: { canonical: "/outils/simulateur-pare-feu" },
  openGraph: {
    ...PARTAGE,
    url: "/outils/simulateur-pare-feu",
    title: "Simulateur de pare-feu — Sentinel by Kayzen",
    description: "Écrivez des règles, envoyez des paquets, voyez laquelle décide. Gratuit, dans le navigateur.",
  },
};

const SITE = "https://sentinel.kayzen-lyon.com";

export default function PageSimulateur() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Outils", item: `${SITE}/outils` },
          { "@type": "ListItem", position: 3, name: "Simulateur de pare-feu", item: `${SITE}/outils/simulateur-pare-feu` },
        ],
      },
      {
        "@type": "LearningResource",
        name: "Simulateur de pare-feu",
        learningResourceType: "Simulateur interactif",
        isAccessibleForFree: true,
        teaches: "Le fonctionnement des règles de pare-feu, l'importance de leur ordre et la politique par défaut",
        url: `${SITE}/outils/simulateur-pare-feu`,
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
            <li aria-current="page" className="text-fg">Simulateur de pare-feu</li>
          </ol>
        </nav>

        <span className="eyebrow mt-6 block">Outil gratuit</span>
        <h1 className="mt-4 max-w-3xl font-heading font-bold text-fg" data-size="4xl">
          Simulateur de pare-feu
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Un pare-feu décide quels paquets passent et lesquels sont rejetés, en suivant une liste de
          règles de haut en bas. Construisez vos règles, envoyez les paquets de test et observez, en
          direct, laquelle décide et pourquoi. Tout se passe dans votre navigateur.
        </p>

        <FirewallSim />

        <p className="mt-10 max-w-3xl rounded-lg border border-border bg-sunken px-4 py-3 text-sm text-muted">
          À retenir : la <strong className="font-semibold text-fg">première règle qui correspond l&apos;emporte</strong>,
          donc placez le plus spécifique en haut. Et la{" "}
          <strong className="font-semibold text-fg">politique par défaut doit bloquer</strong> : on n&apos;autorise que
          ce qui est explicitement prévu. Pour aller plus loin, voyez l&apos;outil{" "}
          <Link href="/outils/ports-et-protocoles" className="text-brand-light hover:underline">
            Ports et protocoles
          </Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}
