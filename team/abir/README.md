# Abir — 2nd Lead Developer (Frontend / UI / 3D)

**Primary focus:** application shell, design system, responsive UI and process visualization.

## Owned source areas
- `frontend/src/App.jsx`, `main.jsx`, `api.js`, `hooks/` — app shell, startup, API client and frontend hooks.
- `frontend/src/theme/` — global theme and holographic/3D presentation layer.
- `frontend/src/components/ui.jsx`, `ProcessTreeGraph.jsx`, `Radar.jsx` — reusable UI and visual monitoring components.
- `frontend/src/pages/Overview.jsx`, `Live.jsx`, `Process.jsx`, `Alerts.jsx`, `Timeline.jsx`, `Settings.jsx`, `About.jsx`.
- `tests/frontend/pages.test.jsx` — primary page regression tests.

**Viva explanation:** App shell controls navigation and shared state; pages request and present data; components visualize it; CSS provides responsive layout, depth, glass surfaces and motion. Process Tree uses parent PID relationships to render process hierarchy, with CPU/memory and suspicious-state cues.

## Collaboration boundary
Coordinate with Richi, Sohom and Alfi before changing their page logic. Keep API behavior and existing component props stable unless the relevant owner approves a coordinated change.
\n## v8 viva demo & verification\n- Demo: `App.jsx` navigation, responsive pages, then `ProcessTreeGraph.jsx` parent/child visualization.\n- Regression check: run `npm test`, `npm run lint` and `npm run build` from `frontend/`.\n- Coverage note: `Deadlock3D.jsx`, `AttackSimulator.jsx`, `ProcessTreeGraph.jsx` and `AuthGate.jsx` do not yet have dedicated component test files; do not claim they are individually covered.\n