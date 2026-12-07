"""Published places around a point (PostGIS, straight line distance)."""

import math
from typing import Any

import psycopg
from psycopg.rows import dict_row

from app.core.config import settings
from app.schemas.place import (
    MAX_RADIUS_KM,
    MunicipalityCountOut,
    PlaceOut,
    PlaceSearchIn,
    PlaceSearchOut,
)

VISIBLE = """
p.published AND p.missing_since IS NULL AND p.duplicate_of IS NULL
AND (%(categories)s::text[] IS NULL OR p.category = ANY(%(categories)s))
"""

HERE = "ST_SetSRID(ST_MakePoint(%(lng)s, %(lat)s), 4326)::geography"

SEARCH = f"""
SELECT p.id, p.name, p.category, p.attributes, p.kind, p.collected_at, p.confidence,
       ST_Distance(p.geom, {HERE}) / 1000 AS distance_km,
       ST_Y(p.geom::geometry) AS lat, ST_X(p.geom::geometry) AS lng,
       m.ibge_code, m.name AS municipality_name, m.uf,
       s.name AS source_name, s.attribution, s.url AS source_url,
       (SELECT coalesce(jsonb_agg(DISTINCT jsonb_build_object(
                 'name', o.name, 'attribution', o.attribution, 'url', o.url)), '[]')
        FROM place d JOIN source o ON o.id = d.source_id
        WHERE d.duplicate_of = p.id AND d.source_id <> p.source_id) AS also_from,
       count(*) OVER () AS total
FROM place p
JOIN source s ON s.id = p.source_id
LEFT JOIN municipality m ON m.ibge_code = p.municipality_code
WHERE {VISIBLE} AND ST_DWithin(p.geom, {HERE}, %(radius_m)s)
ORDER BY distance_km, p.id
LIMIT %(limit)s OFFSET %(offset)s
"""

NEAREST = f"""
SELECT min(ST_Distance(p.geom, {HERE})) / 1000 AS km
FROM place p WHERE {VISIBLE} AND ST_DWithin(p.geom, {HERE}, {MAX_RADIUS_KM * 1000})
"""

# There are no municipal boundaries stored: the middle of the places we know stands in.
CENTRE = """
SELECT ST_Y(c) AS lat, ST_X(c) AS lng FROM (
  SELECT ST_Centroid(ST_Collect(geom::geometry)) AS c
  FROM place WHERE municipality_code = %s AND published AND missing_since IS NULL
) AS known
"""


MUNICIPALITIES = """
SELECT m.ibge_code AS code, m.name, m.uf, count(*) AS places
FROM place p JOIN municipality m ON m.ibge_code = p.municipality_code
WHERE p.published AND p.missing_since IS NULL AND p.duplicate_of IS NULL
GROUP BY m.ibge_code ORDER BY m.name
"""


class UnknownMunicipality(Exception):
    """We have no published place there, so we do not know where it is."""


def item(row: dict[str, Any]) -> PlaceOut:
    municipality = (
        {"code": row["ibge_code"], "name": row["municipality_name"], "uf": row["uf"]}
        if row["ibge_code"]
        else None
    )
    return PlaceOut.model_validate(
        {
            **row,
            "distance_km": round(row["distance_km"], 1),
            "municipality": municipality,
            "attributes": {k: str(v) for k, v in row["attributes"].items()},
            "source": {
                "name": row["source_name"],
                "attribution": row["attribution"],
                "url": row["source_url"],
            },
        }
    )


def municipalities() -> list[MunicipalityCountOut]:
    """Where there is something to show: the choice for who does not share a position."""
    with psycopg.connect(settings.database_url, connect_timeout=5, row_factory=dict_row) as conn:
        return [MunicipalityCountOut.model_validate(r) for r in conn.execute(MUNICIPALITIES)]


def search(query: PlaceSearchIn, limit: int | None = None) -> PlaceSearchOut:
    """`limit` lets the ranking look at more candidates than one page of the public search."""
    # ponytail: one connection per request, like the other routes; pool if latency matters.
    with psycopg.connect(settings.database_url, connect_timeout=5, row_factory=dict_row) as conn:
        lat, lng, origin = query.lat, query.lng, "position"
        if query.municipality is not None:
            centre = conn.execute(CENTRE, (query.municipality,)).fetchone()
            if not centre or centre["lat"] is None:
                raise UnknownMunicipality
            lat, lng, origin = centre["lat"], centre["lng"], "municipality_estimate"
        params = {
            "lat": lat,
            "lng": lng,
            "categories": query.categories,
            "radius_m": query.radius_km * 1000,
            "limit": limit or query.limit,
            "offset": query.offset,
        }
        rows = conn.execute(SEARCH, params).fetchall()
        suggestion = None
        if not rows and query.offset == 0:
            nearest = conn.execute(NEAREST, params).fetchone()
            if nearest and nearest["km"] is not None:
                suggestion = min(MAX_RADIUS_KM, math.ceil(nearest["km"] / 10) * 10)
    return PlaceSearchOut.model_validate(
        {
            "items": [item(row) for row in rows],
            "total": rows[0]["total"] if rows else 0,
            "origin": origin,
            "suggested_radius_km": suggestion,
        }
    )
