"""What /admin does with imported places. Source data is only read (ADR 0003)."""

from typing import Any

import psycopg
from psycopg.rows import dict_row

from app.core.config import settings
from app.schemas.destination import SourceOut
from app.schemas.place_admin import (
    AdminPlace,
    AdminPlacePage,
    AdminPlaceSummary,
    MediaIn,
    MediaOut,
    SimilarPlace,
    Status,
)
from app.services import curation

PAGE = 50


class NotFound(Exception):
    pass


class Conflict(Exception):
    """The message says why, in the admin's language."""


SUMMARY = """
p.id, p.name, p.category, m.name AS municipality, p.published, p.flags, p.duplicate_of,
p.held_reason
"""

FILTERS = """
FROM place p LEFT JOIN municipality m ON m.ibge_code = p.municipality_code
WHERE (%(search)s::text IS NULL OR p.name ILIKE '%%' || %(search)s || '%%')
  AND (%(municipality)s::int IS NULL OR p.municipality_code = %(municipality)s)
  AND (%(category)s::text IS NULL OR p.category = %(category)s)
  AND (%(status)s::text IS NULL OR CASE %(status)s
         WHEN 'published' THEN p.published
         WHEN 'held' THEN p.held_reason IS NOT NULL
         ELSE NOT p.published END)
  AND (NOT %(pending)s OR p.flags <> '{}' OR p.duplicate_of IS NOT NULL)
"""


def _connect() -> psycopg.Connection[dict[str, Any]]:
    return psycopg.connect(settings.database_url, connect_timeout=5, row_factory=dict_row)


def search(
    search: str | None,
    municipality: int | None,
    category: str | None,
    status: Status | None,
    pending: bool,
    page: int,
) -> AdminPlacePage:
    params: dict[str, Any] = {
        # What was typed is text, not a pattern.
        "search": search.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        if search
        else None,
        "municipality": municipality,
        "category": category,
        "status": status,
        "pending": pending,
        "limit": PAGE,
        "offset": (page - 1) * PAGE,
    }
    with _connect() as conn:
        total = conn.execute(f"SELECT count(*) AS n {FILTERS}", params).fetchone()
        assert total
        rows = conn.execute(
            f"SELECT {SUMMARY} {FILTERS} ORDER BY p.name, p.id LIMIT %(limit)s OFFSET %(offset)s",
            params,
        )
        items = [AdminPlaceSummary.model_validate(r) for r in rows]
        towns = conn.execute(
            "SELECT ibge_code AS code, name FROM municipality m WHERE EXISTS "
            "(SELECT 1 FROM place p WHERE p.municipality_code = m.ibge_code) ORDER BY name"
        )
        municipalities = [(r["code"], r["name"]) for r in towns]
        categories = [
            r["category"]
            for r in conn.execute("SELECT DISTINCT category FROM place ORDER BY category")
        ]
    return AdminPlacePage(
        items=items, total=total["n"], municipalities=municipalities, categories=categories
    )


def get(place_id: int) -> AdminPlace:
    with _connect() as conn:
        row = conn.execute(
            f"""
            SELECT {SUMMARY}, p.attributes, p.kind, p.confidence, p.collected_at,
                   p.missing_since IS NOT NULL AS missing,
                   ST_Y(p.geom::geometry) AS lat, ST_X(p.geom::geometry) AS lng,
                   s.name AS source_name, s.url AS source_url
            FROM place p JOIN source s ON s.id = p.source_id
            LEFT JOIN municipality m ON m.ibge_code = p.municipality_code
            WHERE p.id = %s
            """,
            (place_id,),
        ).fetchone()
        if row is None:
            raise NotFound
        media = conn.execute(
            "SELECT id, url, author, license, source_url FROM media WHERE place_id = %s "
            "ORDER BY id",
            (place_id,),
        ).fetchall()
        near = conn.execute(
            """
            SELECT o.id, o.name, s.name AS source, o.duplicate_of, pair.same
            FROM place p
            JOIN place o ON o.id <> p.id AND ST_DWithin(o.geom, p.geom, %s)
            JOIN source s ON s.id = o.source_id
            LEFT JOIN place_pair pair ON pair.place_id = least(p.id, o.id)
                                     AND pair.other_id = greatest(p.id, o.id)
            WHERE p.id = %s ORDER BY o.id
            """,
            (curation.LARGE_M, place_id),
        ).fetchall()
    similar = [
        SimilarPlace(id=o["id"], name=o["name"], source=o["source"], same=o["same"])
        for o in near
        if o["same"] is not None
        or o["id"] == row["duplicate_of"]
        or o["duplicate_of"] == place_id
        or curation.compare(row["name"], o["name"])
    ]
    return AdminPlace.model_validate(
        row
        | {
            "source": SourceOut(label=row["source_name"], url=row["source_url"]),
            "media": [MediaOut.model_validate(m) for m in media],
            "similar": similar,
        }
    )


def publish(place_id: int) -> None:
    get(place_id)
    if not curation.publish(settings.database_url, place_id):
        if not get(place_id).published:
            raise Conflict(
                "Não dá para publicar: o lugar tem pendência, está retido, sumiu da fonte "
                "ou ainda não foi verificado."
            )


def hold(place_id: int, reason: str | None) -> None:
    """A reason holds it, None releases it."""
    if not curation.hold(settings.database_url, place_id, reason):
        raise NotFound


def decide(place_id: int, other_id: int, same: bool) -> None:
    if place_id == other_id:
        raise Conflict("Escolha dois lugares diferentes.")
    get(place_id)
    get(other_id)
    curation.decide(settings.database_url, place_id, other_id, same)
    # ponytail: rechecks every place, like the command line; move to a background job if slow.
    curation.check(settings.database_url)


def add_media(place_id: int, media: MediaIn) -> None:
    try:
        with _connect() as conn:
            conn.execute(
                "INSERT INTO media (place_id, url, author, license, source_url) "
                "VALUES (%s, %s, %s, %s, %s)",
                (place_id, media.url, media.author, media.license, media.source_url),
            )
    except psycopg.errors.ForeignKeyViolation:
        raise NotFound from None


def remove_media(place_id: int, media_id: int) -> None:
    with _connect() as conn:
        removed = conn.execute(
            "DELETE FROM media WHERE id = %s AND place_id = %s", (media_id, place_id)
        )
        if not removed.rowcount:
            raise NotFound
