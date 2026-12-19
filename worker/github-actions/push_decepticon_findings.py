#!/usr/bin/env python3
"""Remonte les findings d'un engagement Decepticon vers l'API d'ingestion de Sentinel.

Decepticon (BitterSecurity/Decepticon, Apache-2.0) est un agent Red Team autonome exécuté
en Docker Compose dans le runner GitHub Actions. Ce script NORMALISE sa sortie vers le même
format que push_findings.py (moteur Strix), pour que la console et les exports de Sentinel
traitent les trois moteurs à l'identique.

Source des findings : le fichier JSON désigné par DECEPTICON_FINDINGS (défaut
"decepticon_out/findings.json"), exporté par l'engagement. Formats tolérés :
  - une liste d'objets ;
  - un objet {"findings": [...]} ou {"vulnerabilities": [...]}.
Chaque objet peut porter : id, title/name, severity, cvss/cvss_score, description, et tout
autre champ (conservé tel quel dans payload).

Deux modes, comme Strix :
  - poller (défaut) : boucle toutes les 5 s, pousse les findings courants (status=running) ;
  - final (FINAL=1)  : dernier envoi avec statut terminal, rapport et coût.

Env attendus : JOB_ID, INGEST_URL, WORKER_INGEST_SECRET.
Optionnels : DECEPTICON_FINDINGS, DECEPTICON_REPORT, DECEPTICON_RUN, DECEPTICON_EXIT.
Ne dépend que de la stdlib (urllib).
"""
from __future__ import annotations

import json
import os
import time
import urllib.request

JOB_ID = os.environ.get("JOB_ID", "")
INGEST_URL = os.environ.get("INGEST_URL", "")
SECRET = os.environ.get("WORKER_INGEST_SECRET", "")
FINAL = os.environ.get("FINAL") == "1"
FINDINGS_PATH = os.environ.get("DECEPTICON_FINDINGS", "decepticon_out/findings.json")
REPORT_PATH = os.environ.get("DECEPTICON_REPORT", "decepticon_out/report.md")
RUN_PATH = os.environ.get("DECEPTICON_RUN", "decepticon_out/run.json")

SEVERITES = {"critical", "high", "medium", "low", "info"}


def read_json(path: str):
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except Exception:
        return None


def read_text(path: str) -> str | None:
    try:
        with open(path, encoding="utf-8") as fh:
            return fh.read()
    except Exception:
        return None


def _severite(val) -> str | None:
    s = (str(val or "")).strip().lower()
    return s if s in SEVERITES else (s or None)


def map_findings(raw) -> list[dict]:
    if isinstance(raw, dict):
        items = raw.get("findings") or raw.get("vulnerabilities") or []
    elif isinstance(raw, list):
        items = raw
    else:
        items = []
    out: list[dict] = []
    for v in items:
        if not isinstance(v, dict):
            continue
        cvss = v.get("cvss")
        if not isinstance(cvss, (int, float)):
            cvss = v.get("cvss_score") if isinstance(v.get("cvss_score"), (int, float)) else None
        native_id = str(v.get("id") or v.get("native_id") or f"decepticon-{len(out) + 1}")
        out.append(
            {
                "nativeId": native_id,
                "title": v.get("title") or v.get("name"),
                "severity": _severite(v.get("severity")),
                "cvss": cvss,
                "payload": v,
            }
        )
    return out


def extract_cost(run) -> float | None:
    if not isinstance(run, dict):
        return None
    usage = run.get("llm_usage") or run.get("usage") or run
    for key in ("total_cost_usd", "cost_usd", "total_cost", "cost"):
        val = usage.get(key) if isinstance(usage, dict) else None
        if isinstance(val, (int, float)):
            return float(val)
    return None


def terminal_status(run) -> str:
    exit_code = os.environ.get("DECEPTICON_EXIT")
    run_status = (run or {}).get("status") if isinstance(run, dict) else None
    if run_status in ("completed", "done") or exit_code in ("0", "2"):
        return "done"
    if run_status in ("stopped", "interrupted", "cancelled"):
        return "cancelled"
    return "error"


def post(body: dict) -> None:
    if not (JOB_ID and INGEST_URL and SECRET):
        return
    data = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(
        INGEST_URL,
        data=data,
        headers={"content-type": "application/json", "x-worker-secret": SECRET},
        method="POST",
    )
    try:
        urllib.request.urlopen(req, timeout=15).read()
    except Exception as exc:  # best-effort : on n'interrompt jamais l'engagement
        print(f"[push_decepticon] ingestion échouée: {exc}")


def push_once(final: bool) -> None:
    body: dict = {"jobId": JOB_ID}
    raw = read_json(FINDINGS_PATH)
    if raw is not None:
        body["findings"] = map_findings(raw)
    run = read_json(RUN_PATH)
    cost = extract_cost(run)
    if cost is not None:
        body["costUsd"] = cost
    if final:
        report = read_text(REPORT_PATH)
        if report:
            body["reportMd"] = report
        body["status"] = terminal_status(run)
        if raw is None and not report:
            body["error"] = "Aucune sortie Decepticon produite."
    else:
        body["status"] = "running"
    post(body)


def main() -> None:
    if FINAL:
        push_once(final=True)
        return
    while True:
        push_once(final=False)
        time.sleep(5)


if __name__ == "__main__":
    main()
