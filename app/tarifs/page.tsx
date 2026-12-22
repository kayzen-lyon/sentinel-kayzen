import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Pricing from "@/components/Pricing";

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Sentinel : un scan de sécurité gratuit par mois, 9,90 € le scan supplémentaire, Pro à 49 € et Premium à 99 € par mois avec surveillance automatique.",
  alternates: { canonical: "/tarifs" },
};

export default function PageTarifs() {
  return (
    <>
      <Header />
      <main id="contenu">
        <Pricing page />
      </main>
      <Footer />
    </>
  );
}
