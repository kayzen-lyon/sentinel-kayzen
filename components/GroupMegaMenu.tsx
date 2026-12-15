"use client";
/* eslint-disable @next/next/no-img-element -- aperçus locaux ; next/image impose un style en ligne que la CSP interdit */

import { useEffect, useRef, useState } from "react";
import { FLAGSHIP_APPS, COMPANY } from "@/lib/company";

/**
 * Méga-menu « Groupe KAYZEN » : mêmes structure et comportement que celui de kayzen-lyon.com
 * (colonnes, aperçu de l'entrée survolée ou ciblée au clavier, bandeau du bas avec le devis).
 * Les entrées mènent vers www et vers les autres applications du groupe.
 */

export type GroupMenuItem = { title: string; desc: string; href: string; thumb: string };

const W = "https://www.kayzen-lyon.com";

export const GROUP_COLUMNS: { title: string; items: GroupMenuItem[] }[] = [
  {
    title: "Agence KAYZEN",
    items: [
      { title: "Sites internet vitrines", desc: "Un site rapide, accessible et conçu pour vous apporter des demandes.", href: `${W}/services/sites-vitrines`, thumb: "/groupe/kayzen-web.webp" },
      { title: "Boutiques en ligne", desc: "Catalogue, paiement et gestion des commandes, avec des prix publiés.", href: `${W}/services/e-commerce`, thumb: "/groupe/kayzen-web.webp" },
      { title: "Applications métier et IA", desc: "Des outils sur mesure pour les tâches réelles de vos équipes.", href: `${W}/services/solutions-metiers-ia`, thumb: "/groupe/kayz.webp" },
      { title: "SEO et référencement", desc: "Être trouvé sur Google et dans les réponses des assistants IA.", href: `${W}/services/seo-referencement`, thumb: "/groupe/nexus.webp" },
      { title: "Sécurité et RGPD", desc: "Mise en conformité et protection de vos sites et données.", href: `${W}/services/securite-rgpd`, thumb: "/groupe/konsent.webp" },
      { title: "Tous les services", desc: "Les prestations de l'agence, avec leurs tarifs publiés.", href: `${W}/services`, thumb: "/groupe/kayzen-web.webp" },
    ],
  },
  {
    title: "Applications du groupe",
    items: [
      ...FLAGSHIP_APPS.map((a) => ({
        title: a.name,
        desc: "Une application du groupe KAYZEN.",
        href: a.href,
        thumb: a.thumb,
      })),
      { title: "Nexus", desc: "SEO et visibilité à l'ère de l'IA.", href: "https://nexus.kayzen-lyon.com/", thumb: "/groupe/nexus.webp" },
      { title: "Konforme", desc: "Mise en conformité accessibilité (EAA).", href: "https://konforme.kayzen-lyon.com/", thumb: "/groupe/konforme.webp" },
    ],
  },
];

const ITEMS = GROUP_COLUMNS.flatMap((c) => c.items);

export function GroupMegaPanel({ onClose, onEnter, onLeave }: { onClose: () => void; onEnter: () => void; onLeave: () => void }) {
  const [active, setActive] = useState(ITEMS[0].href);
  const preview = ITEMS.find((i) => i.href === active) ?? ITEMS[0];
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const hover = (href: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(href), 90);
  };

  return (
    <div
      data-mega-menu=""
      className="absolute left-0 top-full z-40 hidden w-full border-b border-border bg-card shadow-[var(--shadow-lg)] lg:block"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-[minmax(0,1fr)_18rem] gap-10 xl:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="grid grid-cols-2 gap-x-8">
            {GROUP_COLUMNS.map((col) => (
              <div key={col.title} role="group" aria-label={col.title}>
                <p className="mb-3 font-heading text-xs font-bold uppercase tracking-widest text-brand">{col.title}</p>
                <ul className="space-y-2">
                  {col.items.map((item) => (
                    <li key={item.title}>
                      <a
                        href={item.href}
                        onClick={onClose}
                        onMouseEnter={() => hover(item.href)}
                        onFocus={() => {
                          clearTimeout(timer.current);
                          setActive(item.href);
                        }}
                        className={`block text-sm transition-colors duration-200 ${active === item.href ? "text-fg" : "text-muted hover:text-fg"}`}
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div key={preview.href} aria-hidden="true">
            <div className="aspect-[3/2] overflow-hidden rounded-2xl bg-sunken">
              <img src={preview.thumb} alt="" width={400} height={225} decoding="async" className="h-full w-full object-cover object-top" />
            </div>
            <p className="mt-4 font-heading text-base font-bold text-fg">{preview.title}</p>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{preview.desc}</p>
          </div>
        </div>
        <div className="-mx-6 mt-6 flex flex-wrap items-center justify-between gap-4 rounded-b-xl border-t border-border bg-sunken px-6 py-4">
          <a href={`${W}/produits`} onClick={onClose} className="font-heading text-sm font-semibold text-brand hover:underline">
            Tous les produits KAYZEN
          </a>
          <a href={COMPANY.quoteUrl} onClick={onClose} className="inline-flex h-10 items-center rounded-full bg-brand px-5 font-heading text-sm font-bold text-white transition-colors hover:bg-brand-hover">
            Obtenir mon devis
          </a>
        </div>
      </div>
    </div>
  );
}
