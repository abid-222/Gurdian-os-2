# OWNER: Abid (Lead Developer - AI + backend core)
# PURPOSE: Parser contract and malformed collector-output tests
import pytest

from app.parsers import COLS, annotate, parse


def test_parse_valid_process_tsv():
    line = "linux\t101\t1\troot\tsshd\t/usr/sbin/sshd\t0.1\t2.0\tok"
    rows, errors = parse("process", line)
    assert errors == []
    assert rows == [dict(zip(COLS["process"], line.split("\t")))]


def test_parse_reports_malformed_rows_and_continues():
    good = "linux\t80\t1\troot\tnginx\t/usr/sbin/nginx\t0\t1\tok"
    rows, errors = parse("process", "too\tfew\tfields\n" + good + "\nextra\tfields")
    assert len(rows) == 1
    assert len(errors) == 2
    assert "expected 9" in errors[0]


def test_parse_preserves_collector_error_lines():
    rows, errors = parse("system", "#ERROR\tpermission denied\n")
    assert rows == []
    assert errors == ["permission denied"]


def test_parse_rejects_unknown_module_and_non_text():
    with pytest.raises(ValueError, match="unsupported collector module"):
        parse("../../outside", "payload")
    with pytest.raises(TypeError, match="must be text"):
        parse("system", None)


def test_annotate_still_marks_process_baseline():
    rows, errors = parse("process", "linux\t101\t1\troot\tsshd\t/usr/sbin/sshd\t0.1\t2.0\tok")
    assert not errors
    annotate("process", rows, {})
    assert rows[0]["status"] == "NEW"
