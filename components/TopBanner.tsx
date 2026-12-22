"use client";

import { useEffect, useState } from "react";
import { COMPANY } from "@/lib/company";

/**
 * Bandeau haut, même bandeau et même offre en cours que kayzen-lyon.com (src/components/layout/TopBanner.tsx).
 * Hauteur verrouillée sur --topbanner-h (36 px) : l'en-tête fixe et le contenu s'y calent, donc aucun
 * décalage de mise en page. Retiré sous 360 px de large (--topbanner-h vaut alors 0, voir globals.css).
 *
 * Remise de fin d'année de l'agence : -30 % jusqu'au 31/12/2026 inclus. Le puce disparaît seule
 * dès le 1er janvier 2027 (évalué dans le navigateur ; le HTML prérendu garde l'état du dernier build).
 */
const PROMO_END = Date.parse("2027-01-01T00:00:00+01:00");

export default function TopBanner() {
  const [promo, setPromo] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- date lue côté navigateur uniquement
    setPromo(Date.now() < PROMO_END);
  }, []);

  return (
    <aside
      className="site-topbanner no-print fixed inset-x-0 top-0 z-[60] flex h-[var(--topbanner-h)] items-center overflow-hidden bg-navy-deep max-[359.98px]:hidden"
      aria-label="Offre en cours"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-center gap-3 px-4 text-xs sm:px-6 md:text-sm">
        {promo && (
          <a
            href="https://www.kayzen-lyon.com/tarifs"
            className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gold px-2.5 py-0.5 font-heading font-bold text-navy-deep transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 hover:bg-white"
          >
            <span>−30 %</span>
            <span className="hidden md:inline">Création de sites · 31/12/2026</span>
            <span className="sr-only md:hidden">Création de sites · 31/12/2026</span>
          </a>
        )}
        <span className="truncate text-white/85">
          <span className="hidden sm:inline">Devis gratuit, réponse sous 24 h — paiement en trois étapes</span>
          <span className="sm:hidden">Devis gratuit sous 24 h</span>
        </span>
        <a
          href={COMPANY.quoteUrl}
          className="relative inline-flex items-center gap-1 whitespace-nowrap font-heading font-bold text-gold underline decoration-gold/40 underline-offset-4 transition-colors after:absolute after:-inset-x-1.5 after:-inset-y-2.5 hover:text-white hover:decoration-white"
        >
          Obtenir mon devis
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </aside>
  );
}
