"""Destinations (the `destination` table) and departure cities (app/data/destinations.json).

The file's destinations are only the initial load of the table (migration 0008) and test data.
"""

import json
import time
from functools import lru_cache
from pathlib import Path
from typing import Any

import psycopg
from pydantic import TypeAdapter, ValidationError

from app.core.config import settings
from app.core.logging import get_logger
from app.schemas.conversation import World
from app.schemas.destination import CatalogFile, DestinationOut, OriginOut
from app.services.geo import distance_km

log = get_logger("destinations")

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


class CatalogUnavailable(Exception):
    """The database cannot be read and there is no earlier answer to fall back on."""


def _rows() -> list[dict[str, Any]]:
    with psycopg.connect(settings.database_url, connect_timeout=3) as conn:
        return [doc for (doc,) in conn.execute("SELECT doc FROM destination ORDER BY position")]


def _build(rows: list[dict[str, Any]]) -> CatalogFile:
    origins = json.loads(PATH.read_text("utf-8"))["origins"]
    full = CatalogFile.model_validate({"origins": origins, "destinations": rows})
    crowding, climate = _crowding(), _climate()
    return full.model_copy(
        update={
            "destinations": [
                d.model_copy(update={"crowding": crowding.get(d.id), **climate.get(d.id, {})})
                for d in full.destinations
            ]
        }
    )


# (when it was read, what was read). Edits made in /admin show up after TTL_S, in every process.
_cache: tuple[float, CatalogFile] | None = None
TTL_S = 30.0


def forget() -> None:
    global _cache
    _cache = None


def catalog() -> CatalogFile:
    """Read from the database at most every TTL_S; if that fails, the last good answer goes on."""
    global _cache
    now = time.monotonic()
    if _cache and now - _cache[0] < TTL_S:
        return _cache[1]
    try:
        fresh = _build(_rows())
    except (psycopg.Error, ValidationError) as error:
        log.exception("catalogue read failed")
        if _cache is None:
            raise CatalogUnavailable from error
        fresh = _cache[1]
    _cache = (now, fresh)
    return fresh


@lru_cache(maxsize=1)
def worlds() -> list[World]:
    return TypeAdapter(list[World]).validate_json(WORLDS_PATH.read_bytes())


def destinations() -> list[DestinationOut]:
    """Published destinations (all while SHOW_DRAFTS is on): every route reads through here."""
    return [d for d in catalog().destinations if d.published or settings.show_drafts]


def origins() -> list[OriginOut]:
    """Departure cities stay in the file: nobody edits them, and they need no database."""
    file = json.loads(PATH.read_text("utf-8"))
    return TypeAdapter(list[OriginOut]).validate_python(file["origins"])


def nearest_origin(lat: float, lng: float) -> OriginOut | None:
    return min(origins(), key=lambda o: distance_km(lat, lng, o.lat, o.lng), default=None)


def destination(destination_id: str) -> DestinationOut | None:
    return next((d for d in destinations() if d.id == destination_id), None)
