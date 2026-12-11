# Richi — Network & Authentication Security

**Primary focus:** authentication protection and network, login and removable-device monitoring.

## Owned source areas
- `backend/app/auth_guard.py` — application authentication/session guard.
- `bash/linux/network.sh`, `auth.sh`, `usb.sh` and matching `bash/windows-bridge/` scripts.
- `bash/common/parse_quser.sh` — Windows session parsing helper.
- `frontend/src/components/AuthGate.jsx`, `PasswordModal.jsx`.
- `frontend/src/pages/Network.jsx`, `Auth.jsx`, `Usb.jsx`.
- `tests/backend/test_auth_guard.py` — authentication regression tests.

**Viva explanation:** collectors read permitted host security events and emit the agreed tab-separated contract; backend parsing/risk logic turns them into structured events; the frontend presents them for review.

## Review checklist
Check authentication/session behavior, input validation, platform-specific collector output and privacy of displayed event data. Coordinate shared API changes with Abid.
\n## v8 viva demo & verification\n- Demo: explain the auth/session guard, then show a protected route and the Network/Auth/USB monitoring views.\n- Test: `tests/backend/test_auth_guard.py` is the current dedicated backend regression suite.\n- Coverage note: `AuthGate.jsx` has no dedicated component test file yet; distinguish backend auth-guard coverage from frontend component coverage.\n