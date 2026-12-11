# Abid — Lead Developer

**Primary focus:** explainable AI, backend architecture, risk scoring and final integration.

## Owned source areas
- `backend/ai/` — anomaly detection, alert explanation and combined AI insights.
- `backend/app/main.py`, `runner.py`, `parsers.py` — API entry, collector orchestration and parsing integration.
- `backend/risk/` — behavioral risk rules and scoring engine.
- `backend/database/` — schema and database access.
- `frontend/src/pages/AIInsights.jsx` — AI insights presentation (coordinate with Abir for shared UI styles).
- `tests/backend/test_ai.py`, `test_api.py`, `test_rules.py`, `test_parsers.py` — AI/API/risk verification.

## AI module map
- `anomaly.py`: statistical baseline/anomaly calculations from recorded telemetry.
- `explainer.py`: turns a detected event into a readable explanation and suggested next step.
- `insights.py`: combines AI analysis for the API response.

**Viva explanation:** input = collected system telemetry and alert context; processing = baseline/statistical analysis plus explainability rules; output = risk/insight data shown in AI Insights. Describe it accurately as explainable statistical AI, not as a trained neural network.

## Lead responsibilities
Review API contracts and security-sensitive integration, resolve cross-team conflicts, check test results and approve the release ZIP. Do not silently change another member's module; discuss and review the change with its owner.
