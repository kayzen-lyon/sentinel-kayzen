import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScanResultView from "@/components/dashboard/ScanResultView";
import { auditExemple, DOMAINE_EXEMPLE } from "@/lib/exemple";
import { OFFRES } from "@/lib/offres";

export const metadata: Metadata = {
  title: "Exemple d'audit de sécurité complet",
  description: "Lisez un audit de sécurité Sentinel complet avant d'acheter : note, failles classées par gravité, explications et corrections prêtes à copier. Exemple fictif.",
  alternates: { canonical: "/exemple-audit" },
};

export default function PageExemple() {
  return (
    <>
      <Header />
      <main id="contenu" className="container-x py-14">
        <span className="eyebrow">Démonstration</span>
        <h1 className="mt-4 max-w-3xl font-heading font-bold text-fg" data-size="4xl">
          Voici le rapport que vous recevez
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Chaque scan, gratuit ou payant, donne ce niveau de détail : ce qui ne va pas, pourquoi c&apos;est grave et comment le corriger. Ouvrez les onglets, tout est consultable.
        </p>
        <p role="note" className="mt-6 max-w-3xl rounded-lg border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-fg">
          <strong>Exemple fictif.</strong> La boutique « {DOMAINE_EXEMPLE} » n&apos;existe pas et ces failles ont été inventées pour la démonstration. La note est calculée comme pour un vrai site.
        </p>
        <div className="mt-8">
          <ScanResultView result={auditExemple()} />
        </div>
        <section className="card mt-12 p-8 text-center" aria-labelledby="suite">
          <h2 id="suite" className="font-heading text-2xl font-bold text-fg">
            Et votre site ?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-muted">
            Le premier scan du mois est gratuit. Ensuite, {OFFRES.scan.prix} par scan, ou un abonnement à partir de {OFFRES.pro.prix} par mois.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href="/signup" className="btn btn-primary">Scanner mon site gratuitement</a>
            <a href="/tarifs" className="btn btn-ghost">Voir les tarifs</a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
