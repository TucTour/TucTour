import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app
from app.routes import events

client = TestClient(app)


def assert_shape(body: dict[str, object], code: str) -> None:
    assert body["code"] == code
    assert body["message"]
    assert body["requestId"]
    assert "detail" not in body


@pytest.mark.parametrize(
    ("method", "path", "status", "code"),
    [
        ("GET", "/nowhere", 404, "not_found"),
        ("GET", "/destinations/atlantis", 404, "not_found"),
        ("DELETE", "/health", 405, "method_not_allowed"),
    ],
)
def test_http_errors_share_one_shape(method: str, path: str, status: int, code: str) -> None:
    res = client.request(method, path)
    assert res.status_code == status
    assert_shape(res.json(), code)
    assert res.json()["requestId"] == res.headers["x-request-id"]


def test_validation_error_lists_fields_without_echoing_the_input() -> None:
    res = client.post("/rankings", json={"prefs": "secret"})
    assert res.status_code == 422
    assert_shape(res.json(), "validation_error")
    assert res.json()["errors"][0]["field"] == "body.prefs"
    assert "secret" not in res.text


def test_body_over_the_limit() -> None:
    res = client.post("/events", content=b"x" * (events.MAX_BODY_BYTES + 1))
    assert res.status_code == 413
    assert_shape(res.json(), "request_entity_too_large")


def test_rate_limit_and_unavailable_database(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "database_url", "postgresql://x:x@127.0.0.1:1/x")
    payload = {"sessao": "11111111-1111-4111-8111-111111111111", "nome": "uso_catalogo"}

    res = client.post("/events", json=payload)
    assert res.status_code == 503
    assert_shape(res.json(), "service_unavailable")

    monkeypatch.setattr(events, "limiter", type("Full", (), {"allow": lambda *_: False})())
    res = client.post("/events", json=payload)
    assert res.status_code == 429
    assert_shape(res.json(), "too_many_requests")
