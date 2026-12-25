/* Premier écran — hero façon Nexus (groupe KAYZEN) : bande navy (.band-dark),
   badge, H1 Outfit 800 blanc + accent orange, formulaire de scan, puces de
   réassurance, et à droite la porte de coffre (HeroCoffre). Les couleurs viennent
   des tokens remappés par .band-dark ; styles dans globals.css (.hero-*). */
import { BrandLogo } from "@/components/BrandLogo";
import HeroCoffre from "@/components/HeroCoffre";
import { CONFIANCE, H1_ACCUEIL } from "@/lib/accueil";

export default function Hero() {
  return (
    <section id="contenu" className="band-dark hero-band">
      <div className="container-x">
        <div className="hero-grille">
          <div className="hero-inner">
            <p className="hero-badge">
              <BrandLogo width={20} height={20} fetchPriority="high" />
              Cybersécurité offensive · Groupe KAYZEN
            </p>

            <h1 className="hero-h1" data-size="hero">
              {H1_ACCUEIL.debut} <span className="hero-accent">{H1_ACCUEIL.fin}</span>
            </h1>

            <p className="hero-lede">
              Un scan donne une note à votre site, liste les failles détectées et explique
              comment corriger chacune. Un scan gratuit par mois, puis 9,90 € le scan ou une
              surveillance automatique. Pour aller plus loin, le test d&apos;intrusion se fait sur
              devis, uniquement sur les domaines que vous autorisez par écrit.
            </p>

            <form action="/signup" method="get" className="hero-form" aria-label="Scanner un site gratuitement">
              <span className="hero-field">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18" />
                </svg>
                <input
                  type="url"
                  name="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://www.monsite.fr"
                  aria-label="URL du site à scanner"
                  className="input hero-input"
                />
              </span>
              <button type="submit" className="btn btn-primary btn-lg hero-submit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                Scanner mon site gratuitement
              </button>
            </form>

            <ul className="hero-reassure">
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m5 13 4 4L19 7" />
                </svg>
                Un scan gratuit par mois, sans carte bancaire
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 3 4 6v5c0 5 3.4 8.3 8 10 4.6-1.7 8-5 8-10V6l-8-3Z" />
                </svg>
                Pentest : uniquement les domaines autorisés par écrit
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                  <path d="M5 3h9l5 5v13H5z" />
                </svg>
                Note, failles détectées et corrections
              </li>
            </ul>
          </div>
          <HeroCoffre />
        </div>

        <dl className="hero-stats grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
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
