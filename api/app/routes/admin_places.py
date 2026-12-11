"""Admin routes for imported places. Included by routes/admin.py, which requires the role."""

from collections.abc import Iterator
from contextlib import contextmanager
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from app.core.logging import get_logger
from app.schemas.place_admin import (
    AdminPlace,
    AdminPlacePage,
    HoldIn,
    MediaIn,
    PairIn,
    Status,
)
from app.services import place_admin as admin
from app.services.db import DatabaseError

router = APIRouter()
log = get_logger("admin")


@contextmanager
def answering() -> Iterator[None]:
    try:
        yield
    except admin.NotFound:
        raise HTTPException(404, "Lugar desconhecido") from None
    except admin.Conflict as error:
        raise HTTPException(409, str(error)) from None
    except DatabaseError:
        log.exception("admin database call failed")
        raise HTTPException(503, "O banco não respondeu. Tente de novo.") from None


@router.get("", response_model=AdminPlacePage)
def list_places(
    search: Annotated[str | None, Query(max_length=100)] = None,
    municipality: int | None = None,
    category: str | None = None,
    status: Status | None = None,
    pending: bool = False,
    page: Annotated[int, Query(ge=1, le=10_000)] = 1,
) -> AdminPlacePage:
    with answering():
        return admin.search(search, municipality, category, status, pending, page)


@router.get("/{place_id}", response_model=AdminPlace)
def get_place(place_id: int) -> AdminPlace:
    with answering():
        return admin.get(place_id)


@router.post("/{place_id}/publish", response_model=AdminPlace)
def publish_place(place_id: int) -> AdminPlace:
    with answering():
        admin.publish(place_id)
        return admin.get(place_id)


@router.post("/{place_id}/hold", response_model=AdminPlace)
def hold_place(place_id: int, body: HoldIn) -> AdminPlace:
    with answering():
        admin.hold(place_id, body.reason)
        return admin.get(place_id)


@router.post("/{place_id}/release", response_model=AdminPlace)
def release_place(place_id: int) -> AdminPlace:
    with answering():
        admin.hold(place_id, None)
        return admin.get(place_id)


@router.post("/{place_id}/pair", response_model=AdminPlace)
def answer_pair(place_id: int, body: PairIn) -> AdminPlace:
    with answering():
        admin.decide(place_id, body.other_id, body.same)
        return admin.get(place_id)


@router.post("/{place_id}/media", response_model=AdminPlace, status_code=201)
def add_media(place_id: int, body: MediaIn) -> AdminPlace:
    with answering():
        admin.add_media(place_id, body)
        return admin.get(place_id)


@router.delete("/{place_id}/media/{media_id}", status_code=204)
def remove_media(place_id: int, media_id: int) -> None:
    with answering():
        admin.remove_media(place_id, media_id)
