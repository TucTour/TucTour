import json
import logging
from collections.abc import Iterator

import pytest
import sentry_sdk
from fastapi.testclient import TestClient

from app.core import errors
from app.core.config import settings
from app.core.logging import JsonFormatter
from app.main import app

pytestmark = pytest.mark.unit
SECRET = "Ana Souza 5583999991234"


class Lines(logging.Handler):
    def __init__(self) -> None:
        super().__init__()
        self.setFormatter(JsonFormatter())
        self.lines: list[dict[str, object]] = []

    def emit(self, record: logging.LogRecord) -> None:
        self.lines.append(json.loads(self.format(record)))


@pytest.fixture
def lines() -> Iterator[list[dict[str, object]]]:
    handler = Lines()
    logging.getLogger("http").addHandler(handler)
    yield handler.lines
    logging.getLogger("http").removeHandler(handler)


@pytest.fixture
def broken_route() -> Iterator[None]:
    def boom() -> None:
        raise RuntimeError(SECRET)

    app.add_api_route("/_boom", boom)
    yield
    app.router.routes.pop()


def test_every_response_and_log_line_carries_the_request_id(
    lines: list[dict[str, object]],
) -> None:
    res = TestClient(app).get("/health", headers={"X-Request-ID": "abc-12345"})
    assert res.headers["x-request-id"] == "abc-12345"
    assert (lines[-1]["request_id"], lines[-1]["status"]) == ("abc-12345", 200)


def test_unsafe_request_id_is_replaced() -> None:
    res = TestClient(app).get("/health", headers={"X-Request-ID": "x y <script>"})
    assert res.headers["x-request-id"].isalnum()


def test_forced_500_is_reported_without_personal_data(
    broken_route: None, lines: list[dict[str, object]], monkeypatch: pytest.MonkeyPatch
) -> None:
    seen: list[Exception] = []
    monkeypatch.setattr("app.core.requests.capture", seen.append)
    res = TestClient(app).get("/_boom")
    assert res.status_code == 500
    assert res.json()["request_id"] == res.headers["x-request-id"]
    assert SECRET not in res.text + json.dumps(lines)
    assert lines[0]["exc"] == "RuntimeError"
    assert len(seen) == 1


def test_error_tracker_receives_no_personal_data(monkeypatch: pytest.MonkeyPatch) -> None:
    sent: list[dict[str, object]] = []
    monkeypatch.setattr(settings, "sentry_dsn", "https://key@example.invalid/1")
    monkeypatch.setattr(errors, "scrub", lambda e, h=None, real=errors.scrub: sent.append(real(e)))
    errors.init_error_tracking()
    try:
        nome = SECRET  # a local variable must not travel either
        raise RuntimeError(nome)
    except RuntimeError as error:
        errors.capture(error)
    finally:
        sentry_sdk.init(dsn="")
    assert sent and SECRET not in json.dumps(sent, default=str)
