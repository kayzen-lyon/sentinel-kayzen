"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/format";
import { FREQUENCES, type Frequency } from "@/lib/offres";
import SurfacePanel from "@/components/dashboard/SurfacePanel";

type Schedule = {
  id: string;
  target_url: string;
  frequency: Frequency;
  enabled: boolean;
  last_run_at: string | null;
  last_score: number | null;
};

function prettyHost(u: string): string {
  try {
    return new URL(u).host;
  } catch {
    return u;
  }
}

export default function MonitoringPanel() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [url, setUrl] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("weekly");
  const [permis, setPermis] = useState<Frequency[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function load(signal?: AbortSignal) {
    const res = await fetch("/api/scheduled", { signal });
    if (res.ok) {
      const d = await res.json();
      setSchedules(d.schedules || []);
      setPermis(d.frequences || []);
      if (d.frequences?.[0]) setFrequency(d.frequences[0]);
    }
    setLoading(false);
  }
  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal).catch(() => {});
    return () => ac.abort();
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/scheduled", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url, frequency }),
      });
      const d = await res.json();
      if (!res.ok) {
        toast.error(d.error || "Échec.");
        return;
      }
      setSchedules(d.schedules || []);
      setUrl("");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/scheduled", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const d = await res.json();
      if (res.ok) setSchedules(d.schedules || []);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <main className="container-x py-8 lg:py-10">
        <h1 className="font-heading text-3xl font-bold text-fg">Surveillance planifiée</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Sentinel rescanne automatiquement vos cibles et vous alerte par e-mail (et Slack ou webhook) en cas de
          <strong className="text-fg"> nouvelle faille grave</strong>, de baisse de la note ou de certificat bientôt expiré. Le
          site doit être couvert par une <a href="/dashboard/autorisations" className="underline">autorisation écrite</a>.
        </p>


        {permis?.length === 0 && (
          <div className="card mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
            <p className="text-sm text-fg">
              La surveillance automatique est comprise dans Pro (chaque mois, 49 €) et Premium (chaque semaine ou chaque jour, 99 €).
            </p>
            <a href="/dashboard/abonnement" className="btn btn-primary">Voir les offres</a>
          </div>
        )}

        {Boolean(permis?.length) && <form onSubmit={add} className="no-print card mt-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="mb-1 block text-xs font-medium text-subtle">URL à surveiller</span>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://mon-site.fr"
              className="input"
              required
            />
          </label>
          <label className="sm:w-44 sm:flex-none">
            <span className="mb-1 block text-xs font-medium text-subtle">Fréquence</span>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as Frequency)}
              className="input"
            >
              {(permis ?? []).map((f) => (
                <option key={f} value={f}>{FREQUENCES[f]}</option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={busy} aria-busy={busy} className="btn btn-primary disabled:opacity-60">
            Surveiller
          </button>
        </form>}

        <ul className="mt-8 space-y-2">
          {loading &&
          Array.from({ length: 3 }).map((_, i) => (
            <li key={`sk-${i}`} className="card p-3">
              <div className="skeleton h-4 w-2/3" />
            </li>
          ))}
          {!loading && schedules.length === 0 && (
            <li className="text-sm text-muted">Aucune cible surveillée.</li>
          )}
          {schedules.map((s) => (
            <li key={s.id} className="card flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-fg">{prettyHost(s.target_url)}</p>
                <p className="text-xs text-subtle">
                  {s.enabled ? FREQUENCES[s.frequency] : "En pause : offre Pro ou Premium requise"}
                  {s.last_score != null && ` · dernier score ${s.last_score}/100`}
                  {s.last_run_at &&
                    ` · ${formatDate(s.last_run_at)}`}
                </p>
              </div>
              <button
                onClick={() => remove(s.id)}
                disabled={busy}
                className="flex-none rounded-md px-2.5 py-1 text-xs text-risk transition-colors hover:bg-hover disabled:opacity-60"
              >
                Retirer
              </button>
            </li>
          ))}
        </ul>
        <SurfacePanel />
      </main>
    </div>
  );
}
