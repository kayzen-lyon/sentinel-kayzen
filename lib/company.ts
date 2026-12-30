/**
 * Coordonnées de l'éditeur — source unique, alignée sur kayzen-lyon.com
 * (src/lib/constants.ts). `address` = locaux (visite, carte, fiche Google) ;
 * le siège social ne figure que dans les documents juridiques (/mentions-legales).
 */
export const COMPANY = {
  name: "KAYZEN",
  product: "Sentinel",
  // Nom affiché (pied de page) ; l’identité complète figure dans /mentions-legales : entrepreneur
  // individuel exerçant sous le nom commercial KAYZEN.
  legalName: "KAYZEN EI",
  site: "https://sentinel.kayzen-lyon.com",
  agency: "https://www.kayzen-lyon.com",
  email: "contact@kayzen-lyon.fr",
  phone: "04 87 77 68 61",
  phoneHref: "tel:+33487776861",
  address: "6 rue Pierre Termier, 69009 Lyon",
  addressShort: "Lyon 9e, Auvergne-Rhône-Alpes",
  /** Réservation d'un échange et devis : pages de www, comme sur tous les sites du groupe. */
  bookingUrl: "https://www.kayzen-lyon.com/rendez-vous",
  quoteUrl: "https://www.kayzen-lyon.com/#devis",
  hours: "Lun — Ven, 9h — 19h",
  // Fiche d'établissement Google (CID stable), comme sur kayzen-lyon.com.
  mapsUrl: "https://maps.google.com/?cid=13733496944041442777",
  reviewsUrl: "https://maps.google.com/?cid=13733496944041442777",
  linkedin: "https://www.linkedin.com/in/kayzen-lyon/",
  twitter: "https://x.com/KayzenLyon",
  siret: "493 857 262 00098",
  siren: "493 857 262",
  ape: "62.01Z",
  hosting: "Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis",
  hostingUrl: "https://www.cloudflare.com",
  registrar: "IONOS SARL, 7 place de la Gare, 57200 Sarreguemines, France",
  registrarPhone: "0970 808 911",
  registrarUrl: "https://www.ionos.fr",
} as const;

/** Applications du groupe (pied de page), mêmes liens que kayzen-lyon.com. */
export const KAYZEN_APPS = [
  { name: "KAYZEN (agence)", href: "https://www.kayzen-lyon.com" },
  { name: "Nexus", href: "https://nexus.kayzen-lyon.com/" },
  { name: "Konforme", href: "https://konforme.kayzen-lyon.com/" },
  { name: "Konsent", href: "https://konsent.kayzen-lyon.com/#scan" },
  { name: "Sésame", href: "https://sesame.kayzen-lyon.com/" },
  { name: "Sésame Éclair", href: "https://eclair.kayzen-lyon.com/" },
  { name: "Kayzen VPN", href: "https://vpn.kayzen-lyon.com/" },
] as const;

/**
 * Neuf applications phares du groupe, en vignettes dans le pied de page. Vignettes locales : la CSP n'autorise que 'self'.
 * Le catalogue complet reste sur https://www.kayzen-lyon.com/produits.
 */
export const FLAGSHIP_APPS = [
  { name: "Em@il by KAYZEN", href: "https://email.kayzen-lyon.com/", thumb: "/groupe/email.webp" },
  { name: "UptoSell", href: "https://uptosell.kayzen-lyon.com/", thumb: "/groupe/uptosell.webp" },
  { name: "JURIS LIMEN", href: "https://juris.kayzen-lyon.com/", thumb: "/groupe/juris-limen.webp" },
  { name: "KAYZEN CRM", href: "https://crm.kayzen-lyon.com/", thumb: "/groupe/kayzen-crm.webp" },
  { name: "KAYZEN Inbox", href: "https://www.kayzen-lyon.com/portfolio/kayzen-inbox", thumb: "/groupe/kayzen-inbox.webp" },
  { name: "Kleaner by KAYZEN", href: "https://kleaner.kayzen-lyon.com/", thumb: "/groupe/kleaner.webp" },
  { name: "K. Zip", href: "https://zip.kayzen-lyon.com/", thumb: "/groupe/zip.webp" },
  { name: "KAYZ", href: "https://assistant.kayzen-lyon.com/", thumb: "/groupe/kayz.webp" },
  { name: "Kayzen Kloud", href: "https://kloud.kayzen-lyon.com/", thumb: "/groupe/kloud.webp" },
] as const;
