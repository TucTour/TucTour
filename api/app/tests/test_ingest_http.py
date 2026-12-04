"""Importer downloads: retries and server limits (see app/ingest/http.py)."""

from email.message import Message
from urllib.error import HTTPError

import pytest

from app.ingest import http

pytestmark = pytest.mark.unit


class Response:
    def __enter__(self) -> "Response":
        return self

    def __exit__(self, *args: object) -> None:
        return None

    def read(self) -> bytes:
        return b"data"


def status(code: int, retry_after: str | None = None) -> HTTPError:
    headers = Message()
    if retry_after:
        headers["Retry-After"] = retry_after
    return HTTPError("https://example.org", code, "x", headers, None)


def fake_urlopen(monkeypatch: pytest.MonkeyPatch, *outcomes: object) -> list[float]:
    queue = list(outcomes)

    def urlopen(request: object, timeout: float) -> object:
        outcome = queue.pop(0)
        if isinstance(outcome, Exception):
            raise outcome
        return outcome

    waits: list[float] = []
    monkeypatch.setattr("urllib.request.urlopen", urlopen)
    monkeypatch.setattr("time.sleep", waits.append)
    return waits


def test_fetch_waits_what_the_server_asks_then_succeeds(monkeypatch: pytest.MonkeyPatch) -> None:
    waits = fake_urlopen(monkeypatch, status(429, "7"), OSError("reset"), Response())
    assert http.fetch("https://example.org") == b"data"
    assert waits == [7.0, 2.0]


def test_fetch_gives_up(monkeypatch: pytest.MonkeyPatch) -> None:
    waits = fake_urlopen(monkeypatch, status(503), status(503), status(503))
    with pytest.raises(HTTPError):
        http.fetch("https://example.org", attempts=3)
    assert waits == [1.0, 2.0]


def test_fetch_does_not_retry_a_client_error(monkeypatch: pytest.MonkeyPatch) -> None:
    waits = fake_urlopen(monkeypatch, status(404))
    with pytest.raises(HTTPError):
        http.fetch("https://example.org")
    assert waits == []
