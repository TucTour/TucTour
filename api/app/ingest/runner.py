"""Idempotent, audited import of one source into `place`.

Each source is a module with an `Importer`. A run applies completely or not at all, and its outcome
stays in `ingest_run`.
"""

from collections.abc import Callable, Iterable
from dataclasses import dataclass, field
from typing import Protocol

import psycopg
from psycopg.types.json import Jsonb


class IngestError(Exception):
    """A problem we describe ourselves, safe to store in the run log."""


@dataclass(frozen=True)
class Source:
    id: str
    name: str
    url: str
    license: str  # approved in docs/adr/0003
    attribution: str


@dataclass(frozen=True)
class Record:
    external_id: str
    name: str
    category: str
    lng: float
    lat: float
    attributes: dict[str, object] = field(default_factory=dict)
    kind: str = "unknown"
    municipality_code: int | None = None


class Importer(Protocol):
    source: Source

    def records(self) -> Iterable[Record]: ...


@dataclass
class Counts:
    seen: int = 0
    inserted: int = 0
    updated: int = 0
    missing: int = 0
    by_category: dict[str, int] = field(default_factory=dict)


UPSERT_SOURCE = """
INSERT INTO source (id, name, url, license, attribution) VALUES (%s, %s, %s, %s, %s)
ON CONFLICT (id) DO UPDATE SET name = excluded.name, url = excluded.url,
  license = excluded.license, attribution = excluded.attribution
"""

# `published` and `confidence` are curation: an import never overwrites them.
UPSERT_PLACE = """
INSERT INTO place (source_id, external_id, name, category, geom, attributes, kind,
                   municipality_code, collected_at)
VALUES (%s, %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326)::geography, %s, %s, %s, now())
ON CONFLICT (source_id, external_id) DO UPDATE SET
  name = excluded.name, category = excluded.category, geom = excluded.geom,
  attributes = excluded.attributes, kind = excluded.kind,
  municipality_code = excluded.municipality_code, collected_at = excluded.collected_at,
  missing_since = NULL
RETURNING xmax = 0
"""

MARK_MISSING = """
UPDATE place SET missing_since = now()
WHERE source_id = %s AND missing_since IS NULL AND NOT (external_id = ANY(%s))
"""


def run(url: str, source: Source, work: Callable[[psycopg.Connection], Counts]) -> Counts:
    """Log a run around `work`, which executes in a single transaction."""
    with psycopg.connect(url, autocommit=True, connect_timeout=10) as conn:
        conn.execute(
            UPSERT_SOURCE,
            (source.id, source.name, source.url, source.license, source.attribution),
        )
        row = conn.execute(
            "INSERT INTO ingest_run (source_id) VALUES (%s) RETURNING id", (source.id,)
        ).fetchone()
        assert row
        try:
            with conn.transaction():
                counts = work(conn)
        except BaseException as error:
            # Only our own messages are stored: library errors can carry URLs with keys.
            detail = f": {error}" if isinstance(error, IngestError) else ""
            conn.execute(
                "UPDATE ingest_run SET status = 'failed', finished_at = now(), error = %s "
                "WHERE id = %s",
                (type(error).__name__ + detail, row[0]),
            )
            raise
        conn.execute(
            "UPDATE ingest_run SET status = 'ok', finished_at = now(), seen = %s, inserted = %s, "
            "updated = %s, missing = %s, details = %s WHERE id = %s",
            (counts.seen, counts.inserted, counts.updated, counts.missing,
             Jsonb(counts.by_category), row[0]),
        )
    return counts


def import_places(url: str, importer: Importer) -> Counts:
    source_id = importer.source.id

    def work(conn: psycopg.Connection) -> Counts:
        counts, seen = Counts(), []
        # ponytail: one round trip per record; batch with COPY if a source reaches ~100k rows.
        for r in importer.records():
            row = conn.execute(
                UPSERT_PLACE,
                (source_id, r.external_id, r.name, r.category, r.lng, r.lat,
                 Jsonb(r.attributes), r.kind, r.municipality_code),
            ).fetchone()
            assert row
            counts.inserted += row[0]
            counts.updated += not row[0]
            seen.append(r.external_id)
            counts.by_category[r.category] = counts.by_category.get(r.category, 0) + 1
        if not seen:
            # An empty answer is far more likely a broken source than every place closing.
            raise IngestError("source returned no records")
        counts.seen = len(seen)
        counts.missing = conn.execute(MARK_MISSING, (source_id, seen)).rowcount
        return counts

    return run(url, importer.source, work)
