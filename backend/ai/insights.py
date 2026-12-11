"""
ai/insights.py  -  OWNER: Abid (Lead Developer)

Single entry point used by the API:  GET /api/ai/insights
Reads REAL data from SQLite (alerts + system_stats) and returns
anomalies + explanations + kill-chain + narrative.
"""
from __future__ import annotations

from ai import anomaly, explainer
from database import db as database


def build_insights(source: str | None = None, window: int = 120) -> dict:
    with database.db() as c:
        q, a = "SELECT ts, source, cpu, ram, disk, rx, tx FROM system_stats", []
        if source:
            q += " WHERE source=?"; a.append(source)
        rows = [dict(r) for r in c.execute(q + " ORDER BY id DESC LIMIT ?", (*a, window))][::-1]   # oldest first
        alerts = [dict(r) for r in c.execute(
            "SELECT rule_id AS rule, severity, message, points FROM alerts WHERE acknowledged=0 ORDER BY id DESC LIMIT 200")]
    score = database.current_score()
    verdicts = anomaly.detect(rows)
    return {
        "score": score,
        "samples": len(rows),
        "ready": len(rows) >= anomaly.MIN_SAMPLES,      # UI shows "learning..." until true
        "anomalies": verdicts,
        "explanations": [explainer.explain(x) for x in alerts[:20]],
        "kill_chain": explainer.kill_chain(alerts),
        "narrative": explainer.narrative(alerts, score),
    }
