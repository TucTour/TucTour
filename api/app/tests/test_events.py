import uuid

import psycopg
import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.ratelimit import RateLimiter
from app.main import app
from app.routes import events
from app.schemas.event import EventIn

SESSION = str(uuid.uuid4())
JOURNEY: list[dict[str, str]] = [
    {"nome": "descoberta_iniciada"},
    {"nome": "recomendacao_exibida", "destino": "gramado"},
    {"nome": "destino_aberto", "destino": "gramado"},
    {"nome": "quero_ir", "destino": "gramado"},
    {"nome": "ja_conhecia", "destino": "gramado", "valor": "nao"},
    {"nome": "uso_catalogo"},
    {"nome": "clique_afiliado", "destino": "gramado"},
    {"nome": "preferencia", "valor": "tuc"},
]


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(events, "limiter", RateLimiter(limit=50))
    return TestClient(app)


@pytest.mark.unit
@pytest.mark.parametrize(
    "payload",
    [
        {"nome": "outro"},
        {"nome": "preferencia"},
        {"nome": "preferencia", "valor": "sim"},
        {"nome": "quero_ir"},
        {"nome": "uso_catalogo", "valor": "tuc"},
        {"nome": "destino_aberto", "destino": "Ana Souza"},
        {"nome": "uso_catalogo", "whatsapp": "83999991234"},
    ],
)
def test_invalid_event_is_422(client: TestClient, payload: dict[str, str]) -> None:
    assert client.post("/v1/events", json={"sessao": SESSION, **payload}).status_code == 422


@pytest.mark.unit
def test_database_failure_is_503(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def boom(event: EventIn) -> None:
        raise psycopg.OperationalError("down")

    monkeypatch.setattr(events, "save_event", boom)
    res = client.post("/v1/events", json={"sessao": SESSION, "nome": "uso_catalogo"})
    assert res.status_code == 503


@pytest.mark.unit
def test_rate_limit_is_429(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(events, "limiter", RateLimiter(limit=1))
    monkeypatch.setattr(events, "save_event", lambda event: None)
    body = {"sessao": SESSION, "nome": "uso_catalogo"}
    assert [client.post("/v1/events", json=body).status_code for _ in range(2)] == [204, 429]


@pytest.mark.unit
def test_body_over_1kb_is_413(client: TestClient) -> None:
    body = {"sessao": SESSION, "nome": "uso_catalogo", "destino": "x" * 2000}
    assert client.post("/v1/events", json=body).status_code == 413


@pytest.mark.integration
def test_every_journey_event_is_stored(
    client: TestClient, db_url: str, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "database_url", db_url)
    for event in JOURNEY:
        assert client.post("/v1/events", json={"sessao": SESSION, **event}).status_code == 204
    with psycopg.connect(db_url) as conn:
        rows = conn.execute(
            "SELECT nome, destino, valor FROM eventos WHERE sessao = %s ORDER BY id", (SESSION,)
        ).fetchall()
    assert rows == [(e["nome"], e.get("destino"), e.get("valor")) for e in JOURNEY]
