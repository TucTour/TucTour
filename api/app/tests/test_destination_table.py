"""The `destination` table: its initial load, who may read it and what happens without it."""

import json

import psycopg
import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app
from app.services import destinations
from app.tests.conftest import DATABASE_ROWS

client = TestClient(app)
FILE = json.loads(destinations.PATH.read_text("utf-8"))["destinations"]


@pytest.mark.integration
def test_public_routes_answer_the_same_from_the_table(
    db_url: str, monkeypatch: pytest.MonkeyPatch
) -> None:
    from_file = client.get("/destinations").json()
    monkeypatch.setattr(settings, "database_url", db_url)
    monkeypatch.setattr(destinations, "_rows", DATABASE_ROWS)
    destinations.forget()
    assert destinations._rows() == FILE
    assert client.get("/destinations").json() == from_file


@pytest.mark.integration
@pytest.mark.parametrize("role", ["anon", "authenticated"])
def test_clients_cannot_touch_the_table(db_url: str, role: str) -> None:
    with psycopg.connect(db_url) as conn:
        conn.execute(f"SET ROLE {role}")  # noqa: S608 - fixed role names
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            conn.execute("SELECT 1 FROM destination")


@pytest.mark.unit
def test_database_down_keeps_the_last_answer_or_says_503(monkeypatch: pytest.MonkeyPatch) -> None:
    def down() -> list[dict[str, object]]:
        raise psycopg.OperationalError("down")

    before = client.get("/destinations").json()
    monkeypatch.setattr(destinations, "_rows", down)
    monkeypatch.setattr(destinations, "TTL_S", 0.0)
    assert client.get("/destinations").json() == before
    destinations.forget()
    response = client.get("/destinations")
    assert (response.status_code, response.json()["code"]) == (503, "service_unavailable")
    assert client.get("/origins").status_code == 200  # the cities do not need the database
