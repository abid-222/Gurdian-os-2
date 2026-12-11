# OWNER: Alfi (Collectors, Terminal, Reports, QA)
# PURPOSE: Shared Bash helpers for every collector
# VIVA: be ready to explain the input, the processing and the output of this file.
# shellcheck shell=bash
# Shared helpers. Scripts are read-only.
emit() { local IFS=$'\t'; printf '%s\n' "$*"; }
need_cmd() { command -v "$1" >/dev/null 2>&1; }
