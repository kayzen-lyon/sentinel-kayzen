"use client";

/**
 * Lien permanent « Gérer mes cookies » du pied de page : il rouvre le panneau de réglages
 * du bandeau (écouté par CookieBanner). Retrait du consentement aussi simple d'accès que
 * le bandeau lui-même.
 */
export default function CookieSettingsLink() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("kayzen:open-cookie-settings"))}
      className="inline-flex min-h-11 items-center text-xs text-white/75 transition-colors hover:text-white"
    >
      <span className="link-grow">Gérer mes cookies</span>
    </button>
  );
}
