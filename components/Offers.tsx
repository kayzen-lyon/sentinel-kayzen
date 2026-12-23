import Link from "next/link";

const MANAGED = [
  "Audit mené et interprété par les experts Kayzen",
  "Périmètre, règles d'engagement et priorités définis avec vous",
  "Rapport de pentest commenté + restitution",
  "Plan de remédiation priorisé et accompagnement des correctifs",
  "Idéal pour audits ponctuels, conformité et due diligence",
];

const PLATFORM = [
  "Un scan gratuit par mois, puis 9,90 € le scan supplémentaire",
  "Pro, 49 € par mois : 10 scans, 3 domaines, contrôle automatique mensuel",
  "Premium, 99 € par mois : scans sans limite de volume, 10 domaines, contrôle chaque semaine ou chaque jour",
  "Alertes par e-mail si l'état de sécurité se dégrade",
];

export default function Offers() {
  return (
    <section id="plateforme" className="border-t border-border py-24">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Deux façons de travailler avec nous</span>
          <h2
            className="mt-4 font-heading font-bold text-fg"
            data-size="4xl"
          >
            Un scan en ligne, ou un pentest avec nos experts
          </h2>
          <p className="mt-4 text-lg text-muted">
            Faites piloter votre sécurité par Kayzen, ou prenez la main vous-même.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <article className="card p-8">
            <span className="eyebrow !text-safe">Pentest, sur devis</span>
            <h3 className="mt-3 font-heading text-2xl font-semibold text-fg">
              Sentinel piloté par Kayzen
            </h3>
            <p className="mt-3 text-muted">
              Nos experts exploitent Sentinel pour vous et transforment les
              résultats en décisions. Vous recevez un vrai pentest, pas une liste
              d'alertes brutes.
            </p>
            <ul className="mt-6 space-y-3">
              {MANAGED.map((i) => (
                <Item key={i} accent="safe">{i}</Item>
              ))}
            </ul>
            <a href="#contact" className="btn btn-primary mt-8 w-full sm:w-auto">
              Demander un devis
            </a>
          </article>

          <article className="card border-brand/40 bg-brand/[0.04] p-8">
            <span className="eyebrow">Plateforme self-service</span>
            <h3 className="mt-3 font-heading text-2xl font-semibold text-fg">
              Sentinel en autonomie
            </h3>
            <p className="mt-3 text-muted">
              Scannez votre site quand vous le souhaitez, ou laissez Sentinel le recontrôler
              et vous écrire. Vous payez à l&apos;unité ou par abonnement, sans engagement.
            </p>
            <ul className="mt-6 space-y-3">
              {PLATFORM.map((i) => (
                <Item key={i} accent="brand">{i}</Item>
              ))}
            </ul>
            <Link href="/signup" className="btn btn-ghost mt-8 w-full sm:w-auto">
              Scanner mon site maintenant
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}

function Item({
  children,
  accent,
}: {
  children: React.ReactNode;
  accent: "safe" | "brand";
}) {
  return (
    <li className="flex items-start gap-3">
      <span
        className="mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full"
        data-tint="soft" data-tone={accent === "brand" ? "brand-light" : "safe"}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m5 12 4 4 10-10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-[0.95rem] leading-relaxed text-muted">{children}</span>
    </li>
  );
}
