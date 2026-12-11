# Team Byteforce - Who Owns What

Every source file starts with an `OWNER:` comment. Find your name, learn your files, and you can say
"this part is mine" in the viva. Run `grep -rn "OWNER: Richi" .` to list one person's files.

| Member | Role | Backend / Bash | Frontend | Tests |
|---|---|---|---|---|
| **Abid** | Lead Developer - AI + backend core | `backend/ai/*` (anomaly detector, explainer, insights), `backend/app/main.py`, `runner.py`, `parsers.py`, `backend/risk/*`, `backend/database/*`, scripts, CI | `pages/AIInsights.jsx` | `test_ai.py`, `test_api.py`, `test_rules.py`, `test_parsers.py` |
| **Abir** | 2nd Lead Developer - Frontend / UI / 3D | - | `App.jsx`, `theme/theme.css`, `theme/holo3d.css`, `components/ui.jsx`, `ProcessTreeGraph.jsx`, `Radar.jsx`, pages Overview, Live, Process, Alerts, Timeline, Settings, About | `pages.test.jsx` |
| **Richi** | Network + Authentication security | `bash/*/network.sh`, `auth.sh`, `usb.sh`, `backend/app/auth_guard.py` | `AuthGate.jsx`, `PasswordModal.jsx`, pages Network, Auth, Usb | `test_auth_guard.py` |
| **Sohom** | Deadlock Lab + attack demo | `bash/deadlock/*`, `bash/demo/*`, `backend/app/deadlock.py` | `Deadlock3D.jsx`, `AttackSimulator.jsx`, pages Deadlock, Demo | `test_deadlock.py` |
| **Alfi** | Collectors, Terminal, Reports, QA | `bash/*/process.sh`, `system.sh`, `persistence.sh`, `integrity.sh`, `bash/common/*`, `terminal.py`, `report.py`, `live.py` | pages Terminal, Reports, Generic (System), Persistence, FileVault (File Integrity) | `terminal.test.jsx`, `test_terminal.py`, `test_contract.sh` |

## Abid's AI folder (`backend/ai/`)
```
ai/
  __init__.py    package description
  anomaly.py     EWMA + z-score: learns "normal" CPU/RAM/network from SQLite history
  explainer.py   alert -> plain English + attack stage (MITRE-style) + next step
  insights.py    combines both -> GET /api/ai/insights
```
Honest wording for the teacher: it is **explainable statistical AI** (no neural network, no mock data).


## Member-wise study guides
Each member has a dedicated guide under `team/`: `team/abid/`, `team/abir/`, `team/richi/`, `team/sohom/`, and `team/alfi/`. These guides map the authoritative source files to each member without duplicating code or breaking imports. See `team/README.md` for collaboration and review rules.
