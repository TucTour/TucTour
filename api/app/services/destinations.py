"""Destination and origin catalogue, read once from app/data/destinations.json.

ponytail: a file validated at startup; move to tables when the catalogue is edited by people.
"""

import json
from functools import lru_cache
from pathlib import Path

from app.schemas.destination import CatalogFile, DestinationOut, OriginOut
from app.services.geo import distance_km

PATH = Path(__file__).resolve().parent.parent / "data" / "destinations.json"


@lru_cache(maxsize=1)
def catalog() -> CatalogFile:
    return CatalogFile.model_validate(json.loads(PATH.read_text("utf-8")))


def destinations() -> list[DestinationOut]:
    return catalog().destinations


def origins() -> list[OriginOut]:
    return catalog().origins


def nearest_origin(lat: float, lng: float) -> OriginOut | None:
    return min(origins(), key=lambda o: distance_km(lat, lng, o.lat, o.lng), default=None)


def destination(destination_id: str) -> DestinationOut | None:
    return next((d for d in destinations() if d.id == destination_id), None)
