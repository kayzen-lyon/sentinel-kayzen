"use client";

import { useMemo, useState } from "react";
import { TACTIQUES, chercherTactiques, type Technique } from "@/lib/attack";

type Selection = { tactique: string; technique: Technique } | null;

/** Matrice MITRE ATT&CK interactive : colonnes de tactiques, techniques cliquables, 100 % côté client. */
export default function ThreatMatrix() {
  const [recherche, setRecherche] = useState("");
  const [selection, setSelection] = useState<Selection>(null);
  const tactiques = useMemo(() => chercherTactiques(TACTIQUES, recherche), [recherche]);
  const nbTechniques = tactiques.reduce((n, t) => n + t.techniques.length, 0);

  return (
    <div className="mt-8">
      <div className="max-w-md">
        <label htmlFor="recherche-attack" className="block text-sm font-medium text-fg">
          Rechercher une tactique ou une technique
        </label>
        <input
          id="recherche-attack"
          type="search"
          inputMode="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="ex. hameçonnage, rançon, T1566…"
          className="mt-2 w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-fg outline-none placeholder:text-subtle focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30"
        />
        <p className="mt-3 text-sm text-subtle" role="status" aria-live="polite">
          {tactiques.length} tactique{tactiques.length > 1 ? "s" : ""}, {nbTechniques} technique
          {nbTechniques > 1 ? "s" : ""}.
        </p>
      </div>

      {selection && (
        <div className="mt-6 rounded-xl border border-brand/40 bg-sunken p-5" role="region" aria-label="Détail de la technique">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="eyebrow block">{selection.tactique}</span>
              <h2 className="mt-1 font-heading text-lg font-bold text-fg">
                <span className="font-mono text-sm font-semibold text-brand-light">{selection.technique.id}</span>{" "}
                · {selection.technique.nom}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelection(null)}
              className="min-h-9 shrink-0 rounded-full border border-border px-3 text-sm text-muted hover:bg-hover"
              aria-label="Fermer le détail"
            >
              Fermer
            </button>
          </div>
          <p className="mt-3 text-sm text-muted">{selection.technique.description}</p>
          <div className="mt-4 rounded-lg border border-border bg-card p-4">
            <span
              className="inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold"
              data-tint="outline"
              data-tone="safe"
            >
              Défense
            </span>
            <p className="mt-2 text-sm text-fg">{selection.technique.defense}</p>
          </div>
        </div>
      )}

      {tactiques.length === 0 ? (
        <p className="mt-6 rounded-lg border border-border bg-sunken px-4 py-6 text-center text-sm text-muted">
          Aucune tactique ni technique pour « {recherche} ».
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto pb-4">
          <ol className="flex min-w-max gap-3" aria-label="Tactiques ATT&CK, dans l'ordre de la chaîne d'attaque">
            {tactiques.map((tactique) => (
              <li key={tactique.id} className="flex w-56 shrink-0 flex-col">
                <div className="rounded-t-lg border border-border bg-sunken px-3 py-2.5">
                  <h3 className="text-sm font-semibold text-fg">{tactique.nom}</h3>
                  <p className="mt-0.5 text-[0.7rem] leading-snug text-subtle">{tactique.objectif}</p>
                </div>
                <ul className="flex flex-1 flex-col gap-2 rounded-b-lg border border-t-0 border-border bg-card/40 p-2">
                  {tactique.techniques.map((technique) => {
                    const actif = selection?.technique.id === technique.id;
                    return (
                      <li key={technique.id}>
                        <button
                          type="button"
                          onClick={() => setSelection({ tactique: tactique.nom, technique })}
                          aria-pressed={actif}
                          className={`w-full rounded-md border px-2.5 py-2 text-left text-xs transition-colors ${
                            actif
                              ? "border-brand bg-brand text-white"
                              : "border-border bg-card text-fg hover:border-brand/50 hover:bg-hover"
                          }`}
                        >
                          <span className={`block font-mono text-[0.68rem] ${actif ? "text-white/80" : "text-subtle"}`}>
                            {technique.id}
                          </span>
                          <span className="mt-0.5 block font-medium leading-snug">{technique.nom}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
