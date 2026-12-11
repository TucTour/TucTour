"""Admin routes. The router requires the role, so a new route here is protected by default."""

import re
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.exceptions import RequestValidationError
from pydantic import AwareDatetime, ValidationError

from app.core.auth import User, require_role
from app.core.logging import get_logger
from app.routes import admin_places
from app.schemas.admin import (
    AdminDestination,
    AdminDestinationSummary,
    AdminOut,
    DestinationIn,
    DestinationUpdate,
    Version,
)
from app.services import destination_admin as admin
from app.services.db import DatabaseError

require_admin = require_role("admin")
AdminUser = Annotated[User, Depends(require_admin)]
router = APIRouter(dependencies=[Depends(require_admin)])
log = get_logger("admin")
router.include_router(admin_places.router, prefix="/places")

SLUG = r"^[a-z0-9]+(-[a-z0-9]+)*$"


@contextmanager
def answering() -> Iterator[None]:
    try:
        yield
    except admin.NotFound:
        raise HTTPException(404, "Destino desconhecido") from None
    except admin.Conflict as error:
        raise HTTPException(409, str(error)) from None
    except ValidationError as error:
        # The same shape as an invalid body, so the screen can point at the field.
        raise RequestValidationError(
            error.errors(include_url=False, include_context=False)
        ) from None
    except DatabaseError:
        log.exception("admin database call failed")
        raise HTTPException(503, "O banco não respondeu. Tente de novo.") from None


@router.get("/me", response_model=AdminOut)
def get_me(user: AdminUser) -> AdminOut:
    return AdminOut(id=user.id)


@router.get("/destinations", response_model=list[AdminDestinationSummary])
def list_destinations() -> list[AdminDestinationSummary]:
    with answering():
        return admin.listing()


@router.get("/destinations/{destination_id}", response_model=AdminDestination)
def get_destination(destination_id: str) -> AdminDestination:
    with answering():
        return admin.get(destination_id)


@router.post("/destinations", response_model=AdminDestination, status_code=201)
def create_destination(destination: DestinationIn, user: AdminUser) -> AdminDestination:
    if not re.fullmatch(SLUG, destination.id):
        raise HTTPException(422, "O identificador usa só letras minúsculas, números e hífen.")
    with answering():
        return admin.create(destination, user.id)


@router.put("/destinations/{destination_id}", response_model=AdminDestination)
def update_destination(
    destination_id: str, body: DestinationUpdate, user: AdminUser
) -> AdminDestination:
    with answering():
        return admin.update(destination_id, body.destination, body.updated_at, user.id)


@router.post("/destinations/{destination_id}/publish", response_model=AdminDestination)
def publish_destination(destination_id: str, body: Version, user: AdminUser) -> AdminDestination:
    with answering():
        return admin.publish(destination_id, body.updated_at, user.id, user.name)


@router.post("/destinations/{destination_id}/unpublish", response_model=AdminDestination)
def unpublish_destination(destination_id: str, body: Version, user: AdminUser) -> AdminDestination:
    with answering():
        return admin.unpublish(destination_id, body.updated_at, user.id)


@router.delete("/destinations/{destination_id}", status_code=204)
def delete_destination(
    destination_id: str, updated_at: Annotated[AwareDatetime, Query(alias="updatedAt")]
) -> None:
    with answering():
        admin.delete(destination_id, updated_at)
