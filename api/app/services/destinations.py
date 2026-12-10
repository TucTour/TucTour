"""Destination and origin catalogue, read once from app/data/destinations.json.

ponytail: a file validated at startup; move to tables when the catalogue is edited by people.
"""

import json
from functools import lru_cache
from pathlib import Path

from pydantic import TypeAdapter

from app.core.config import settings
from app.schemas.conversation import World
from app.schemas.destination import CatalogFile, DestinationOut, OriginOut
from app.services.geo import distance_km

PATH = Path(__file__).resolve().parent.parent / "data" / "destinations.json"
# Written from web/src/data/immersive/worlds.ts; a web test fails when they drift apart.
WORLDS_PATH = PATH.with_name("worlds.json")


def _crowding() -> dict[str, list[int]]:
    """The ANAC index of the destinations most travellers fly to (see destination_airports.json)."""
    airports = json.loads(PATH.with_name("destination_airports.json").read_text("utf-8"))
    index = json.loads(PATH.with_name("crowding.json").read_text("utf-8"))["destinations"]
    return {
        dest: index[dest]["index"]
        for dest, entry in airports.items()
        if isinstance(entry, dict) and entry.get("byAir") and index.get(dest, {}).get("index")
    }


def _climate() -> dict[str, dict[str, list[float]]]:
    entries = json.loads(PATH.with_name("climate.json").read_text("utf-8"))["destinations"]
    return {
        dest: {"rain_days": m["rainDays5mm"], "dew_point": m["dewPoint"]}
        for dest, entry in entries.items()
        if (m := entry["months"])
    }


@lru_cache(maxsize=1)
def catalog() -> CatalogFile:
    full = CatalogFile.model_validate(json.loads(PATH.read_text("utf-8")))
    crowding, climate = _crowding(), _climate()
    return full.model_copy(
        update={
            "destinations": [
                d.model_copy(update={"crowding": crowding.get(d.id), **climate.get(d.id, {})})
                for d in full.destinations
            ]
        }
    )


@lru_cache(maxsize=1)
def worlds() -> list[World]:
    return TypeAdapter(list[World]).validate_json(WORLDS_PATH.read_bytes())


def destinations() -> list[DestinationOut]:
    """Published destinations (all while SHOW_DRAFTS is on): every route reads through here."""
    return [d for d in catalog().destinations if d.published or settings.show_drafts]


def origins() -> list[OriginOut]:
    return catalog().origins


def nearest_origin(lat: float, lng: float) -> OriginOut | None:
    return min(origins(), key=lambda o: distance_km(lat, lng, o.lat, o.lng), default=None)


def destination(destination_id: str) -> DestinationOut | None:
    return next((d for d in destinations() if d.id == destination_id), None)
