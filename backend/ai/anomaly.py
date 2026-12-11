"""
ai/anomaly.py  -  OWNER: Abid (Lead Developer)

Adaptive anomaly detector.

Idea (easy to explain in viva)
------------------------------
1. Take the recent history of one metric (CPU %, RAM %, network KB/s ...).
2. Learn what is NORMAL with an EWMA (exponentially weighted moving average)
   and an EWMA of the variance.  Recent samples count more than old ones.
3. For the newest sample compute   z = (value - mean) / std.
4. |z| >= 3  -> anomaly.   The bigger the z, the higher the severity.

This is a classic, well known statistical method (used in monitoring tools).
It needs no training data file: it learns from the live history stored in the
`system_stats` SQLite table by the collectors.
"""
from __future__ import annotations

from math import sqrt

ALPHA = 0.3          # smoothing: higher = adapts faster to a new normal
MIN_SAMPLES = 8      # need some history before we dare to judge
Z_WARN = 3.0         # "unusual"
Z_CRIT = 4.5         # "very unusual"
MIN_STD = {"cpu": 2.0, "ram": 1.0, "rx": 5.0, "tx": 5.0, "disk": 0.5}  # avoid false alarms on flat lines


def ewma_baseline(values: list[float], alpha: float = ALPHA) -> tuple[float, float]:
    """Return (mean, std) learned from `values` (oldest -> newest, newest excluded by caller)."""
    mean, var = values[0], 0.0
    for v in values[1:]:
        diff = v - mean
        mean += alpha * diff                      # EWMA of the level
        var = (1 - alpha) * (var + alpha * diff * diff)  # EWMA of the variance
    return mean, sqrt(var)


def zscore(history: list[float], metric: str = "cpu") -> dict | None:
    """Judge the LAST value of `history` against everything before it."""
    if len(history) < MIN_SAMPLES:
        return None                                # not enough data -> say nothing (no fake result)
    *past, last = history
    mean, std = ewma_baseline(past)
    std = max(std, MIN_STD.get(metric, 1.0))
    z = (last - mean) / std
    level = "critical" if abs(z) >= Z_CRIT else "warning" if abs(z) >= Z_WARN else "normal"
    return {"metric": metric, "value": round(last, 2), "baseline": round(mean, 2),
            "std": round(std, 2), "z": round(z, 2), "level": level,
            "direction": "up" if z > 0 else "down"}


def detect(rows: list[dict], metrics=("cpu", "ram", "rx", "tx")) -> list[dict]:
    """`rows` = system_stats rows, oldest first.  Returns one verdict per metric."""
    out = []
    for m in metrics:
        series = [float(r[m]) for r in rows if r.get(m) is not None]
        verdict = zscore(series, m)
        if verdict:
            out.append(verdict)
    return out
