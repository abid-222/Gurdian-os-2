# Alfi — OS Monitoring, Reports & QA

**Primary focus:** system/process collectors, live telemetry, terminal/report experience and contract quality.

## Owned source areas
- `bash/linux/` and `bash/windows-bridge/`: `system.sh`, `process.sh`, `persistence.sh`, `integrity.sh`.
- `bash/common/lib.sh`, `watchlist.conf` — shared collector helpers/configuration.
- `backend/app/live.py`, `terminal.py`, `report.py` — live stream, safe terminal interface and report generation.
- `frontend/src/pages/Terminal.jsx`, `Reports.jsx`, `Generic.jsx`, `Persistence.jsx`, `FileVault.jsx`.
- `tests/frontend/terminal.test.jsx`, `tests/backend/test_terminal.py`, `tests/bash/test_contract.sh`.

**Viva explanation:** collectors gather host telemetry and serialize it to the agreed output contract; backend services normalize/stream/report it; pages show current state and exportable reports.

## QA checklist
Test both Linux and Windows-bridge output contracts where available, check empty/error states, verify report generation and ensure terminal commands remain within the documented safe allowlist. `test_terminal.py` checks scan-module allowlisting and rejects path-traversal/shell-payload arguments.
