"""Writing the `destination` table. Review fields are set here, never taken from the input."""

import json
import uuid
from datetime import date, datetime
from typing import Any

import psycopg
from psycopg.rows import dict_row

from app.core.config import settings
from app.schemas.admin import AdminDestination, AdminDestinationSummary
from app.schemas.destination import DestinationOut
from app.services import destinations

REVIEW = ("reviewedBy", "reviewedAt", "reviewPending")


class NotFound(Exception):
    pass


class Conflict(Exception):
    """The message says why, in the admin's language."""


STALE = "O destino mudou desde que você abriu. Recarregue e refaça a alteração."


def _connect() -> psycopg.Connection[dict[str, Any]]:
    return psycopg.connect(settings.database_url, connect_timeout=5, row_factory=dict_row)


def _published(doc: dict[str, Any]) -> bool:
    return bool(doc.get("reviewedBy") or doc.get("reviewPending"))


def _out(row: dict[str, Any]) -> AdminDestination:
    return AdminDestination(
        destination=DestinationOut.model_validate(row["doc"]),
        published=_published(row["doc"]),
        ever_published=row["published_at"] is not None,
        updated_at=row["updated_at"],
    )


def _document(destination: DestinationOut) -> dict[str, Any]:
    """What is stored: the file's shape, without review fields or what is joined in at read time."""
    doc = destination.model_dump(mode="json", by_alias=True, exclude_none=True)
    return {key: value for key, value in doc.items() if key not in REVIEW}


def listing() -> list[AdminDestinationSummary]:
    with _connect() as conn:
        rows = conn.execute("SELECT doc, updated_at FROM destination ORDER BY position")
        return [
            AdminDestinationSummary(
                id=r["doc"]["id"],
                name=r["doc"]["name"],
                uf=r["doc"]["uf"],
                published=_published(r["doc"]),
                updated_at=r["updated_at"],
            )
            for r in rows
        ]


def _row(conn: psycopg.Connection[dict[str, Any]], destination_id: str) -> dict[str, Any]:
    row = conn.execute(
        "SELECT doc, published_at, updated_at FROM destination WHERE id = %s", (destination_id,)
    ).fetchone()
    if row is None:
        raise NotFound
    return row


def _locked(
    conn: psycopg.Connection[dict[str, Any]], destination_id: str, seen: datetime
) -> dict[str, Any]:
    """The row, locked for this transaction, if it is still the version the admin read."""
    conn.execute("SELECT 1 FROM destination WHERE id = %s FOR UPDATE", (destination_id,))
    row = _row(conn, destination_id)
    if row["updated_at"] != seen:
        raise Conflict(STALE)
    return row


def get(destination_id: str) -> AdminDestination:
    with _connect() as conn:
        return _out(_row(conn, destination_id))


def _write(
    conn: psycopg.Connection[dict[str, Any]],
    destination_id: str,
    doc: dict[str, Any],
    user: uuid.UUID,
    publishing: bool = False,
) -> AdminDestination:
    conn.execute(
        "UPDATE destination SET doc = %s, updated_at = now(), updated_by = %s, "
        "published_at = coalesce(published_at, CASE WHEN %s THEN now() END) WHERE id = %s",
        (json.dumps(doc, ensure_ascii=False), user, publishing, destination_id),
    )
    return _out(_row(conn, destination_id))


def create(destination: DestinationOut, user: uuid.UUID) -> AdminDestination:
    doc = _document(destination)
    with _connect() as conn:
        inserted = conn.execute(
            "INSERT INTO destination (id, doc, updated_by) VALUES (%s, %s, %s) "
            "ON CONFLICT (id) DO NOTHING",
            (destination.id, json.dumps(doc, ensure_ascii=False), user),
        )
        if not inserted.rowcount:
            raise Conflict("Já existe um destino com esse identificador.")
        out = _out(_row(conn, destination.id))
    destinations.forget()
    return out


def update(
    destination_id: str, destination: DestinationOut, seen: datetime, user: uuid.UUID
) -> AdminDestination:
    """Raises pydantic.ValidationError when a published destination would stop being publishable."""
    with _connect() as conn:
        stored = _locked(conn, destination_id, seen)["doc"]
        doc = _document(destination) | {k: stored[k] for k in REVIEW if k in stored}
        doc["id"] = destination_id
        DestinationOut.model_validate(doc)
        out = _write(conn, destination_id, doc, user)
    destinations.forget()
    return out


def publish(
    destination_id: str, seen: datetime, user: uuid.UUID, reviewer: str
) -> AdminDestination:
    """Raises pydantic.ValidationError without sources or a photo."""
    with _connect() as conn:
        stored = _locked(conn, destination_id, seen)["doc"]
        doc = {k: v for k, v in stored.items() if k not in REVIEW}
        doc |= {"reviewedBy": reviewer, "reviewedAt": date.today().isoformat()}
        DestinationOut.model_validate(doc)
        out = _write(conn, destination_id, doc, user, publishing=True)
    destinations.forget()
    return out


def unpublish(destination_id: str, seen: datetime, user: uuid.UUID) -> AdminDestination:
    with _connect() as conn:
        stored = _locked(conn, destination_id, seen)["doc"]
        doc = {k: v for k, v in stored.items() if k not in REVIEW}
        out = _write(conn, destination_id, doc, user)
    destinations.forget()
    return out


def delete(destination_id: str, seen: datetime) -> None:
    with _connect() as conn:
        if _locked(conn, destination_id, seen)["published_at"] is not None:
            raise Conflict("Um destino que já foi publicado não é excluído, só despublicado.")
        conn.execute("DELETE FROM destination WHERE id = %s", (destination_id,))
    destinations.forget()
