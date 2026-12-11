#!/bin/bash
# OWNER: Sohom (Deadlock Lab + Attack demo)
# PURPOSE: Safe attack simulation on Windows (for the demo)
# VIVA: be ready to explain the input, the processing and the output of this file.
# Harmless Windows demo events (port 9998, temp exe, HKCU Run value, watched file tamper). Usage: port|temp|startup|file|reset
# shellcheck disable=SC2016  # $ inside single quotes is PowerShell, on purpose
dir=$(dirname "$0")/../..
user_watch=${GUARDIAN_WATCHLIST_USER:-$dir/data/watchlist.user.conf}
case "${1:-}" in
  port) powershell.exe -NoProfile -Command 'Start-Process powershell -WindowStyle Hidden -ArgumentList "-NoProfile","-Command","[Net.Sockets.TcpListener]::new(9998).Start(); Start-Sleep 600"' ;;
  temp) powershell.exe -NoProfile -Command 'Copy-Item C:\Windows\System32\PING.EXE $env:TEMP\guardian_demo.exe -Force; Start-Process $env:TEMP\guardian_demo.exe -ArgumentList "-n","300","127.0.0.1" -WindowStyle Hidden' ;;
  startup) reg.exe add 'HKCU\Software\Microsoft\Windows\CurrentVersion\Run' /v GuardianDemo /t REG_SZ /d 'cmd /c echo guardian-demo' /f ;;
  file) demo_file=$(powershell.exe -NoProfile -Command '$p = Join-Path $env:TEMP "guardian_demo_watched.txt"; Add-Content -Path $p -Value ("tampered-" + (Get-Date -Format o)); Write-Output $p' | tr -d '\r')
        mkdir -p "$(dirname "$user_watch")"
        grep -Fxq "$demo_file" "$user_watch" 2>/dev/null || printf '%s\n' "$demo_file" >> "$user_watch" ;;
  reset) taskkill.exe /F /IM guardian_demo.exe >/dev/null 2>&1
         reg.exe delete 'HKCU\Software\Microsoft\Windows\CurrentVersion\Run' /v GuardianDemo /f >/dev/null 2>&1
         powershell.exe -NoProfile -Command 'Get-NetTCPConnection -LocalPort 9998 -EA 0 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }; Remove-Item (Join-Path $env:TEMP "guardian_demo_watched.txt") -EA 0'
         if [ -f "$user_watch" ]; then grep -v 'guardian_demo_watched\.txt' "$user_watch" > "${user_watch}.tmp" 2>/dev/null && mv "${user_watch}.tmp" "$user_watch"; fi ;;
  *) echo "usage: $0 port|temp|startup|file|reset" ;;
esac
