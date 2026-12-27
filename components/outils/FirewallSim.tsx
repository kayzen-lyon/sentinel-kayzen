"use client";

import { useMemo, useRef, useState } from "react";
import {
  SCENARIO,
  PORTS_COURANTS,
  evaluer,
  compterReussites,
  type Action,
  type Protocole,
  type Regle,
  type Zone,
} from "@/lib/pare-feu";

const ZONES: { valeur: Zone; label: string }[] = [
  { valeur: "internet", label: "Internet" },
  { valeur: "lan", label: "Réseau local" },
  { valeur: "tous", label: "Toutes zones" },
];

const PROTOCOLES: Protocole[] = ["TCP", "UDP", "tous"];

const zoneLabel = (z: Zone) => ZONES.find((x) => x.valeur === z)?.label ?? z;
const portLabel = (p: number | "tous") => (p === "tous" ? "Tous les ports" : String(p));

/** Simulateur de pare-feu interactif : construisez des règles, elles sont évaluées en direct. */
export default function FirewallSim() {
  const compteur = useRef(0);
  const nouvelId = () => `regle-${++compteur.current}`;

  const [regles, setRegles] = useState<Regle[]>([]);
  const [politique, setPolitique] = useState<Action>(SCENARIO.politiqueDefaut);

  // Formulaire d'ajout
  const [action, setAction] = useState<Action>("autoriser");
  const [protocole, setProtocole] = useState<Protocole>("TCP");
  const [port, setPort] = useState<string>("443");
  const [zone, setZone] = useState<Zone>("internet");

  const reussites = useMemo(
    () => compterReussites(regles, SCENARIO.paquets, politique),
    [regles, politique],
  );
  const total = SCENARIO.paquets.length;
  const gagne = reussites === total;

  const ajouter = () => {
    const portVal: number | "tous" = port === "tous" ? "tous" : Number(port);
    setRegles((prev) => [...prev, { id: nouvelId(), action, protocole, port: portVal, zoneSource: zone }]);
  };

  const supprimer = (id: string) => setRegles((prev) => prev.filter((r) => r.id !== id));

  const deplacer = (index: number, sens: -1 | 1) => {
    setRegles((prev) => {
      const cible = index + sens;
      if (cible < 0 || cible >= prev.length) return prev;
      const copie = [...prev];
      [copie[index], copie[cible]] = [copie[cible], copie[index]];
      return copie;
    });
  };

  const chargerExemple = () => setRegles(SCENARIO.exempleRegles.map((r) => ({ ...r, id: nouvelId() })));
  const toutEffacer = () => setRegles([]);

  return (
    <div className="mt-8 flex flex-col gap-8 lg:flex-row">
      {/* Colonne gauche : règles */}
      <div className="lg:w-1/2">
        <h2 className="font-heading text-lg font-bold text-fg">Vos règles</h2>
        <p className="mt-1 text-sm text-muted">
          Les règles sont lues de haut en bas : la première qui correspond décide. L&apos;ordre compte.
        </p>

        {/* Constructeur */}
        <div className="mt-4 rounded-xl border border-border bg-sunken p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="flex flex-col text-xs font-medium text-muted">
              Action
              <select
                value={action}
                onChange={(e) => setAction(e.target.value as Action)}
                className="mt-1 rounded-md border border-border bg-card px-2 py-2 text-sm text-fg"
              >
                <option value="autoriser">Autoriser</option>
                <option value="bloquer">Bloquer</option>
              </select>
            </label>
            <label className="flex flex-col text-xs font-medium text-muted">
              Protocole
              <select
                value={protocole}
                onChange={(e) => setProtocole(e.target.value as Protocole)}
                className="mt-1 rounded-md border border-border bg-card px-2 py-2 text-sm text-fg"
              >
                {PROTOCOLES.map((p) => (
                  <option key={p} value={p}>{p === "tous" ? "Tous" : p}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col text-xs font-medium text-muted">
              Port
              <select
                value={port}
                onChange={(e) => setPort(e.target.value)}
                className="mt-1 rounded-md border border-border bg-card px-2 py-2 text-sm text-fg"
              >
                {PORTS_COURANTS.map((p) => (
                  <option key={String(p.valeur)} value={String(p.valeur)}>{p.label}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col text-xs font-medium text-muted">
              Zone source
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value as Zone)}
                className="mt-1 rounded-md border border-border bg-card px-2 py-2 text-sm text-fg"
              >
                {ZONES.map((z) => (
                  <option key={z.valeur} value={z.valeur}>{z.label}</option>
                ))}
              </select>
            </label>
          </div>
          <button
            type="button"
            onClick={ajouter}
            className="btn-primary mt-4 min-h-11 w-full text-sm"
          >
            Ajouter la règle
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={chargerExemple} className="btn-ghost min-h-9 text-sm">
            Charger l&apos;exemple
          </button>
          <button
            type="button"
            onClick={toutEffacer}
            className="min-h-9 rounded-full border border-border px-4 text-sm text-muted hover:bg-hover"
          >
            Tout effacer
          </button>
        </div>

        {/* Liste des règles */}
        <ol className="mt-4 flex flex-col gap-2">
          {regles.length === 0 ? (
            <li className="rounded-lg border border-dashed border-border bg-card px-4 py-6 text-center text-sm text-subtle">
              Aucune règle. Ajoutez-en une, ou chargez l&apos;exemple.
            </li>
          ) : (
            regles.map((r, i) => (
              <li
                key={r.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-sm"
              >
                <span className="font-mono text-xs text-subtle tabular-nums">{i + 1}</span>
                <span
                  className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold"
                  data-tint="outline"
                  data-tone={r.action === "autoriser" ? "safe" : "risk"}
                >
                  {r.action === "autoriser" ? "Autoriser" : "Bloquer"}
                </span>
                <span className="flex-1 text-fg">
                  {r.protocole === "tous" ? "Tout" : r.protocole} · {portLabel(r.port)} · {zoneLabel(r.zoneSource)}
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => deplacer(i, -1)}
                    disabled={i === 0}
                    aria-label={`Monter la règle ${i + 1}`}
                    className="min-h-8 min-w-8 rounded-md border border-border text-muted hover:bg-hover disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => deplacer(i, 1)}
                    disabled={i === regles.length - 1}
                    aria-label={`Descendre la règle ${i + 1}`}
                    className="min-h-8 min-w-8 rounded-md border border-border text-muted hover:bg-hover disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => supprimer(r.id)}
                    aria-label={`Supprimer la règle ${i + 1}`}
                    className="min-h-8 min-w-8 rounded-md border border-border text-muted hover:bg-hover"
                  >
                    ✕
                  </button>
                </span>
              </li>
            ))
          )}
        </ol>

        <div className="mt-4 flex items-center justify-between rounded-lg border border-border bg-sunken px-4 py-3 text-sm">
          <span className="font-medium text-fg">Politique par défaut</span>
          <span className="flex items-center gap-2">
            <span className="text-xs text-subtle">(si aucune règle ne correspond)</span>
            <button
              type="button"
              onClick={() => setPolitique((p) => (p === "bloquer" ? "autoriser" : "bloquer"))}
              aria-pressed={politique === "bloquer"}
              className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold"
              data-tint="outline"
              data-tone={politique === "bloquer" ? "safe" : "risk"}
            >
              {politique === "bloquer" ? "Tout bloquer" : "Tout autoriser"}
            </button>
          </span>
        </div>
      </div>

      {/* Colonne droite : objectif + paquets */}
      <div className="lg:w-1/2">
        <div className="rounded-xl border border-border bg-card p-4">
          <span className="eyebrow block">Objectif</span>
          <p className="mt-1 text-sm text-muted">{SCENARIO.objectif}</p>
        </div>

        <div
          className={`mt-4 flex items-center gap-3 rounded-xl border p-4 ${
            gagne ? "border-brand/50 bg-sunken" : "border-border bg-sunken"
          }`}
          role="status"
          aria-live="polite"
        >
          <span className="font-heading text-2xl font-bold tabular-nums text-fg">
            {reussites}/{total}
          </span>
          <span className="text-sm text-muted">
            {gagne
              ? "Bravo — tous les paquets sont traités comme attendu."
              : "paquets traités comme attendu. Ajustez vos règles et leur ordre."}
          </span>
        </div>

        <h2 className="mt-6 font-heading text-lg font-bold text-fg">Paquets de test</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {SCENARIO.paquets.map((p) => {
            const v = evaluer(regles, p, politique);
            const ok = v.action === p.attendu;
            return (
              <li key={p.id} className="rounded-lg border border-border bg-card px-3 py-2.5 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-fg">{p.description}</p>
                    <p className="mt-0.5 font-mono text-[0.7rem] text-subtle">
                      {p.protocole} · port {p.port} · {zoneLabel(p.zoneSource)}
                    </p>
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-semibold"
                    data-tint="outline"
                    data-tone={v.action === "autoriser" ? "safe" : "risk"}
                  >
                    {v.action === "autoriser" ? "Autorisé" : "Bloqué"}
                  </span>
                </div>
                <p className={`mt-1.5 text-xs ${ok ? "text-subtle" : "text-brand-light"}`}>
                  {ok ? "✓ conforme à l'objectif" : `✗ attendu : ${p.attendu === "autoriser" ? "autorisé" : "bloqué"}`}
                  {v.regleIndex !== null
                    ? ` — décidé par la règle ${v.regleIndex + 1}`
                    : " — aucune règle, politique par défaut"}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
