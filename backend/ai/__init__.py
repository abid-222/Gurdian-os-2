"""
Guardian AI package  -  OWNER: Abid (Lead Developer)

This folder is the "brain" of Smart OS Guardian.  Everything here is real,
explainable analytics running on real data collected from the host
(no mock numbers, no external model, no internet needed).

    anomaly.py    adaptive baseline (EWMA + z-score) over CPU / RAM / network history
    explainer.py  turns raw alerts into plain-English story, kill-chain stage, next steps
    insights.py   combines both into the single /api/ai/insights response

Viva one-liner (Abid):
    "Rules tell us WHAT happened.  The AI layer learns what is NORMAL for this
     PC and tells us what is UNUSUAL, why it matters and what to do next."
"""
from ai.insights import build_insights  # noqa: F401  (re-exported for main.py)
