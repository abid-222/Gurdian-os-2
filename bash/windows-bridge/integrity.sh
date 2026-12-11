#!/bin/bash
# OWNER: Alfi (Collectors, Terminal, Reports, QA)
# PURPOSE: Windows: SHA-256 hashes of important files (Git Bash & WSL compatible)
# VIVA: be ready to explain the input, the processing and the output of this file.
set -u
. "$(dirname "$0")/../common/lib.sh"
dir=$(dirname "$0")/../common
user=${GUARDIAN_WATCHLIST_USER:-$dir/../../data/watchlist.user.conf}

norm_win_path() {
  local p="${1%$'\r'}"
  p="${p//\\//}"
  if [[ "$p" =~ ^([A-Za-z]):/(.*)$ ]]; then
    local drv="${BASH_REMATCH[1],,}"
    local rest="${BASH_REMATCH[2]}"
    if [ -d "/mnt/$drv" ]; then p="/mnt/$drv/$rest"; else p="/$drv/$rest"; fi
  elif [[ "$p" =~ ^/mnt/([a-z])/(.*)$ ]] && [ ! -d "/mnt/${BASH_REMATCH[1]}" ] && [ -d "/${BASH_REMATCH[1]}" ]; then
    p="/${BASH_REMATCH[1]}/${BASH_REMATCH[2]}"
  elif [[ "$p" =~ ^/([a-z])/(.*)$ ]] && [ ! -d "/${BASH_REMATCH[1]}" ] && [ -d "/mnt/${BASH_REMATCH[1]}" ]; then
    p="/mnt/${BASH_REMATCH[1]}/${BASH_REMATCH[2]}"
  fi
  printf '%s' "$p"
}

process_pattern() {
  local raw="$1" must_exist="${2:-0}"
  local pat
  pat=$(norm_win_path "$raw")
  case "$pat" in /mnt/[a-z]/*|/[a-z]/*) ;; *) return 0;; esac
  local matched=0
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    if [ -f "$f" ] && [ -r "$f" ]; then
      local sz
      sz=$(stat -c %s "$f" 2>/dev/null || wc -c < "$f" 2>/dev/null || echo 0)
      if [ "$sz" -le 5242880 ]; then
        emit windows "$f" "$(sha256sum "$f" | cut -d' ' -f1)"
        matched=1
      elif [ "$must_exist" = "1" ]; then
        printf '#ERROR\tFile exceeds 5 MB limit: %s\n' "$raw"
      fi
    fi
  done < <(compgen -G "$pat")
  if [ "$matched" = "0" ] && [ "$must_exist" = "1" ]; then
    printf '#ERROR\tCannot read watched file: %s\n' "$raw"
  fi
}

{
  process_pattern "C:/Windows/System32/drivers/etc/hosts" 0
  if [ -f "$dir/watchlist.conf" ]; then
    while IFS= read -r pat; do
      [ -n "$pat" ] && case "$pat" in \#*) ;; *) process_pattern "$pat" 0 ;; esac
    done < "$dir/watchlist.conf"
  fi
  if [ -f "$user" ]; then
    while IFS= read -r pat; do
      [ -n "$pat" ] && case "$pat" in \#*) ;; *) process_pattern "$pat" 1 ;; esac
    done < "$user"
  fi
} | sort -u -t"$(printf '\t')" -k2,2
exit 0
