"use client";

import { useMemo, useState } from "react";
import { PORTS, filtrerPorts, type FiltrePort } from "@/lib/ports";

const FILTRES: { id: FiltrePort; label: string }[] = [
  { id: "tous", label: "Tous" },
  { id: "clair", label: "En clair (à remplacer)" },
  { id: "securise", label: "Chiffrés" },
];

const TAG: Record<string, { label: string; tone: "safe" | "risk" | "warn" }> = {
  securise: { label: "Chiffré", tone: "safe" },
  clair: { label: "En clair", tone: "risk" },
  variable: { label: "Selon config.", tone: "warn" },
};

/** Référence interactive des ports et protocoles : recherche + filtre, 100 % côté client. */
export default function PortReference() {
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<FiltrePort>("tous");
  const resultats = useMemo(() => filtrerPorts(PORTS, filtre, recherche), [filtre, recherche]);

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1">
          <label htmlFor="recherche-port" className="block text-sm font-medium text-fg">
            Rechercher un port, un protocole ou un usage
          </label>
          <input
            id="recherche-port"
            type="search"
            inputMode="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="ex. 443, SSH, base de données…"
            className="mt-2 w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-fg outline-none placeholder:text-subtle focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30"
          />
        </div>
        <div role="group" aria-label="Filtrer par chiffrement" className="flex flex-wrap gap-2">
          {FILTRES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFiltre(f.id)}
              aria-pressed={filtre === f.id}
              className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                filtre === f.id ? "border-brand bg-brand text-white" : "border-border text-muted hover:bg-hover"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-subtle" role="status" aria-live="polite">
        {resultats.length} protocole{resultats.length > 1 ? "s" : ""} affiché{resultats.length > 1 ? "s" : ""}.
      </p>

      {resultats.length === 0 ? (
        <p className="mt-6 rounded-lg border border-border bg-sunken px-4 py-6 text-center text-sm text-muted">
          Aucun résultat pour « {recherche} ».
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">Ports, protocoles, usage et remplacement sécurisé</caption>
            <thead>
              <tr className="bg-sunken text-left text-xs uppercase tracking-wide text-subtle">
                <th scope="col" className="px-4 py-3 font-semibold">Port</th>
                <th scope="col" className="px-4 py-3 font-semibold">Protocole</th>
                <th scope="col" className="px-4 py-3 font-semibold">Usage</th>
                <th scope="col" className="px-4 py-3 font-semibold">Chiffrement</th>
                <th scope="col" className="px-4 py-3 font-semibold">Remplacement sécurisé</th>
              </tr>
            </thead>
            <tbody>
              {resultats.map((e) => {
                const tag = TAG[e.chiffrement];
                return (
                  <tr key={`${e.port}-${e.protocol}`} className="border-t border-border align-top">
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums text-fg">
                      {e.port}
                      <span className="mt-0.5 block text-[0.7rem] font-normal text-subtle">{e.transport.join(" / ")}</span>
                    </td>
                    <td className="px-4 py-3 font-medium text-fg">{e.protocol}</td>
                    <td className="px-4 py-3 text-muted">{e.usage}</td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold"
                        data-tint="outline"
                        data-tone={tag.tone}
                      >
                        {tag.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">{e.remplacement ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
