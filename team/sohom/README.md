# Sohom — Deadlock Lab & Demonstration

**Primary focus:** operating-system deadlock concepts, safe lab simulation and demonstration UI.

## Owned source areas
- `backend/app/deadlock.py` — wait-for graph cycle detection and resource-allocation analysis.
- `bash/deadlock/` — deadlock monitoring, prevention, creation and resolution lab scripts.
- `bash/demo/` — controlled demonstration scripts.
- `frontend/src/components/Deadlock3D.jsx`, `AttackSimulator.jsx`.
- `frontend/src/pages/Deadlock.jsx`, `Demo.jsx`.
- `tests/backend/test_deadlock.py` — deadlock regression tests.

**Viva explanation:** input = process/resource allocation state; processing = wait-for graph and cycle analysis (plus the lab's prevention/recovery demonstrations); output = detected cycle/state and a visual explanation.

## Safety and review
Keep demonstrations confined to the project's controlled lab behavior. Explain the OS concept and expected result; do not add destructive host actions. Verify scripts and tests before merging.
\n## v8 viva demo & verification\n- Demo: show a controlled deadlock state, explain the wait-for graph/cycle, then demonstrate prevention or recovery.\n- Test: `tests/backend/test_deadlock.py` is the current dedicated backend regression suite.\n- Coverage note: `Deadlock3D.jsx` and `AttackSimulator.jsx` do not yet have dedicated component test files.\n