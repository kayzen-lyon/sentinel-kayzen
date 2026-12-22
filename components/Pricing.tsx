import Link from "next/link";
import ComparatifOffres from "@/components/ComparatifOffres";
import { OFFRES } from "@/lib/offres";

type Carte = { nom: string; pour: string; prix: string; unite?: string; cta: string; href: string; points: string[]; fort?: boolean };

/** Les liens d'achat passent par /api/auth/kayzen : simples <a>, jamais préchargés. */
const CARTES: Carte[] = [
  {
    nom: "Gratuit", pour: "Pour voir où en est votre site", prix: "0 €", cta: "Faire mon scan gratuit", href: "/signup",
    points: ["1 scan complet par mois", "1 domaine", "Note, failles et corrections détaillées"],
  },
  {
    nom: OFFRES.scan.nom, pour: "Quand un scan suffit", prix: OFFRES.scan.prix, unite: OFFRES.scan.unite, cta: "Acheter un scan", href: "/api/auth/kayzen?suite=scan",
    points: ["1 scan de plus, sur le site de votre choix", "Le même rapport complet", "Sans abonnement, utilisable quand vous voulez"],
  },
  {
    nom: "Pro", pour: "Pour un site qui évolue", prix: OFFRES.pro.prix, unite: OFFRES.pro.unite, cta: "Choisir Pro", href: "/api/auth/kayzen?suite=pro",
    points: ["10 scans par mois", "3 domaines, 5 membres", "Contrôle automatique chaque mois", "Alerte par e-mail en cas de nouvelle faille grave"],
  },
  {
    nom: "Premium", pour: "Pour ne plus y penser", prix: OFFRES.premium.prix, unite: OFFRES.premium.unite, cta: "Choisir Premium", href: "/api/auth/kayzen?suite=premium", fort: true,
    points: ["Scans illimités", "10 domaines, 10 membres", "Contrôle automatique chaque semaine ou chaque jour", "Alerte par e-mail : nouvelle faille grave, certificat ou domaine bientôt expiré", "Surveillance quotidienne des ports et sous-domaines exposés"],
  },
];

export default function Pricing({ page = false }: { page?: boolean }) {
  const Titre = page ? "h1" : "h2";
  return (
    <section id="tarifs" className="border-t border-border py-24">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Tarifs</span>
          <Titre className="mt-4 font-heading font-bold text-fg" data-size="4xl">
            Un scan gratuit par mois. Payez seulement si vous en voulez plus.
          </Titre>
          <p className="mt-4 text-lg text-muted">
            Abonnements sans engagement, résiliables en ligne. Vous pouvez lire un rapport entier avant de payer.
          </p>
          <Link href="/exemple-audit" className="btn btn-ghost mt-6">
            Voir un exemple d&apos;audit complet
          </Link>
        </div>

        <div className="mt-14 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-4">
          {CARTES.map((p) => (
            <article key={p.nom} className={`card flex flex-col p-7 ${p.fort ? "border-brand/50 bg-brand/[0.05] shadow-[var(--shadow-brand)]" : ""}`}>
              <h3 className="font-heading text-xl font-semibold text-fg">{p.nom}</h3>
              <p className="mt-1 text-sm text-muted">{p.pour}</p>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="font-heading text-3xl font-bold text-fg">{p.prix}</span>
                {p.unite && <span className="text-sm text-subtle">{p.unite}</span>}
              </p>
              <a href={p.href} className={`btn mt-6 w-full ${p.fort ? "btn-primary" : "btn-ghost"}`}>
                {p.cta}
              </a>
              <ul className="mt-7 space-y-3 border-t border-border pt-7">
                {p.points.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-muted">
                    <svg className="mt-0.5 flex-none text-brand-light" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="m5 12 4 4 10-10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="card mt-6 flex flex-col gap-5 p-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-heading text-xl font-semibold text-fg">Audit managé et test d&apos;intrusion</h3>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Un test d&apos;intrusion mené et expliqué par KAYZEN, avec preuves, plan de correction et restitution. Sur devis, selon le périmètre.
            </p>
          </div>
          <Link href="/#contact" className="btn btn-ghost flex-none">
            Demander un devis
          </Link>
        </div>

        <p className="mx-auto mt-8 max-w-3xl text-center text-xs text-subtle">
          Prix nets : TVA non applicable, art. 293 B du CGI (art. L. 233-3 du CIBS à partir du 1er janvier 2027). Paiement et résiliation sur compte.kayzen-lyon.com.
          Le contrôle automatique demande une autorisation écrite du propriétaire du site, à déposer dans la console. Un scan détecte des faiblesses connues : il ne garantit pas l&apos;absence de faille.
        </p>
        <ComparatifOffres />
      </div>
    </section>
  );
}
