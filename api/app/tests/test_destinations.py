import copy
import json

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import app
from app.schemas.destination import CatalogFile
from app.services import destinations

pytestmark = pytest.mark.unit
client = TestClient(app)


def test_lists_the_destinations_in_camel_case() -> None:
    res = client.get("/destinations")
    assert res.status_code == 200
    assert res.headers["cache-control"] == "public, max-age=300"
    gramado = next(d for d in res.json() if d["id"] == "gramado")
    assert gramado["minDays"] == 3
    assert gramado["bestMonths"] == [4, 5, 6, 7, 10, 11]
    assert len(gramado["temps"]) == len(gramado["rain"]) == 12
    assert set(gramado["fit"]) == {"casal", "familia", "amigos", "solo"}
    assert gramado["attractions"][0]["for"] == ["familia", "casal"]


def test_gets_one_destination_and_knows_when_it_does_not_exist() -> None:
    assert client.get("/destinations/bonito").json()["uf"] == "MS"
    assert client.get("/destinations/atlantida").status_code == 404


@pytest.mark.parametrize(
    ("lat", "lng", "origin"),
    [
        (-29.68, -53.8, "poa"),  # Santa Maria
        (-29.17, -51.52, "poa"),  # Caxias do Sul
        (-3.73, -38.52, "rec"),  # Fortaleza
        (-23.0, -46.0, "sao"),
    ],
)
def test_the_nearest_origin_is_the_closest_departure_city(
    lat: float, lng: float, origin: str
) -> None:
    res = client.get("/origins/nearest", params={"lat": lat, "lng": lng})
    assert res.json()["id"] == origin


BAD_POSITIONS = [{"lat": 120, "lng": -50}, {"lat": "x", "lng": -50}, {"lat": -29}, {}]


@pytest.mark.parametrize("params", BAD_POSITIONS)
def test_the_nearest_origin_rejects_a_missing_or_invalid_position(
    params: dict[str, object],
) -> None:
    assert client.get("/origins/nearest", params=params).status_code == 422  # type: ignore[arg-type]


def test_lists_the_origins() -> None:
    res = client.get("/origins")
    assert res.status_code == 200
    assert {"id": "poa", "name": "Porto Alegre", "lat": -30.03, "lng": -51.23} in res.json()


def raw() -> dict[str, object]:
    return copy.deepcopy(json.loads(destinations.PATH.read_text("utf-8")))


def test_the_catalogue_file_is_valid() -> None:
    assert len(CatalogFile.model_validate(raw()).destinations) >= 8


@pytest.mark.parametrize(
    "mutate",
    [
        lambda d: d["destinations"][0].update(temps=[20] * 11),
        lambda d: d["destinations"][0].update(bestMonths=[12]),
        lambda d: d["destinations"][0]["fit"].pop("solo"),
        lambda d: d["destinations"][0].update(region="Norte"),
        lambda d: d["destinations"].append(d["destinations"][0]),
        lambda d: d["origins"][0].update(lat="x"),
    ],
)
def test_a_broken_catalogue_does_not_load(mutate: object) -> None:
    data = raw()
    mutate(data)  # type: ignore[operator]
    with pytest.raises(ValidationError):
        CatalogFile.model_validate(data)
