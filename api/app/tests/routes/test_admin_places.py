"""Curating imported places in /admin, with the command line's rules."""

import uuid
from collections.abc import Iterator

import psycopg
import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.ingest.runner import import_places
from app.main import app
from app.services import curation
from app.tests.test_auth import SECRET, bearer, token
from app.tests.test_curate import Importer, place

pytestmark = pytest.mark.integration
BASE = "/admin/places"
RECORDS = [
    place("a", "Cachoeira do Roncador", municipality=2507507),
    place("b", "Cachoeira do Roncador Grande", lat=-7.1201, municipality=2507507),
    place("c", "Mirante 100%", lat=-7.30, category="viewpoint"),
]


@pytest.fixture
def conn(db_url: str) -> Iterator[psycopg.Connection]:
    with psycopg.connect(db_url, autocommit=True) as c:
        c.execute("INSERT INTO municipality VALUES (2507507, 'João Pessoa', 'PB')")
        import_places(db_url, Importer(RECORDS))
        curation.check(db_url)
        yield c
        c.execute("DELETE FROM place WHERE source_id = 'cur'")
        c.execute("DELETE FROM ingest_run WHERE source_id = 'cur'")
        c.execute("DELETE FROM source WHERE id = 'cur'")
        c.execute("DELETE FROM municipality")


@pytest.fixture
def client(db_url: str, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(settings, "supabase_jwt_secret", SECRET)
    monkeypatch.setattr(settings, "supabase_url", "")
    monkeypatch.setattr(settings, "database_url", db_url)
    return TestClient(app, headers=bearer(token(uuid.uuid4(), "admin")))


def names(client: TestClient, **params: object) -> list[str]:
    return [p["name"] for p in client.get(BASE, params=params).json()["items"]]  # type: ignore[arg-type]


def test_search_and_filters(client: TestClient, conn: psycopg.Connection) -> None:
    page = client.get(BASE).json()
    assert page["total"] == 3
    assert page["municipalities"] == [[2507507, "João Pessoa"]]
    assert page["categories"] == ["viewpoint", "waterfall"]
    assert names(client, search="100%") == ["Mirante 100%"]
    assert names(client, search="%") == ["Mirante 100%"]  # typed text, not a wildcard
    assert names(client, category="viewpoint") == ["Mirante 100%"]
    assert len(names(client, municipality=2507507)) == 2
    assert names(client, pending=True) == ["Cachoeira do Roncador Grande"]
    assert names(client, status="published") == []
    assert len(names(client, status="unpublished")) == 3
    assert names(client, page=2) == []


def test_curation_follows_the_rules_and_survives_a_reimport(
    client: TestClient, conn: psycopg.Connection, db_url: str
) -> None:
    ids = {p["name"]: p["id"] for p in client.get(BASE).json()["items"]}
    first, second = ids["Cachoeira do Roncador"], ids["Cachoeira do Roncador Grande"]
    third = ids["Mirante 100%"]

    assert client.post(f"{BASE}/{second}/publish").status_code == 409  # waiting for an answer
    detail = client.get(f"{BASE}/{second}").json()
    assert [(s["id"], s["same"]) for s in detail["similar"]] == [(first, None)]
    answered = client.post(f"{BASE}/{second}/pair", json={"otherId": first, "same": False}).json()
    assert answered["flags"] == []
    assert client.post(f"{BASE}/{second}/publish").json()["published"] is True
    assert client.post(f"{BASE}/{second}/publish").status_code == 200  # again is fine

    held = client.post(f"{BASE}/{third}/hold", json={"reason": "fechado"}).json()
    assert (held["heldReason"], held["published"]) == ("fechado", False)
    assert client.post(f"{BASE}/{third}/publish").status_code == 409
    assert names(client, status="held") == ["Mirante 100%"]

    import_places(db_url, Importer(RECORDS))
    curation.check(db_url)
    assert client.get(f"{BASE}/{third}").json()["heldReason"] == "fechado"
    assert client.get(f"{BASE}/{second}").json()["similar"][0]["same"] is False
    assert client.post(f"{BASE}/{third}/release").json()["heldReason"] is None
    pair = {"otherId": third, "same": True}
    assert client.post(f"{BASE}/{third}/pair", json=pair).status_code == 409
    assert client.post(f"{BASE}/{third}/pair", json=pair | {"otherId": 0}).status_code == 404


def test_media_needs_credit(client: TestClient, conn: psycopg.Connection) -> None:
    place_id = client.get(BASE).json()["items"][0]["id"]
    url = f"{BASE}/{place_id}/media"
    media = {
        "url": "https://example.org/a.jpg",
        "author": "Autora",
        "license": "CC BY 4.0",
        "sourceUrl": "https://example.org/a",
    }
    for key in media:
        assert client.post(url, json={**media, key: ""}).status_code == 422
    added = client.post(url, json=media)
    assert added.status_code == 201
    media_id = added.json()["media"][0]["id"]
    assert client.delete(f"{url}/{media_id}").status_code == 204
    assert client.delete(f"{url}/{media_id}").status_code == 404
    assert client.get(f"{BASE}/{place_id}").json()["media"] == []
    assert client.post(f"{BASE}/0/media", json=media).status_code == 404
    assert client.get(f"{BASE}/0").status_code == 404
    assert client.post(f"{BASE}/0/hold", json={"reason": "x"}).status_code == 404


def test_database_down_is_503(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def down(*args: object, **kwargs: object) -> None:
        raise psycopg.OperationalError("down")

    monkeypatch.setattr(psycopg, "connect", down)
    assert client.get(BASE).status_code == 503
