/**
 * Image de partage commune. Next.js remplace tout l'objet `openGraph` du layout
 * dès qu'une page définit le sien : chaque page doit donc reprendre ces champs.
 */
export const PARTAGE = {
  locale: "fr_FR",
  siteName: "Sentinel by Kayzen",
  images: [
    {
      url: "/og-image.png",
      width: 1200,
      height: 630,
      alt: "Sentinel by Kayzen — Pentest IA autonome",
    },
  ],
};
