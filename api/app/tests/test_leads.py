import logging
import uuid
from collections.abc import Iterator

import psycopg
import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.ratelimit import RateLimiter
from app.main import app
from app.routes import leads
from app.schemas.lead import LeadIn

VALID = {
    "nome": "Ana Souza",
    "whatsapp": "(83) 99999-1234",
    "lgpd_opt_in": True,
    "cidade_slug": "joao-pessoa-pb",
    "data_checkin": "2027-01-10",
    "data_checkout": "2027-01-15",
    "score_medio": 82,
}


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(leads, "limiter", RateLimiter(limit=3))
    return TestClient(app)


@pytest.fixture
def saved(monkeypatch: pytest.MonkeyPatch) -> list[LeadIn]:
    store: list[LeadIn] = []

    def fake(lead: LeadIn) -> uuid.UUID:
        store.append(lead)
        return uuid.UUID(int=1)

    monkeypatch.setattr(leads, "salvar_lead", fake)
    return store


@pytest.mark.unit
def test_valid_lead_returns_only_ok_and_id(client: TestClient, saved: list[LeadIn]) -> None:
    res = client.post("/v1/leads", json=VALID)
    assert res.status_code == 200
    assert res.json() == {"ok": True, "id": str(uuid.UUID(int=1))}
    assert saved[0].whatsapp == "5583999991234"


@pytest.mark.unit
@pytest.mark.parametrize(
    "patch",
    [
        {"nome": "A"},
        {"whatsapp": "123"},
        {"lgpd_opt_in": False},
        {"cidade_slug": "atlantida"},
        {"data_checkout": "2027-01-01"},
        {"score_medio": 101},
    ],
)
def test_invalid_payload_is_422(
    client: TestClient, saved: list[LeadIn], patch: dict[str, object]
) -> None:
    res = client.post("/v1/leads", json={**VALID, **patch})
    assert res.status_code == 422
    assert saved == []


@pytest.mark.unit
def test_malformed_json_is_422(client: TestClient) -> None:
    assert client.post("/v1/leads", content=b"{oops").status_code == 422


@pytest.mark.unit
def test_honeypot_is_accepted_but_not_stored(client: TestClient, saved: list[LeadIn]) -> None:
    res = client.post("/v1/leads", json={**VALID, "website": "http://spam"})
    assert res.status_code == 200
    assert saved == []


@pytest.mark.unit
def test_body_over_8kb_is_413(client: TestClient, saved: list[LeadIn]) -> None:
    res = client.post("/v1/leads", json={**VALID, "nome": "x" * 9000})
    assert res.status_code == 413
    assert saved == []


@pytest.mark.unit
def test_database_failure_is_503_and_logged(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    def boom(lead: LeadIn) -> uuid.UUID:
        raise psycopg.OperationalError("down")

    monkeypatch.setattr(leads, "salvar_lead", boom)
    logging.getLogger("leads").addHandler(caplog.handler)
    res = client.post("/v1/leads", json=VALID)
    assert res.status_code == 503
    assert [r.getMessage() for r in caplog.records] == ["lead insert failed"]
    assert "Ana" not in caplog.text  # no personal data in logs


@pytest.mark.unit
def test_rate_limit_is_429(client: TestClient, saved: list[LeadIn]) -> None:
    codes = [client.post("/v1/leads", json=VALID).status_code for _ in range(5)]
    assert codes == [200, 200, 200, 429, 429]


@pytest.mark.integration
def test_lead_and_consent_version_are_persisted(
    client: TestClient, db_url: str, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "database_url", db_url)
    res = client.post("/v1/leads", json=VALID)
    assert res.status_code == 200
    with psycopg.connect(db_url) as conn:
        row = conn.execute(
            "SELECT l.cidade_slug, l.whatsapp, c.versao_texto FROM leads l "
            "JOIN consentimentos c ON c.lead_id = l.id WHERE l.id = %s",
            (res.json()["id"],),
        ).fetchone()
    assert row == ("joao-pessoa-pb", "5583999991234", settings.consent_text_version)


@pytest.mark.unit
def test_streamed_body_over_8kb_is_413(client: TestClient, saved: list[LeadIn]) -> None:
    def chunks() -> Iterator[bytes]:
        for _ in range(10):
            yield b" " * 1024

    res = client.post("/v1/leads", content=chunks())
    assert res.status_code == 413
    assert saved == []
