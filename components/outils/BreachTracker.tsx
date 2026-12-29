"use client";

import { useMemo, useState } from "react";
import { FUITES, TYPES_DONNEES, chercherFuites, type TypeDonnee } from "@/lib/fuites";

/** Suivi des fuites : liste cherchable et filtrable des grandes fuites marquantes, 100 % côté client. */
export default function BreachTracker() {
  const [recherche, setRecherche] = useState("");
  const [type, setType] = useState<TypeDonnee | null>(null);
  const resultats = useMemo(() => chercherFuites(FUITES, recherche, type), [recherche, type]);

  return (
    <div className="mt-8">
      <div className="max-w-md">
        <label htmlFor="recherche-fuite" className="block text-sm font-medium text-fg">
          Rechercher une entreprise ou une année
        </label>
        <input
          id="recherche-fuite"
          type="search"
          inputMode="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="ex. Yahoo, 2017…"
          className="mt-2 w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-fg outline-none placeholder:text-subtle focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30"
        />
      </div>

      <div role="group" aria-label="Filtrer par type de donnée exposée" className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setType(null)}
          aria-pressed={type === null}
          className={`min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors ${
            type === null ? "border-brand bg-brand text-white" : "border-border text-muted hover:bg-hover"
          }`}
        >
          Tous les types
        </button>
        {TYPES_DONNEES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType((cur) => (cur === t ? null : t))}
            aria-pressed={type === t}
            className={`min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors ${
              type === t ? "border-brand bg-brand text-white" : "border-border text-muted hover:bg-hover"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-subtle" role="status" aria-live="polite">
        {resultats.length} fuite{resultats.length > 1 ? "s" : ""} affichée{resultats.length > 1 ? "s" : ""}
        {type ? ` exposant : ${type}` : ""}.
      </p>

      {resultats.length === 0 ? (
        <p className="mt-6 rounded-lg border border-border bg-sunken px-4 py-6 text-center text-sm text-muted">
          Aucune fuite ne correspond à ce filtre.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {resultats.map((f) => (
            <li key={`${f.entreprise}-${f.annee}`} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="font-heading text-lg font-bold text-fg">{f.entreprise}</h2>
                <span className="font-mono text-sm tabular-nums text-subtle">{f.annee}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-brand-light">{f.ampleur}</p>
              <p className="mt-2 text-sm text-muted">{f.description}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Données exposées">
                {f.donnees.map((d) => (
                  <li
                    key={d}
                    className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium"
                    data-tint="outline"
                    data-tone={
                      d === "Cartes bancaires" || d === "Passeports / pièces d'identité"
                        ? "risk"
                        : d === "Mots de passe"
                          ? "warn"
                          : "muted"
                    }
                  >
                    {d}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 rounded-xl border border-brand/40 bg-sunken p-5">
        <h2 className="font-heading text-base font-bold text-fg">Votre adresse est-elle concernée ?</h2>
        <p className="mt-1.5 text-sm text-muted">
          Ce suivi présente des incidents marquants ; il ne dit pas si <em>votre</em> adresse a fuité. Pour
          cela, testez-la gratuitement sur Have I Been Pwned, le service de référence qui recense les fuites.
        </p>
        <a
          href="https://haveibeenpwned.com"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost mt-3 inline-flex min-h-10 items-center text-sm"
        >
          Vérifier sur haveibeenpwned.com →
        </a>
      </div>
    </div>
  );
}
