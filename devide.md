# Smart OS Guardian — 5-Member Code Division & Viva Preparation Guide (`devide.md`)

এই ফাইলে ৫ জন টিম মেম্বারের সিরিয়াল অনুযায়ী **কার কোন কোন কোড ফাইল**, প্রতিটি ফাইলে কী কাজ হয়েছে, এবং **টিচারের সামনে Viva/Demo-তে কী দেখাবেন** তা সাজিয়ে দেওয়া হলো।

---

## 1. Md. Abid Hossain (`DIU-241-15-222`) — Lead Developer (AI, Backend Core & Risk Engine)

### Owned Code Files (Serial-wise)
1. `backend/app/main.py` — FastAPI server, সব REST/WebSocket রাউট, token security, process kill, network kill-port, integrity restore, persistence remove, USB trust, deadlock integration।
2. `backend/app/runner.py` — Bash/PowerShell collector runner, 5s cache, baseline save, File Vault backup & restore (`data/vault_backups/`)।
3. `backend/app/parsers.py` — Collector TSV output parser, baseline comparison, process/port/file status annotation।
4. `backend/risk/rules.py` — ১৯টি OS security detection rule (MITRE ATT&CK reference সহ)।
5. `backend/risk/engine.py` — Rule evaluation, severity scoring (`0–100`), risk level calculation।
6. `backend/database/db.py` & `backend/database/schema.sql` — SQLite WAL database (`alerts`, `events`, `baselines`, `items`, `scans`, `system_stats`, `score_history`)।
7. `backend/ai/__init__.py` — AI package overview।
8. `backend/ai/anomaly.py` — EWMA + Z-score statistical anomaly detector (CPU/RAM/Network history থেকে)।
9. `backend/ai/explainer.py` — Alert-কে plain-English + MITRE ATT&CK kill-chain stage-এ ব্যাখ্যা করে।
10. `backend/ai/insights.py` — `GET /api/ai/insights` (Anomaly + Kill-Chain + Risk narrative)।
11. `frontend/src/pages/AIInsights.jsx` — AI Insights, anomaly gauge ও kill-chain UI।
12. `tests/backend/test_ai.py`, `test_api.py`, `test_rules.py`, `test_parsers.py`, `conftest.py` — Backend unit & API tests।
13. `.github/workflows/ci.yml`, `start.bat`, `start.sh`, `launch.bat`, `setup.sh` — CI/CD ও launcher scripts।

### Viva Demo Focus
- `Overview` + `AI Insights` দেখানো এবং explain করা কীভাবে **Collector TSV → Parser → 19 Rules → SQLite WAL → Z-score AI** কাজ করে।

---

## 2. Md. Abiur Rahman (`DIU-241-15-004`) — Frontend Architecture, UI/UX & Process Tree

### Owned Code Files (Serial-wise)
1. `frontend/src/App.jsx` — Main application shell, sidebar navigation, keyboard shortcuts (`g p`, `0/d` ইত্যাদি), topbar score & toast notifications।
2. `frontend/src/api.js` — `fetch()` wrapper (`X-Session-Token`), `saveBaseline`, `toCsv`।
3. `frontend/src/main.jsx` & `frontend/index.html` — React entry point ও root HTML।
4. `frontend/src/theme/theme.css` & `frontend/src/theme/holo3d.css` — Dark/Light theme system ও clean zero-lag card/layout styling।
5. `frontend/src/components/ui.jsx` — Reusable `Card`, `Btn`, `Badge`, `Table`, `ErrorBox`।
6. `frontend/src/components/ProcessTreeGraph.jsx` — Interactive Process Tree hierarchy visualizer।
7. `frontend/src/components/Radar.jsx` — Network port radar visualizer।
8. `frontend/src/pages/Overview.jsx` — Main dashboard summary, risk score, quick scan, top alerts।
9. `frontend/src/pages/Process.jsx` — Process table, Tree View, Process Details, **Simulate Suspicious Process (`tmp_exec`) → Confirm Kill**।
10. `frontend/src/pages/Alerts.jsx` — Live alert feed, severity filter, Acknowledge, Evidence Drawer & **One-Click Terminate PID**।
11. `frontend/src/pages/Timeline.jsx` — Forensic event audit trail।
12. `frontend/src/pages/Live.jsx`, `Settings.jsx`, `About.jsx` — Live telemetry, theme/config settings ও টিম পরিচিতি।
13. `tests/frontend/pages.test.jsx` & `tests/frontend/fakeApi.js` — Frontend page smoke tests।

### Viva Demo Focus
- `Process` পেজে **Simulate Suspicious Process → Tree View → Details Panel → Confirm Kill**, আর `Alerts` ড্রয়ার থেকে **One-Click Kill** দেখানো।

---

## 3. Most. Richi Khatun (`DIU-241-15-176`) — Network, Authentication & USB Security

### Owned Code Files (Serial-wise)
1. `backend/app/auth_guard.py` — PBKDF2-SHA256 password hashing, optional first-run Open/Protected mode, session token validation।
2. `frontend/src/components/AuthGate.jsx` — First-Time Security Setup / Login screen (with 3D Core Viewport)।
3. `frontend/src/components/PasswordModal.jsx` — Enable/Change/Disable password modal।
4. `bash/linux/network.sh` & `bash/windows-bridge/network.sh` — TCP/UDP listening sockets & established connections collector।
5. `bash/linux/auth.sh` & `bash/windows-bridge/auth.sh` — SSH/PAM/Windows login & `quser` session collector।
6. `bash/linux/usb.sh` & `bash/windows-bridge/usb.sh` — Connected USB & peripheral hardware collector।
7. `frontend/src/pages/Network.jsx` — Network Radar, Port Baseline, **Simulate Rogue Port → Kill `:9998`**।
8. `frontend/src/pages/Auth.jsx` — Failed logins chart, **Simulate Brute-Force → Block IP**।
9. `frontend/src/pages/Usb.jsx` — USB table, history, **Simulate Unauthorized USB → Trust Device (Whitelist)**।
10. `tests/backend/test_auth_guard.py` — Auth guard unit tests।

### Viva Demo Focus
- `Network`-এ **Simulate Rogue Port → Kill Port**, `Auth`-এ **Simulate Brute-Force → Block IP**, এবং `USB`-তে **Simulate Unauthorized USB → Trust Device** দেখানো।

---

## 4. Sohom Roy (`DIU-241-15-097`) — Deadlock Lab & Attack Simulation

### Owned Code Files (Serial-wise)
1. `backend/app/deadlock.py` — Wait-For Graph (DFS cycle detection), **Banker's Safety Algorithm**, OS deadlock action runner।
2. `bash/deadlock/deadlock_create.sh` — Real POSIX `flock` circular wait deadlock creator।
3. `bash/deadlock/deadlock_prevent.sh` — Ordered locking prevention (breaks Circular Wait)।
4. `bash/deadlock/deadlock_resolve.sh` — Victim process preemption/kill।
5. `bash/deadlock/deadlock_monitor.sh` & `deadlock_cleanup.sh` — Lock status monitor ও cleanup।
6. `bash/deadlock/windows_deadlock.ps1` — Windows PowerShell deadlock lab bridge।
7. `bash/demo/linux-lab.sh` & `bash/demo/windows-lab.sh` — Controlled attack simulator scripts (`port`, `temp`, `startup`, `file`, `reset`)।
8. `frontend/src/components/Deadlock3D.jsx` — 3D Wait-For Graph & resource allocation canvas।
9. `frontend/src/components/AttackSimulator.jsx` — Before → Injected → Detected → After pipeline UI।
10. `frontend/src/pages/Deadlock.jsx` — Kernel Deadlock Lab + Custom Sandbox + Banker's Algorithm calculator (Alerts/Timeline/Score-এর সাথে ইন্টিগ্রেটেড)।
11. `frontend/src/pages/Demo.jsx` — Attack Demo Lab wrapper।
12. `tests/backend/test_deadlock.py` — WFG cycle & Banker's algorithm tests।

### Viva Demo Focus
- `Deadlock Lab`-এ **Create Deadlock (Alert +20 pts) → Prevent (Ordered Locking) / Resolve (Kill Victim)** এবং **Banker's Safety Algorithm** (Safe vs Unsafe) দেখানো।

---

## 5. Alfi Rahman (`DIU-241-15-206`) — OS Collectors, File Integrity, Terminal, Reports & QA

### Owned Code Files (Serial-wise)
1. `backend/app/terminal.py` — Sandboxed WebSocket terminal, strict command allowlist, dangerous command blocker (`data/commands.log`)।
2. `backend/app/report.py` — Security posture report generator (JSON & HTML export)।
3. `backend/app/live.py` — Real-time CPU/RAM/Disk/Network WebSocket telemetry streamer (`psutil`)।
4. `bash/common/lib.sh`, `parse_quser.sh`, `watchlist.conf` — Shared collector helpers ও default watched files।
5. `bash/linux/process.sh` & `bash/windows-bridge/process.sh` — Process & parent-child collector।
6. `bash/linux/system.sh` & `bash/windows-bridge/system.sh` — CPU/RAM/Disk/Network counters collector।
7. `bash/linux/persistence.sh` & `bash/windows-bridge/persistence.sh` — Cron/systemd/Windows Registry Run key collector।
8. `bash/linux/integrity.sh` & `bash/windows-bridge/integrity.sh` — SHA-256 file integrity collector (Git Bash & WSL compatible)।
9. `frontend/src/pages/Terminal.jsx` — Xterm.js safe terminal UI।
10. `frontend/src/pages/FileVault.jsx` — SHA-256 File Integrity Vault, **Simulate Tampering → Restore from Baseline / Approve**।
11. `frontend/src/pages/Persistence.jsx` — Startup hooks, **Simulate Startup Persistence → Remove / Quarantine**।
12. `frontend/src/pages/Reports.jsx` & `Generic.jsx` — Report export ও System overview।
13. `frontend/src/hooks/useLive.js` & `useScan.js` — Live WebSocket & scan hooks।
14. `tests/backend/test_terminal.py`, `tests/frontend/terminal.test.jsx`, `tests/bash/test_contract.sh` — Terminal & bash contract QA suite।

### Viva Demo Focus
- `File Vault`-এ **Simulate Tampering → Restore from Baseline**, `Persistence`-এ **Simulate Startup → Remove/Quarantine**, `Terminal`-এ `guardian status` ও `rm -rf /` ব্লক হওয়া, এবং `Reports` এক্সপোর্ট দেখানো।
