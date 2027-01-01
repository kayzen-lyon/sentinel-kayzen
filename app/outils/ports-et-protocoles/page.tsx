import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PortReference from "@/components/outils/PortReference";
import { PORTS, enClair } from "@/lib/ports";
import { PARTAGE } from "@/lib/partage";

export const metadata: Metadata = {
  title: "Ports et protocoles à connaître",
  description:
    "Référence gratuite des ports et protocoles réseau : usage de chacun et remplacement chiffré de chaque protocole en clair (FTP, Telnet, HTTP, SNMP…). Cherchable et filtrable.",
  alternates: { canonical: "/outils/ports-et-protocoles" },
  openGraph: {
    ...PARTAGE,
    url: "/outils/ports-et-protocoles",
    title: "Ports et protocoles à connaître — Sentinel by Kayzen",
    description: "L'usage de chaque port et le remplacement sécurisé des protocoles en clair. Gratuit, cherchable.",
  },
};

const SITE = "https://sentinel.kayzen-lyon.com";

export default function PagePorts() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Outils", item: `${SITE}/outils` },
          { "@type": "ListItem", position: 3, name: "Ports et protocoles", item: `${SITE}/outils/ports-et-protocoles` },
        ],
      },
      {
        "@type": "LearningResource",
        name: "Ports et protocoles à connaître",
        learningResourceType: "Référence interactive",
        isAccessibleForFree: true,
        teaches: "Les ports réseau courants, leur usage et le remplacement chiffré des protocoles en clair",
        url: `${SITE}/outils/ports-et-protocoles`,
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
            <li aria-current="page" className="text-fg">Ports et protocoles</li>
          </ol>
        </nav>

        <span className="eyebrow mt-6 block">Référence gratuite</span>
        <h1 className="mt-4 max-w-3xl font-heading font-bold text-fg" data-size="4xl">
          Ports et protocoles à connaître
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Les ports réseau les plus courants, ce que chacun transporte, et surtout le remplacement
          chiffré des {enClair()} protocoles qui circulent en clair. Filtrez la liste ou cherchez un numéro,
          un nom ou un usage.
        </p>

        <PortReference />

        <p className="mt-10 max-w-3xl rounded-lg border border-border bg-sunken px-4 py-3 text-sm text-muted">
          Un protocole « en clair » transmet ses données sans chiffrement : n&apos;importe qui sur le chemin
          réseau peut les lire. Sur Internet ou un réseau non maîtrisé, préférez toujours la variante chiffrée.
          Pour aller plus loin, lisez le cours{" "}
          <Link href="/blog/en-tetes-de-securite-http" className="text-brand-light hover:underline">
            sur les en-têtes de sécurité HTTP
          </Link>{" "}
          et{" "}
          <Link href="/blog/https-et-certificats" className="text-brand-light hover:underline">
            HTTPS et certificats
          </Link>.
        </p>

        <p className="mt-6 text-xs text-subtle">
          Numéros de ports : valeurs standard du registre IANA. {PORTS.length} protocoles répertoriés.
        </p>
      </main>
      <Footer />
    </>
  );
}
