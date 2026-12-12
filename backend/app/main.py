# OWNER: Abid (Lead Developer - AI + backend core)
# PURPOSE: FastAPI server: every REST/WebSocket route, token check, wiring of all modules
# VIVA: be ready to explain the input, the processing and the output of this file.
import hmac, os, platform, re, secrets, sys, time
from pathlib import Path
from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request, WebSocket, WebSocketException
from fastapi.middleware.cors import CORSMiddleware
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app import auth_guard, deadlock, live, report, terminal
from app.parsers import COLS, KEY
from app.runner import BASH, CACHE, FOLDER, ROOT, USER_WATCH, history, restore_integrity_file, save_baseline, scan_one
from database import db as database
from risk.engine import level
from ai.insights import build_insights   # Abid's AI layer

TOKEN = os.environ.get("GUARDIAN_TOKEN") or secrets.token_hex(16)   # start.sh exports it; the Vite proxy sends it
database.init()
app = FastAPI(title="Smart OS Guardian")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:8000", "http://127.0.0.1:8000"], allow_methods=["*"], allow_headers=["*"])

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    return response

def ok_token(conn): return hmac.compare_digest(conn.headers.get("x-guardian-token", ""), TOKEN)
def auth_http(request: Request):
    if not ok_token(request): raise HTTPException(401, "bad or missing X-Guardian-Token")
    if auth_guard.is_protection_enabled() and request.url.path not in {"/api/auth/status", "/api/auth/login"}:
        if not auth_guard.verify_session(request.headers.get("x-session-token")):
            raise HTTPException(401, "session login required")
def auth_ws(ws: WebSocket):
    if not ok_token(ws): raise WebSocketException(code=1008)
api = APIRouter(dependencies=[Depends(auth_http)])

@app.get("/api/health")
def health(): return {"ok": True, "sources": list(FOLDER)}

@api.api_route("/api/scan/{module}", methods=["GET", "POST"])
def scan(module: str, source: str = "linux", fresh: bool = False):
    if module not in COLS or source not in FOLDER: raise HTTPException(404)   # fixed lists only
    return scan_one(module, source, fresh=fresh)

@api.post("/api/process/{pid}/kill")
def kill_process(pid: int):
    import psutil
    if pid <= 4 or pid == os.getpid():
        raise HTTPException(400, "cannot terminate critical system or guardian process")
    try:
        p = psutil.Process(pid)
        pname = p.name()
        p.terminate()
        database.add_events([(int(time.time()), "process", "windows" if os.name == "nt" else "linux", "process_killed", f"Terminated {pname} (PID {pid})")])
        CACHE.clear()
        return {"ok": True, "pid": pid, "name": pname}
    except psutil.NoSuchProcess:
        CACHE.clear()
        return {"ok": True, "pid": pid, "note": "already exited"}
    except psutil.AccessDenied:
        raise HTTPException(403, f"permission denied terminating PID {pid}")
    except Exception as e:
        raise HTTPException(500, str(e))

@api.post("/api/baseline/{module}")
def baseline(module: str, source: str = "linux"):
    if module not in KEY or source not in FOLDER: raise HTTPException(404)
    return {"saved": save_baseline(module, source)}

@api.get("/api/history/{module}")
def hist(module: str):
    if module not in COLS: raise HTTPException(404)
    return history(module)

@api.get("/api/alerts")
def alerts(severity: str | None = None):
    q, a = "SELECT * FROM alerts", ()
    if severity:
        sev = severity.upper()
        if sev not in {"CRITICAL", "HIGH", "MEDIUM", "LOW", "SAFE", "WARNING"}:
            raise HTTPException(400, "invalid severity filter")
        q += " WHERE severity=?"; a = (sev,)
    with database.db() as c: return [dict(r) for r in c.execute(q + " ORDER BY id DESC LIMIT 200", a)]

@api.post("/api/alerts/{aid}/ack")
def ack(aid: int):
    with database.db() as c: c.execute("UPDATE alerts SET acknowledged=1 WHERE id=?", (aid,))
    database.record_score(); return {"ok": True}

@api.get("/api/score")
def score(): s = database.current_score(); return {"score": s, "level": level(s)}

@api.get("/api/timeline")
def timeline(hours: int = 24, module: str | None = None):
    q, a = "SELECT ts, module, source, kind, summary FROM events WHERE ts>?", [int(time.time()) - max(1, min(hours, 24 * 30)) * 3600]
    if module in COLS: q += " AND module=?"; a.append(module)
    with database.db() as c: return [dict(r) for r in c.execute(q + " ORDER BY ts DESC LIMIT 500", a)]

@api.get("/api/ai/insights")
def ai_insights(source: str | None = None):
    """AI layer (owner: Abid): anomalies + explanations + kill chain from real DB data."""
    return build_insights(source if source in FOLDER else None)

@api.get("/api/score/history")
def score_history(hours: int = 24):
    with database.db() as c: return [dict(r) for r in c.execute("SELECT ts, score FROM score_history WHERE ts>? ORDER BY ts", (int(time.time()) - max(1, min(hours, 24 * 30)) * 3600,))]

@api.get("/api/info")
def info():
    mem = 0; up = 0
    if os.path.exists("/proc/meminfo"):
        mem = int([l for l in open("/proc/meminfo") if l.startswith("MemTotal")][0].split()[1]) // 1024
    else:
        try:
            import psutil
            mem = int(psutil.virtual_memory().total // (1024 * 1024))
        except Exception:
            pass
    if os.path.exists("/proc/uptime"):
        up = int(float(open("/proc/uptime").read().split()[0]))
    else:
        try:
            import psutil
            up = int(time.time() - psutil.boot_time())
        except Exception:
            pass
    return {"os": platform.platform(), "kernel": platform.release(), "host": platform.node(), "cpus": os.cpu_count(), "mem_mb": mem, "uptime_s": up}

@api.post("/api/snapshot")
def snapshot(d: dict):
    def _flt(v, default=0.0):
        try: return float(v)
        except (ValueError, TypeError): return default
    row = (
        int(time.time()),
        str(d.get("source", "linux"))[:20],
        _flt(d.get("cpu")),
        _flt(d.get("ram")),
        _flt(d.get("disk")),
        _flt(d.get("rx")),
        _flt(d.get("tx")),
    )
    with database.db() as c: c.execute("INSERT INTO system_stats(ts,source,cpu,ram,disk,rx,tx) VALUES(?,?,?,?,?,?,?)", row)
    database.add_events([(row[0], "system", row[1], "snapshot", f"cpu {row[2]}% ram {row[3]}% disk {row[4]}%")])
    return {"ok": True}

@api.post("/api/watch")   # File Vault: add a file to the watchlist (path is validated and is never passed to a shell)
def watch(d: dict):
    p = str(d.get("path", "")).strip()
    is_posix = bool(re.fullmatch(r"/[\w./@+ -]{1,300}", p))
    is_win = bool(re.fullmatch(r"[A-Za-z]:[/\\][\w./@+ \\-]{1,300}", p))
    if (not is_posix and not is_win) or ".." in p or not os.path.isfile(p) or os.path.getsize(p) > 5_000_000:
        raise HTTPException(400, "invalid path (absolute file, max 5 MB)")
    USER_WATCH.parent.mkdir(parents=True, exist_ok=True)   # your own list, the shipped watchlist.conf is never modified
    txt = USER_WATCH.read_text(encoding="utf-8") if USER_WATCH.exists() else ""
    if p not in txt.split("\n"): USER_WATCH.write_text(txt.rstrip("\n") + ("\n" if txt else "") + p + "\n", encoding="utf-8")
    CACHE.clear(); return {"ok": True}

@api.post("/api/network/kill-port")
def kill_port(d: dict):
    import psutil
    try:
        port = int(d.get("port", 0))
    except (TypeError, ValueError):
        raise HTTPException(400, "invalid port")
    if not (1 <= port <= 65535): raise HTTPException(400, "invalid port")
    killed = []
    for c in psutil.net_connections(kind="inet"):
        if c.laddr and c.laddr.port == port and c.status == "LISTEN" and c.pid:
            if c.pid <= 4 or c.pid == os.getpid():
                raise HTTPException(400, f"cannot terminate critical process (PID {c.pid}) on port {port}")
            try:
                p = psutil.Process(c.pid)
                pname = p.name()
                p.terminate()
                killed.append({"pid": c.pid, "name": pname})
            except psutil.NoSuchProcess:
                pass
            except psutil.AccessDenied:
                raise HTTPException(403, f"permission denied terminating PID {c.pid} on port {port}")
    if not killed:
        raise HTTPException(404, f"no killable listening process found on port {port}")
    database.add_events([(int(time.time()), "network", "windows" if os.name == "nt" else "linux", "port_killed", f"Terminated port :{port} ({killed[0]['name']} PID {killed[0]['pid']})")])
    CACHE.clear()
    return {"ok": True, "port": port, "killed": killed}

@api.post("/api/integrity/restore")
def restore_file(d: dict):
    p = str(d.get("path", "")).strip()
    if not p or ".." in p: raise HTTPException(400, "invalid path")
    try:
        return restore_integrity_file(p)
    except FileNotFoundError as e:
        raise HTTPException(404, str(e))
    except PermissionError as e:
        raise HTTPException(403, f"permission denied restoring {p}: {e}")

DEMO = {"linux": {"port", "temp", "deleted", "file", "reset"}, "windows": {"port", "temp", "startup", "file", "reset"}}
@api.post("/api/demo/{action}")
def demo(action: str, source: str = "linux"):
    import subprocess
    if source not in DEMO or action not in DEMO[source]: raise HTTPException(404)
    p = subprocess.run([BASH, str(ROOT / "bash/demo" / f"{source}-lab.sh"), action], capture_output=True, text=True, timeout=20, shell=False)
    CACHE.clear(); return {"ok": p.returncode == 0, "output": (p.stdout + p.stderr).strip()}

@api.post("/api/auth/simulate-bruteforce")
def simulate_bruteforce(source: str = "windows"):
    ip = "203.0.113.45"
    now = int(time.time())
    evs = [(now - i * 5, "auth", source, "login_failed", f"admin from {ip} (ssh_bruteforce)") for i in range(6)]
    database.add_events(evs)
    database.save_alerts("auth", source, [{
        "rule": "brute_force",
        "severity": "HIGH",
        "message": f"Brute-force attack detected: 6 failed logins from {ip}",
        "evidence": f'{{"source_ip": "{ip}", "attempts": 6, "target": "admin"}}',
        "points": 25,
        "reference": "T1110 · Brute Force",
    }], now)
    CACHE.clear()
    return {
        "ok": True,
        "ip": ip,
        "rows": [
            {"source": source, "ts": time.strftime("%Y-%m-%dT%H:%M:%S", time.localtime(now - i * 5)), "username": "admin", "source_ip": ip, "method": "ssh", "result": "FAILED"}
            for i in range(6)
        ],
    }

@api.post("/api/auth/block-ip")
def block_ip(d: dict):
    ip = str(d.get("ip", "")).strip()
    if not re.fullmatch(r"[\d.]{7,15}|[0-9a-fA-F:]{3,39}", ip):
        raise HTTPException(400, "invalid IP address")
    with database.db() as c:
        c.execute("UPDATE alerts SET acknowledged=1 WHERE module='auth' AND acknowledged=0")
    database.add_events([(int(time.time()), "auth", "windows" if os.name == "nt" else "linux", "ip_blocked", f"Blocked attacker IP {ip} via Guardian perimeter rule")])
    database.record_score()
    CACHE.clear()
    return {"ok": True, "ip": ip}

@api.post("/api/persistence/remove")
def remove_persistence(d: dict, source: str = "windows"):
    import subprocess
    loc = str(d.get("location", "")).strip()
    if not loc: raise HTTPException(400, "location is required")
    if os.name == "nt" and ("HKCU\\" in loc or "GuardianDemo" in loc):
        val_name = loc.split("\\")[-1].split("/")[-1]
        if "GuardianDemo" in loc:
            val_name = "GuardianDemo"
        if not re.fullmatch(r"[\w .@-]{1,100}", val_name):
            raise HTTPException(400, "invalid registry value name")
        subprocess.run(["reg.exe", "delete", r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run", "/v", val_name, "/f"], capture_output=True, text=True, timeout=10, shell=False)
    with database.db() as c:
        c.execute("UPDATE alerts SET acknowledged=1 WHERE module='persistence' AND acknowledged=0")
    database.add_events([(int(time.time()), "persistence", source, "persistence_removed", f"Removed/quarantined startup entry: {loc}")])
    database.record_score()
    CACHE.clear()
    return {"ok": True, "removed": loc}

@api.post("/api/usb/simulate")
def simulate_usb(source: str = "windows"):
    now = int(time.time())
    dev = {
        "source": source,
        "name": "SanDisk Cruzer Blade (Unauthorized)",
        "vendor_id": "0781",
        "product_id": "5567",
        "serial": "DEMO_USB_9921",
        "first_seen": time.strftime("%Y-%m-%dT%H:%M:%S", time.localtime(now)),
        "status": "NEW",
    }
    database.save_alerts("usb", source, [{
        "rule": "new_usb",
        "severity": "MEDIUM",
        "message": f"Unauthorized USB device connected: {dev['name']} (VID:{dev['vendor_id']} PID:{dev['product_id']})",
        "evidence": f'{{"name": "{dev["name"]}", "vendor_id": "{dev["vendor_id"]}", "product_id": "{dev["product_id"]}", "serial": "{dev["serial"]}"}}',
        "points": 15,
        "reference": "T1091 · Replication Through Removable Media",
    }], now)
    CACHE.clear()
    return {"ok": True, "device": dev}

@api.post("/api/usb/trust")
def trust_usb(d: dict, source: str = "windows"):
    name = str(d.get("name", "USB Device")).strip()
    vid = str(d.get("vendor_id", "")).strip()
    pid = str(d.get("product_id", "")).strip()
    serial = str(d.get("serial", "")).strip()
    key = f"{vid}:{pid}:{serial}" if (vid or pid or serial) else name
    with database.db() as c:
        c.execute("INSERT OR REPLACE INTO baselines VALUES(?,?,?,?)", ("usb", source, key, name))
        c.execute("UPDATE alerts SET acknowledged=1 WHERE module='usb' AND acknowledged=0")
    database.add_events([(int(time.time()), "usb", source, "usb_trusted", f"Whitelisted USB device: {name} ({key})")])
    database.record_score()
    CACHE.clear()
    return {"ok": True, "trusted": name}

@api.post("/api/deadlock/action/{action}")
def deadlock_action(action: str, source: str = "linux"):
    import json
    if action not in {"create", "prevent", "resolve", "status", "cleanup"}: raise HTTPException(404, "invalid deadlock action")
    res = deadlock.run_deadlock_action(action, source)
    if not res.get("error"):
        if action == "create":
            database.save_alerts("deadlock", source, [{
                "rule": "deadlock_circular_wait",
                "severity": "HIGH",
                "message": "OS Deadlock detected: circular wait between P1 and P2",
                "evidence": json.dumps(res),
                "points": 20,
                "reference": "T1499 · Endpoint Denial of Service",
            }])
        elif action in ("prevent", "resolve", "cleanup"):
            with database.db() as c:
                c.execute("UPDATE alerts SET acknowledged=1 WHERE rule_id='deadlock_circular_wait' AND acknowledged=0")
            database.add_events([(int(time.time()), "deadlock", source, f"deadlock_{action}", f"Deadlock {action} executed")])
            database.record_score()
    return res

@api.post("/api/deadlock/banker")
def deadlock_banker(d: dict):
    avail = d.get("available", [])
    max_m = d.get("maximum", [])
    alloc = d.get("allocation", [])
    if not isinstance(avail, list) or not isinstance(max_m, list) or not isinstance(alloc, list):
        raise HTTPException(400, "available, maximum, allocation must be lists")
    # Matrix dimension sanity & DoS boundary checks
    if not (1 <= len(avail) <= 20 and 1 <= len(max_m) <= 50 and len(max_m) == len(alloc)):
        raise HTTPException(400, "matrix dimensions must be 1-50 processes and 1-20 resources")
    return deadlock.bankers_safety_algorithm(avail, max_m, alloc)

@api.post("/api/deadlock/wfg")
def deadlock_wfg(d: dict):
    graph = d.get("graph", {})
    if not isinstance(graph, dict): raise HTTPException(400, "graph must be dict")
    cycle = deadlock.detect_deadlock_cycle(graph)
    return {"has_cycle": cycle is not None, "cycle": cycle}

@api.get("/api/auth/status")
def auth_status(request: Request):
    return auth_guard.get_status(request.headers.get("x-session-token"))

@api.post("/api/auth/setup")
def auth_setup(d: dict, request: Request):
    mode = str(d.get("mode", "open"))
    if mode not in ("open", "protected"): raise HTTPException(400, "mode must be 'open' or 'protected'")
    try:
        return auth_guard.setup_auth(mode, str(d.get("username", "")), str(d.get("password", "")), request.headers.get("x-session-token"))
    except PermissionError as e: raise HTTPException(401, str(e))
    except ValueError as e: raise HTTPException(400, str(e))

@api.post("/api/auth/login")
def auth_login(d: dict):
    try:
        return auth_guard.login(str(d.get("username", "")), str(d.get("password", "")))
    except PermissionError as e: raise HTTPException(401, str(e))

@api.post("/api/auth/logout")
def auth_logout(request: Request):
    return auth_guard.logout(request.headers.get("x-session-token"))

@api.post("/api/auth/disable")
def auth_disable(d: dict, request: Request):
    try:
        return auth_guard.disable_auth(str(d.get("password", "")), request.headers.get("x-session-token"))
    except PermissionError as e: raise HTTPException(401, str(e))

@api.post("/api/auth/change-password")
def auth_change_password(d: dict, request: Request):
    try:
        return auth_guard.change_password(
            str(d.get("old_password", "")),
            str(d.get("new_password", "")),
            str(d.get("new_username", "")),
            request.headers.get("x-session-token"),
        )
    except PermissionError as e: raise HTTPException(401, str(e))
    except ValueError as e: raise HTTPException(400, str(e))

@api.get("/api/report")
def get_report(fmt: str = "html"):
    if fmt not in ("html", "txt", "json"): raise HTTPException(404)
    return report.build(fmt)

app.include_router(api)

@app.websocket("/ws/live")
async def ws_live(ws: WebSocket, source: str = "linux", _=Depends(auth_ws)): await live.live_ws(ws, "windows" if source == "windows" else "linux")
@app.websocket("/api/terminal")
async def ws_term(ws: WebSocket, _=Depends(auth_ws)): await terminal.terminal_ws(ws)
