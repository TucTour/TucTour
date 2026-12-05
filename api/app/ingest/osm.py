"""Attractions from an OpenStreetMap extract, restricted to the pilot state (ADR 0003: ODbL 1.0).

The municipality of each place comes from the boundaries in the same file (`IBGE:GEOCODIGO`), so a
record never mixes two sources. Run `ibge` first: the codes must exist in `municipality`.
"""

from collections.abc import Iterator
from dataclasses import replace
from pathlib import Path
from statistics import fmean
from typing import Any

import osmium
import psycopg
from osmium.osm import Area, Node, Way

from app.ingest.runner import Counts, IngestError, Record, Source, import_places

SOURCE = Source(
    "osm",
    "OpenStreetMap",
    "https://www.openstreetmap.org/copyright",
    "ODbL 1.0",
    "© colaboradores do OpenStreetMap",
)
PILOT_STATE = "25"  # Paraíba, first digits of its IBGE codes (spec experience-engine)

# (tag key, tag value, our category). The first match wins.
RULES = [
    ("waterway", "waterfall", "waterfall"),
    ("natural", "beach", "beach"),
    ("boundary", "national_park", "nature_reserve"),
    ("leisure", "nature_reserve", "nature_reserve"),
    ("leisure", "park", "park"),
    ("tourism", "viewpoint", "viewpoint"),
    ("tourism", "museum", "museum"),
    *[
        ("historic", value, "heritage")
        for value in (
            "monument", "memorial", "fort", "castle", "ruins", "archaeological_site",
            "manor", "building", "church",
        )
    ],
    ("tourism", "attraction", "attraction"),
    ("amenity", "restaurant", "restaurant"),
    ("highway", "path", "trail"),
]
KEYS = sorted({key for key, _, _ in RULES})
ATTRIBUTES = ("opening_hours", "fee", "access", "wheelchair", "website", "wikidata")


def classify(tags: dict[str, str]) -> str | None:
    if tags.get("access") in ("private", "no"):
        return None
    category = next((c for key, value, c in RULES if tags.get(key) == value), None)
    name = tags.get("name", "").casefold()
    if category == "park" and name.startswith("praça"):
        return "square"  # town squares are tagged as parks in Brazil
    if category == "trail" and not (
        "sac_scale" in tags or "trail_visibility" in tags or name.startswith("trilha")
    ):
        return None  # a named path with no hiking tag is usually a town alley
    return category


def centre(nodes: Any) -> tuple[float, float] | None:
    # ponytail: mean of the vertices, fine for "how far"; use ST_PointOnSurface if pins look off.
    points = [(n.location.lon, n.location.lat) for n in nodes if n.location.valid()]
    if not points:
        return None
    if len(points) > 1 and points[0] == points[-1]:
        points = points[:-1]  # a closed way repeats its first node
    return fmean(p[0] for p in points), fmean(p[1] for p in points)


def read(path: Path) -> tuple[list[Record], dict[int, str]]:
    """Candidate places from anywhere in the file, and the pilot municipalities as hex WKB."""
    places: list[Record] = []
    boundaries: dict[int, str] = {}
    wkb = osmium.geom.WKBFactory()
    processor = (
        osmium.FileProcessor(str(path))
        .with_locations()
        .with_areas()
        .with_filter(osmium.filter.KeyFilter(*KEYS))
    )
    for obj in processor:
        tags = dict(obj.tags)
        point: tuple[float, float] | None
        if isinstance(obj, Area):
            code = tags.get("IBGE:GEOCODIGO", "")
            if tags.get("admin_level") == "8" and code.startswith(PILOT_STATE) and code.isdigit():
                boundaries[int(code)] = wkb.create_multipolygon(obj)
                continue
            if obj.from_way():
                continue  # already seen as a way
            point = centre([n for ring in obj.outer_rings() for n in ring])
            external_id = f"r{obj.orig_id()}"
        elif isinstance(obj, Node):
            point = (obj.location.lon, obj.location.lat)
            external_id = f"n{obj.id}"
        elif isinstance(obj, Way):
            point = centre(obj.nodes)
            external_id = f"w{obj.id}"
        else:
            continue  # relations arrive again as areas
        category = classify(tags)
        if not category or not tags.get("name") or not point:
            continue
        attributes: dict[str, object] = {k: tags[k] for k in ATTRIBUTES if k in tags}
        places.append(
            Record(external_id, tags["name"], category, point[0], point[1], attributes, "community")
        )
    return places, boundaries


def locate(url: str, places: list[Record], boundaries: dict[int, str]) -> Iterator[Record]:
    """Keep the places inside a pilot municipality and say which one."""
    with psycopg.connect(url) as conn:
        conn.execute("CREATE TEMP TABLE area (code int, geom geometry)")
        conn.execute("CREATE TEMP TABLE spot (i int, geom geometry)")
        with conn.cursor() as cursor:
            cursor.executemany(
                "INSERT INTO area VALUES (%s, ST_SetSRID(ST_GeomFromWKB(decode(%s, 'hex')), 4326))",
                list(boundaries.items()),
            )
            cursor.executemany(
                "INSERT INTO spot VALUES (%s, ST_SetSRID(ST_MakePoint(%s, %s), 4326))",
                [(i, p.lng, p.lat) for i, p in enumerate(places)],
            )
        conn.execute("CREATE INDEX ON area USING gist (geom)")
        rows = conn.execute(
            "SELECT DISTINCT ON (spot.i) spot.i, area.code FROM spot "
            "JOIN area ON ST_Covers(area.geom, spot.geom) ORDER BY spot.i, area.code"
        ).fetchall()
        conn.rollback()
    for index, code in rows:
        yield replace(places[index], municipality_code=code)


def save_boundaries(url: str, boundaries: dict[int, str]) -> None:
    """Kept so that curation can tell when a place falls outside its municipality."""
    with psycopg.connect(url) as conn, conn.cursor() as cursor:
        cursor.executemany(
            "INSERT INTO municipality_area (municipality_code, source_id, geom) "
            "VALUES (%s, %s, ST_Multi(ST_SetSRID(ST_GeomFromWKB(decode(%s, 'hex')), 4326))) "
            "ON CONFLICT (municipality_code) DO UPDATE SET source_id = excluded.source_id, "
            "geom = excluded.geom",
            [(code, SOURCE.id, wkb) for code, wkb in boundaries.items()],
        )


class OsmImporter:
    source = SOURCE

    def __init__(self, url: str, path: Path) -> None:
        self.url, self.path = url, path

    def records(self) -> Iterator[Record]:
        if not self.path.is_file():
            raise IngestError("extract file not found")
        places, boundaries = read(self.path)
        if not boundaries:
            raise IngestError("no pilot municipality boundary in the file")
        with psycopg.connect(self.url) as conn:
            known = {row[0] for row in conn.execute("SELECT ibge_code FROM municipality")}
        if unknown := boundaries.keys() - known:
            raise IngestError(f"{len(unknown)} municipality codes unknown: run ibge first")
        save_boundaries(self.url, boundaries)
        yield from locate(self.url, places, boundaries)


def import_osm(url: str, path: str) -> Counts:
    return import_places(url, OsmImporter(url, Path(path)))
