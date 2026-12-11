"""
ai/explainer.py  -  OWNER: Abid (Lead Developer)

Explainable-AI layer: converts a raw alert (rule id + evidence) into
  * a plain-English explanation anyone in the team / teacher can read
  * the attack "kill-chain" stage (MITRE ATT&CK style tactic name)
  * concrete next steps for the operator

It is deterministic knowledge (a lookup table written by us) - fully
transparent, no black box.  That is exactly what "explainable" means.
"""
from __future__ import annotations

# rule_id -> (tactic, why it matters, what to do)
KNOWLEDGE = {
    "brute_force":            ("Credential Access", "Many failed logins from one IP in a short time looks like password guessing.", "Block the IP in the firewall and enable account lockout."),
    "login_after_bruteforce": ("Initial Access",    "A login succeeded right after many failures - the guessing may have worked.", "Force a password reset for that user and review the session."),
    "sudo_su_use":            ("Privilege Escalation", "Someone raised their privileges with sudo/su.", "Confirm the user and command were expected."),
    "new_process":            ("Execution",         "A program started that was not in the saved baseline.", "Check its path and parent in the Process Tree."),
    "tmp_exec":               ("Execution",         "A program is running from a temp folder, a common malware staging place.", "Inspect the file, then terminate the process if unknown."),
    "deleted_binary":         ("Defense Evasion",   "The program file was deleted while it is still running (fileless trick).", "Dump /proc/<pid>/exe for analysis and terminate the process."),
    "file_changed":           ("Impact",            "A protected file's SHA-256 hash changed.", "Compare with the baseline and restore the original if unauthorised."),
    "hosts_file_changed":     ("Command and Control", "The hosts file can silently redirect websites.", "Restore the hosts file and check for unknown entries."),
    "new_user_account":       ("Persistence",       "A new local account appeared.", "Verify who created it; disable it if unknown."),
    "new_suid_file":          ("Privilege Escalation", "A new SUID binary can run with owner (root) rights.", "Check the file; remove the SUID bit if not needed."),
    "new_world_writable":     ("Defense Evasion",   "A world-writable config file lets any user change it.", "Fix permissions (chmod o-w)."),
    "shell_profile_changed":  ("Persistence",       "A shell start-up file changed, so code runs every login.", "Review the new lines in the profile."),
    "new_cron_service":       ("Persistence",       "A new cron job or service will run automatically.", "Review the schedule and the command."),
    "new_run_key":            ("Persistence",       "A new Windows startup entry will run automatically.", "Check it in Task Scheduler / Run keys."),
    "new_ssh_key":            ("Persistence",       "A new SSH key gives permanent remote access.", "Remove the key if you did not add it."),
    "unusual_external_ip":    ("Command and Control", "A new established connection to an outside address.", "Identify the owning process and the remote host."),
    "new_listening_port":     ("Command and Control", "A new port is waiting for incoming connections.", "Find the process that owns the port."),
    "new_usb":                ("Initial Access",    "A new USB device was plugged in.", "Confirm the device is yours."),
    "high_resource":          ("Impact",            "CPU or RAM stayed above 90% (possible miner or DoS).", "Open the Process Tree and sort by CPU."),
}
STAGE_ORDER = ["Initial Access", "Execution", "Persistence", "Privilege Escalation",
               "Defense Evasion", "Credential Access", "Command and Control", "Impact"]


def explain(alert: dict) -> dict:
    tactic, why, todo = KNOWLEDGE.get(alert.get("rule"), ("Unknown", alert.get("message", ""), "Investigate manually."))
    return {"rule": alert.get("rule"), "severity": alert.get("severity"), "tactic": tactic,
            "why": why, "action": todo, "message": alert.get("message")}


def kill_chain(alerts: list[dict]) -> list[dict]:
    """Which attack stages are currently touched by active alerts (for the UI timeline)."""
    hit = {explain(a)["tactic"] for a in alerts}
    return [{"stage": s, "active": s in hit} for s in STAGE_ORDER]


def narrative(alerts: list[dict], score: int) -> str:
    """One short paragraph summarising the situation."""
    if not alerts:
        return "No active alerts. The host looks normal against the saved baseline."
    stages = [s["stage"] for s in kill_chain(alerts) if s["active"]]
    worst = max(alerts, key=lambda a: a.get("points", 0))
    return (f"{len(alerts)} active alert(s), risk score {score}/100. "
            f"Activity touches: {', '.join(stages)}. "
            f"Biggest contributor: {worst.get('message')}")
