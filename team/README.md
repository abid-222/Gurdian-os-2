# Team Byteforce — Contribution Workspace

This folder contains each member's responsibility guide. Runtime source files remain in their existing `backend/`, `bash/`, `frontend/`, and `tests/` locations so imports, API routes, CI, and scripts are not broken by moving code purely for presentation.

## Team order
1. **Md. Abid Hossain — Lead Developer:** architecture, AI module, backend integration and final review.
2. **Abir — 2nd Lead Developer:** frontend experience, design system, process-tree visualization and UI integration.
3. **Richi — Network & Authentication Security:** authentication guard, network/auth/USB collectors and related pages.
4. **Sohom — Deadlock Lab & Demonstration:** deadlock algorithms, lab scripts, visual simulation and demo flow.
5. **Alfi — OS Monitoring, Reports & QA:** collectors, live telemetry, terminal, reports and contract testing.

## Working agreement
- The `OWNER:` header at the top of a source file identifies its primary owner. The owner is responsible for understanding, explaining, testing and reviewing that file.
- A member may contribute to another member's file through a reviewed pull request; ownership does not mean exclusive access.
- Do not copy the same source file into member folders. That creates competing versions. Use the source map in each member guide to locate the single authoritative implementation.
- Before merging: run the relevant tests, inspect the diff, and update comments when behavior or API contracts change.
- Abid approves cross-module architecture/API changes; Abir coordinates shared frontend changes.

## Find owned files
From the repository root, use `grep -R "OWNER: Abid" -n backend frontend bash tests` (replace the name as needed). On Windows PowerShell, use `Get-ChildItem -Recurse -File | Select-String 'OWNER: Abid'`.


## Viva demo ownership (match the source map)
- **Abid:** architecture/API, AI Insights and collector TSV parsing; demonstrate parser tests and explain the telemetry-to-risk data path.
- **Abir:** app shell, responsive UI, Process Tree and shared visual system; demonstrate navigation and process visualization.
- **Richi:** authentication guard, network/auth/USB collectors and access-control flow; demonstrate the protected route and security event view.
- **Sohom:** deadlock detection/prevention lab and controlled attack demonstration; explain the wait-for graph and recovery flow.
- **Alfi:** safe terminal, live telemetry, reports and QA; demonstrate the terminal allowlist, report export and test results.

The viva demo owner is the primary explainer, not the only contributor. Keep this list synchronized with `OWNERSHIP.md` when responsibilities change.

## v8 test-coverage status
Current dedicated backend suites: API, rules, auth guard, deadlock, AI, parser contract and safe-terminal allowlist. Current frontend suites: page-level and terminal tests. The high-complexity components `AuthGate.jsx`, `Deadlock3D.jsx`, `AttackSimulator.jsx` and `ProcessTreeGraph.jsx` still need dedicated component tests. This is an explicit follow-up item, not a completed v8 claim.
