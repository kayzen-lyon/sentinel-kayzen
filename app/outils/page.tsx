import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { OUTILS } from "@/lib/outils";
import { PARTAGE } from "@/lib/partage";

export const metadata: Metadata = {
  title: "Outils de cybersécurité gratuits",
  description:
    "Des outils interactifs gratuits pour apprendre et réviser la cybersécurité : référence des ports et protocoles, simulateur de pare-feu, matrice MITRE ATT&CK, suivi des fuites. Sans compte.",
  alternates: { canonical: "/outils" },
  openGraph: {
    ...PARTAGE,
    url: "/outils",
    title: "Outils de cybersécurité gratuits — Sentinel by Kayzen",
    description: "Ports et protocoles, simulateur de pare-feu, matrice ATT&CK, suivi des fuites. Gratuit, sans compte.",
  },
};

export default function OutilsHome() {
  return (
    <>
      <Header />
      <main id="contenu" className="container-x py-14 pt-24">
        <span className="eyebrow">Gratuit, sans compte</span>
        <h1 className="mt-4 max-w-3xl font-heading font-bold text-fg" data-size="4xl">
          Outils de cybersécurité
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Des outils interactifs pour apprendre, réviser et vérifier, directement dans votre navigateur.
          Rien à installer, aucun compte : ces ressources resteront toujours gratuites.
        </p>

        <ul className="mt-12 grid gap-6 sm:grid-cols-2">
          {OUTILS.map((o) => {
            const inner = (
              <>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-heading text-xl font-semibold text-fg">{o.titre}</h2>
                  {!o.dispo && (
                    <span className="shrink-0 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-subtle">
                      Bientôt
                    </span>
                  )}
                </div>
                <p className="mt-2 flex-1 text-sm text-muted">{o.accroche}</p>
                {o.dispo && (
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-light">
                    Ouvrir l&apos;outil
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                )}
              </>
            );
            return (
              <li key={o.slug} className="flex">
                {o.dispo ? (
                  <Link href={`/outils/${o.slug}`} className="card flex w-full flex-col p-6">
                    {inner}
                  </Link>
                ) : (
                  <div className="card flex w-full flex-col p-6 opacity-70">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>

        <section className="card mt-12 flex flex-col gap-4 p-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold text-fg">Et votre site, il en est où ?</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Le premier scan de sécurité est gratuit chaque mois, sans carte bancaire : note, failles et corrections.
            </p>
          </div>
          <Link href="/signup" className="btn btn-primary shrink-0">Scanner mon site</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
