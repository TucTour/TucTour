"""Creating, editing, publishing and removing destinations, against Postgres."""

import json
import uuid
from typing import Any

import psycopg
import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app
from app.services import destinations
from app.tests.conftest import DATABASE_ROWS
from app.tests.test_auth import SECRET, bearer, token

ADMIN = uuid.uuid4()
AUTH = bearer(token(ADMIN, "admin", app_metadata={"role": "admin", "name": "Revisora"}))
BASE = "/admin/destinations"


@pytest.fixture
def client(db_url: str, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(settings, "supabase_jwt_secret", SECRET)
    monkeypatch.setattr(settings, "supabase_url", "")
    monkeypatch.setattr(settings, "database_url", db_url)
    monkeypatch.setattr(destinations, "_rows", DATABASE_ROWS)
    return TestClient(app, headers=AUTH)


def draft(destination_id: str, **changes: Any) -> dict[str, Any]:
    base = json.loads(destinations.PATH.read_text("utf-8"))["destinations"][0]
    doc = {k: v for k, v in base.items() if k != "reviewPending"}
    return doc | {"id": destination_id, **changes}


def public_ids(client: TestClient) -> list[str]:
    return [d["id"] for d in client.get("/destinations").json()]


@pytest.mark.integration
def test_a_destination_goes_from_draft_to_published_and_back(client: TestClient) -> None:
    # Review fields typed by hand are ignored: the destination is still a draft.
    created = client.post(
        BASE, json=draft("teste-ciclo", reviewedBy="Alguém", reviewedAt="2020-01-01")
    )
    assert created.status_code == 201
    body = created.json()
    assert (body["published"], body["everPublished"]) == (False, False)
    assert body["destination"]["reviewedBy"] is None
    assert "teste-ciclo" not in public_ids(client)
    assert any(d["id"] == "teste-ciclo" and not d["published"] for d in client.get(BASE).json())

    url = f"{BASE}/teste-ciclo"
    published = client.post(f"{url}/publish", json={"updatedAt": body["updatedAt"]}).json()
    assert published["destination"]["reviewedBy"] == "Revisora"
    assert "teste-ciclo" in public_ids(client)  # at once in this process

    # A write over an older version is refused.
    edit = {"updatedAt": body["updatedAt"], "destination": draft("teste-ciclo", name="Velho")}
    assert client.put(url, json=edit).status_code == 409
    edit = {"updatedAt": published["updatedAt"], "destination": draft("outro-id", name="Novo")}
    saved = client.put(url, json=edit).json()
    assert (saved["destination"]["id"], saved["destination"]["name"]) == ("teste-ciclo", "Novo")
    assert saved["destination"]["reviewedBy"] == "Revisora"

    # A published destination keeps what publishing demands.
    edit = {"updatedAt": saved["updatedAt"], "destination": draft("teste-ciclo", sources=[])}
    assert client.put(url, json=edit).status_code == 422

    version = {"updatedAt": saved["updatedAt"]}
    assert client.delete(url, params=version).status_code == 409
    off = client.post(f"{url}/unpublish", json=version).json()
    assert (off["published"], off["everPublished"]) == (False, True)
    assert "teste-ciclo" not in public_ids(client)
    assert client.delete(url, params={"updatedAt": off["updatedAt"]}).status_code == 409

    with psycopg.connect(settings.database_url) as conn:  # who and when are recorded
        row = conn.execute("SELECT updated_by FROM destination WHERE id = 'teste-ciclo'").fetchone()
        assert row and row[0] == ADMIN
        conn.execute("DELETE FROM destination WHERE id = 'teste-ciclo'")


@pytest.mark.integration
def test_errors_point_at_the_field_and_a_draft_can_be_deleted(client: TestClient) -> None:
    bad = client.post(BASE, json=draft("teste-erro", minDays=0))
    assert (bad.status_code, bad.json()["errors"][0]["field"]) == (422, "body.minDays")
    assert client.post(BASE, json=draft("Com Espaço")).status_code == 422
    assert client.post(BASE, json=draft("gramado")).status_code == 409

    body = client.post(BASE, json=draft("teste-erro", sources=[])).json()
    url = f"{BASE}/teste-erro"
    assert client.get(url).json()["destination"]["id"] == "teste-erro"
    refused = client.post(f"{url}/publish", json={"updatedAt": body["updatedAt"]})
    assert refused.status_code == 422 and "source" in refused.json()["message"]
    assert client.delete(url, params={"updatedAt": body["updatedAt"]}).status_code == 204
    assert client.get(url).status_code == 404


@pytest.mark.unit
def test_database_down_is_503(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def down(*args: object, **kwargs: object) -> None:
        raise psycopg.OperationalError("down")

    monkeypatch.setattr(psycopg, "connect", down)
    assert client.get(BASE).status_code == 503
