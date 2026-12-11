# OWNER: Alfi (Collectors, Terminal, Reports, QA)
# PURPOSE: Safe-terminal command allowlist and scan argument validation
import app.terminal as terminal


def test_scan_accepts_only_known_module(monkeypatch):
    called = []
    monkeypatch.setattr(terminal, "scan_one", lambda module, source: called.append((module, source)) or {"rows": [], "errors": [], "source": source})
    result = terminal.term_cmd("guardian scan process")
    assert "scan completed" in result
    expected_source = "windows" if terminal.IS_WIN else "linux"
    assert called == [("process", expected_source)]


def test_scan_rejects_path_traversal_and_shell_payload(monkeypatch):
    called = []
    monkeypatch.setattr(terminal, "scan_one", lambda *args: called.append(args))
    for command in (
        "guardian scan ../../etc/passwd",
        "guardian scan process; whoami",
        "scan /tmp/payload",
        "guardian scan process extra",
    ):
        result = terminal.term_cmd(command)
        assert "refused" in result or "usage:" in result
    assert called == []


def test_unknown_commands_are_not_executed(monkeypatch, tmp_path):
    monkeypatch.setattr(terminal, "LOG", tmp_path / "commands.log")
    result = terminal.term_cmd("python -c print(123)")
    assert result.startswith("refused:")
    assert "REFUSED" in (tmp_path / "commands.log").read_text()
