#!/usr/bin/env bash
# OWNER: Sohom (Deadlock Lab + Attack demo)
# PURPOSE: Cleans up lock files and processes
# VIVA: be ready to explain the input, the processing and the output of this file.
# ==============================================================================
# GUARDIAN V7 - DEADLOCK CLEANUP
# ==============================================================================

LOCK_DIR="/tmp/guardian_deadlock"

if [ -f "$LOCK_DIR/pids.txt" ]; then
    while IFS= read -r pid; do
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
            kill -9 "$pid" 2>/dev/null || true
        fi
    done < "$LOCK_DIR/pids.txt"
fi

rm -rf "$LOCK_DIR"
echo "[CLEANUP] Deadlock lab environment reset."
