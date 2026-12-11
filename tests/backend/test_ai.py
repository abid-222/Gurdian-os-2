# OWNER: Abid - tests for the AI layer (anomaly detector + explainer)
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "backend"))
from ai import anomaly, explainer

def test_flat_series_is_normal():
    assert anomaly.zscore([20.0] * 12, "cpu")["level"] == "normal"

def test_spike_is_detected():
    r = anomaly.zscore([20, 21, 19, 20, 22, 20, 21, 20, 19, 98], "cpu")
    assert r["level"] == "critical" and r["direction"] == "up"

def test_not_enough_history_returns_none():
    assert anomaly.zscore([1, 2, 3], "cpu") is None

def test_explainer_known_and_unknown_rule():
    assert explainer.explain({"rule": "brute_force"})["tactic"] == "Credential Access"
    assert explainer.explain({"rule": "zzz", "message": "x"})["tactic"] == "Unknown"

def test_kill_chain_marks_active_stage():
    chain = explainer.kill_chain([{"rule": "tmp_exec"}])
    assert [s for s in chain if s["active"]][0]["stage"] == "Execution"
