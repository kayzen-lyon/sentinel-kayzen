/* Premier écran : hero « Ink Orbit » (composant 21st #36109) porté à la charte
   Sentinel et rendu CSP-propre (styles dans globals.css, cf. InkOrbitHero.tsx).
   Le blason de la marque est intégré dans l'eyebrow, les CTA sont de vrais liens
   (SEO + pas de fonction serveur→client), et le bandeau de chiffres factuels
   (lib/accueil.ts) est conservé sous le hero. */
import InkOrbitHero from "@/components/InkOrbitHero";
import { BrandLogo } from "@/components/BrandLogo";
import { CONFIANCE, H1_ACCUEIL } from "@/lib/accueil";
import { COMPANY } from "@/lib/company";

export default function Hero() {
  return (
    <section id="contenu">
      <InkOrbitHero
        theme="light"
        eyebrow={
          <>
            {/* blason de la marque (knockout transparent, servi par Next) */}
            <BrandLogo width={28} height={28} />
            Cybersécurité offensive · Groupe Kayzen
          </>
        }
        titleTop={H1_ACCUEIL.debut}
        /* une seule entrée : la ligne serif ne défile pas, le H1 reste stable (SEO + LCP) */
        titleAccent={[H1_ACCUEIL.fin]}
        description="Sentinel déploie des agents autonomes qui exécutent réellement votre application, exploitent les vulnérabilités et les prouvent par des PoC concrets, relus avant de vous être remontés. Uniquement sur les domaines que vous nous autorisez par écrit à tester."
        primaryCta="Scanner mon site gratuitement"
        primaryHref="/signup"
        secondaryCta="Réserver un échange de 30 min"
        secondaryHref={COMPANY.bookingUrl}
        /* pas de faux compteur de clients : on masque la ligne « preuve » */
        proof={null}
        /* pas de boîte de démo fabriquée */
        demoSteps={[]}
        sculptureSeed={7}
        sculptureInk="#1f3b61"
        sculptureLabel="SENTINEL · 3D"
        sculptureHint="Glissez pour tourner · Cliquez pour reforger"
      />

      <div className="container-x">
        <dl className="band-dark apv-stats grid grid-cols-2 gap-6 px-6 py-8 md:grid-cols-4 md:px-10">
          {CONFIANCE.map(({ valeur: n, libelle: l }) => (
            <div key={l} className="text-center">
              <dt className="font-heading text-3xl font-extrabold text-gold md:text-4xl">{n}</dt>
              <dd className="mt-1 text-sm text-muted">{l}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
