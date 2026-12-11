# Guardian v8 Screenshot Capture Checklist

Capture screenshots from the **running application**, using real host telemetry and no fabricated/demo overlays.

Save the original PNG files in this folder with these exact names:

1. `overview.png` — full Overview dashboard; show the risk score and system summary.
2. `deadlock-3d.png` — Deadlock Lab 3D view; show the resource/process visualization.
3. `process-tree.png` — Process Tree with readable parent-child relationships.
4. `live-telemetry.png` — Live page with CPU, RAM, disk and network telemetry.
5. `guardian-terminal.png` — Guardian Terminal showing `help` or `guardian status`.

Recommended capture size: 1440 × 900 or larger. Hide personal usernames, private IP addresses, tokens, hostnames and other sensitive information before committing. Do not use screenshots containing API tokens or passwords.

## Capture workflow

1. Start the application using `launch.bat` on Windows (recommended) or `./start.sh` on Linux/WSL2.
2. Open `http://localhost:5173` and wait for live data to load.
3. Capture each screen with the operating system screenshot tool.
4. Save the five PNGs above in this directory.
5. Verify the images are legible, then commit them with the project.

The main README documents this checklist. Add the image gallery links there after all five authentic captures are available.
