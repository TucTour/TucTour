"""A traveller is never offered the city they leave from as a trip."""

from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app

pytestmark = pytest.mark.unit
client = TestClient(app)
PREFS: dict[str, Any] = {"budget": 6000, "month": 5, "days": 4, "profile": "casal"}


def ranked(origin: str, **extra: Any) -> list[str]:
    res = client.post("/rankings", json={"prefs": {**PREFS, "origin": origin}, **extra})
    assert res.status_code == 200, res.text
    return [m["destinationId"] for m in res.json()["matches"]]


def test_the_origin_city_is_not_a_suggestion() -> None:
    assert "rio-de-janeiro" not in ranked("rio")
    assert "belo-horizonte" not in ranked("bhz")
    assert "recife" not in ranked("rec")


def test_other_origins_and_neighbours_are_unchanged() -> None:
    assert "rio-de-janeiro" in ranked("sao")
    assert "petropolis" in ranked("rio")  # 46 km away: a weekend trip, kept on purpose


def test_asking_for_the_city_by_id_still_answers() -> None:
    assert ranked("rio", ids=["rio-de-janeiro"]) == ["rio-de-janeiro"]
