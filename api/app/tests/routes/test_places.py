"""POST /v1/places/search against a real PostGIS (see app/core/places.py)."""

from collections.abc import Iterator
from typing import Any

import psycopg
import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.ratelimit import RateLimiter
from app.main import app
from app.routes import places

JOAO_PESSOA = {"lat": -7.1195, "lng": -34.8450}

# (external id, name, category, lng, lat, municipality, published, missing)
ROWS = [
    ("1", "Perto", "waterfall", -34.85, -7.12, 2507507, True, False),
    ("2", "Vizinha", "waterfall", -34.90, -7.30, 2504603, True, False),
    ("3", "Praia", "beach", -34.82, -7.12, 2507507, True, False),
    ("4", "Rascunho", "waterfall", -34.85, -7.121, 2507507, False, False),
    ("5", "Sumiu", "waterfall", -34.85, -7.122, 2507507, True, True),
    ("6", "Distante", "viewpoint", -36.60, -7.20, None, True, False),
]


@pytest.fixture
def client(db_url: str, monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setattr(settings, "database_url", db_url)
    monkeypatch.setattr(places, "limiter", RateLimiter(limit=100))
    with psycopg.connect(db_url, autocommit=True) as conn:
        conn.execute(
            "INSERT INTO source VALUES ('t', 'Teste', 'https://example.org', 'CC0', '© Teste')"
        )
        conn.execute(
            "INSERT INTO municipality VALUES (2507507, 'João Pessoa', 'PB'), "
            "(2504603, 'Conde', 'PB')"
        )
        for row in ROWS:
            conn.execute(
                "INSERT INTO place (source_id, external_id, name, category, geom, "
                "municipality_code, published, missing_since, kind, collected_at) VALUES "
                "('t', %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326)::geography, %s, %s, "
                "CASE WHEN %s THEN now() END, 'community', now())",
                row,
            )
        yield TestClient(app)
        conn.execute("DELETE FROM place WHERE source_id = 't'")
        conn.execute("DELETE FROM source WHERE id = 't'")
        conn.execute("DELETE FROM municipality")


def search(client: TestClient, **body: object) -> dict[str, object]:
    res = client.post("/v1/places/search", json=body)
    assert res.status_code == 200, res.text
    answer: dict[str, object] = res.json()
    return answer


def names(answer: dict[str, object]) -> list[str]:
    items = answer["items"]
    assert isinstance(items, list)
    return [item["name"] for item in items]


@pytest.mark.integration
def test_radius_crosses_municipalities_nearest_first(client: TestClient) -> None:
    answer = search(client, **JOAO_PESSOA, categories=["waterfall"], radius_km=50)
    assert names(answer) == ["Perto", "Vizinha"]  # no draft, no vanished record
    assert (answer["total"], answer["origin"], answer["distance_type"]) == (
        2,
        "position",
        "straight_line",
    )
    items = answer["items"]
    assert isinstance(items, list)
    assert [i["municipality"]["name"] for i in items] == ["João Pessoa", "Conde"]
    assert items[0]["distance_km"] < items[1]["distance_km"]
    assert items[0]["source"]["attribution"] == "© Teste"
    assert items[0]["also_from"] == []


@pytest.mark.integration
def test_a_duplicate_shows_once_with_both_sources(client: TestClient, db_url: str) -> None:
    with psycopg.connect(db_url, autocommit=True) as conn:
        conn.execute(
            "INSERT INTO source VALUES ('t2', 'Outra', 'https://example.net', 'CC0', '© Outra')"
        )
        conn.execute(
            "INSERT INTO place (source_id, external_id, name, category, geom, kind, collected_at, "
            "published, duplicate_of) SELECT 't2', 'x', name, category, geom, kind, collected_at, "
            "true, id FROM place WHERE source_id = 't' AND external_id = '1'"
        )
        answer = search(client, **JOAO_PESSOA, categories=["waterfall"], radius_km=5)
        conn.execute("DELETE FROM place WHERE source_id = 't2'")
        conn.execute("DELETE FROM source WHERE id = 't2'")
    assert names(answer) == ["Perto"]
    items = answer["items"]
    assert isinstance(items, list)
    assert [s["name"] for s in items[0]["also_from"]] == ["Outra"]


@pytest.mark.integration
def test_pagination(client: TestClient) -> None:
    answer = search(client, **JOAO_PESSOA, limit=1, offset=1)
    assert len(names(answer)) == 1
    assert answer["total"] == 3


@pytest.mark.integration
def test_nothing_found_suggests_a_wider_radius(client: TestClient) -> None:
    answer = search(client, **JOAO_PESSOA, categories=["viewpoint"], radius_km=10)
    assert (answer["items"], answer["total"]) == ([], 0)
    suggested = answer["suggested_radius_km"]
    assert isinstance(suggested, int) and 190 <= suggested <= 200
    assert names(search(client, **JOAO_PESSOA, categories=["viewpoint"], radius_km=suggested))


@pytest.mark.integration
def test_no_suggestion_when_nothing_exists(client: TestClient) -> None:
    answer = search(client, **JOAO_PESSOA, categories=["museum"])
    assert (answer["items"], answer["suggested_radius_km"]) == ([], None)


@pytest.mark.integration
def test_search_from_a_municipality(client: TestClient) -> None:
    answer = search(client, municipality=2504603, radius_km=5)
    assert (names(answer), answer["origin"]) == (["Vizinha"], "municipality_estimate")
    unknown = client.post("/v1/places/search", json={"municipality": 2500106})
    assert unknown.status_code == 404


@pytest.mark.integration
def test_position_is_not_logged(client: TestClient, capfd: pytest.CaptureFixture[str]) -> None:
    search(client, lat=-7.123456, lng=-34.654321)
    logged = "".join(capfd.readouterr())
    assert "7.123456" not in logged and "34.654321" not in logged


@pytest.mark.unit
@pytest.mark.parametrize(
    "body",
    [
        {},
        {"lat": -7.1},
        {**JOAO_PESSOA, "municipality": 2507507},
        {**JOAO_PESSOA, "radius_km": 301},
        {**JOAO_PESSOA, "limit": 51},
        {**JOAO_PESSOA, "categories": ["x'; drop"]},
        {**JOAO_PESSOA, "name": "Ana"},
    ],
)
def test_invalid_search_is_422(monkeypatch: pytest.MonkeyPatch, body: dict[str, object]) -> None:
    monkeypatch.setattr(places, "limiter", RateLimiter(limit=100))
    assert TestClient(app).post("/v1/places/search", json=body).status_code == 422


@pytest.mark.unit
def test_database_down_is_503_and_limit_is_429(monkeypatch: pytest.MonkeyPatch) -> None:
    def boom(query: object) -> None:
        raise psycopg.OperationalError("down")

    monkeypatch.setattr("app.core.places.search", boom)
    monkeypatch.setattr(places, "limiter", RateLimiter(limit=1))
    client = TestClient(app)
    assert client.post("/v1/places/search", json=JOAO_PESSOA).status_code == 503
    assert client.post("/v1/places/search", json=JOAO_PESSOA).status_code == 429


def recommend(client: TestClient, **body: object) -> dict[str, Any]:
    res = client.post("/v1/places/recommend", json=body)
    assert res.status_code == 200, res.text
    answer: dict[str, Any] = res.json()
    return answer


@pytest.mark.integration
def test_recommend_ranks_with_reasons(client: TestClient) -> None:
    wanted = {"categories": ["waterfall"]}
    answer = recommend(client, **JOAO_PESSOA, preferences=wanted)
    assert [i["name"] for i in answer["items"]] == ["Perto", "Vizinha"]
    assert (answer["total"], answer["message"]) == (2, None)
    first = answer["items"][0]
    assert first["score"] > answer["items"][1]["score"]
    assert {"key": "confidence", "note": "Dados ainda sem conferência", "known": False} in first[
        "reasons"
    ]


@pytest.mark.integration
def test_recommend_fetches_by_vibe_and_uses_the_radius_said(client: TestClient) -> None:
    culture = recommend(client, **JOAO_PESSOA, preferences={"vibes": ["praia"]})
    assert [i["name"] for i in culture["items"]] == ["Praia"]
    near = recommend(client, **JOAO_PESSOA, preferences={"radius_km": 5})
    assert {i["name"] for i in near["items"]} == {"Perto", "Praia"}


@pytest.mark.integration
def test_recommend_says_when_it_does_not_know(client: TestClient) -> None:
    answer = recommend(client, **JOAO_PESSOA, preferences={"price": "free", "children": True})
    assert answer["message"].startswith("Não sei o bastante")
    assert all(i["score"] is None for i in answer["items"])


@pytest.mark.integration
def test_municipalities_with_something_to_show(client: TestClient) -> None:
    res = client.get("/v1/places/municipalities")
    assert res.json() == [
        {"code": 2504603, "name": "Conde", "uf": "PB", "places": 1},
        {"code": 2507507, "name": "João Pessoa", "uf": "PB", "places": 2},
    ]


@pytest.mark.integration
def test_recommend_unknown_municipality_is_404(client: TestClient) -> None:
    res = client.post("/v1/places/recommend", json={"municipality": 2500106})
    assert res.status_code == 404


@pytest.mark.unit
def test_recommend_and_list_without_database_are_503(monkeypatch: pytest.MonkeyPatch) -> None:
    def boom(*args: object, **kwargs: object) -> None:
        raise psycopg.OperationalError("down")

    monkeypatch.setattr(places, "limiter", RateLimiter(limit=10))
    monkeypatch.setattr("app.core.recommendations.recommend", boom)
    monkeypatch.setattr("app.core.places.municipalities", boom)
    client = TestClient(app)
    assert client.post("/v1/places/recommend", json=JOAO_PESSOA).status_code == 503
    assert client.get("/v1/places/municipalities").status_code == 503
