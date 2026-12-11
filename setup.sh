#!/bin/bash
# OWNER: Abid (Lead Developer - AI + backend core)
# PURPOSE: One-time setup (venv + npm install)
# VIVA: be ready to explain the input, the processing and the output of this file.
# Run inside Ubuntu (WSL2)
set -e
cd "$(dirname "$0")" || exit 1
chmod +x bash/*/*.sh start.sh
python3 -m venv .venv && . .venv/bin/activate && pip install -r backend/requirements.txt pytest ruff
(cd frontend && npm install)
echo "Setup done. Run ./start.sh"
