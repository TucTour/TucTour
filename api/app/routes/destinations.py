from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Response

from app.schemas.destination import DestinationOut, OriginOut
from app.services import destinations

router = APIRouter()
origins_router = APIRouter()
CACHE = "public, max-age=300"  # the catalogue changes with a deploy, not per request


@router.get("", response_model=list[DestinationOut])
def list_destinations(response: Response) -> list[DestinationOut]:
    response.headers["Cache-Control"] = CACHE
    return destinations.destinations()


@router.get("/{destination_id}", response_model=DestinationOut)
def get_destination(destination_id: str, response: Response) -> DestinationOut:
    found = destinations.destination(destination_id)
    if found is None:
        raise HTTPException(404, "Destino desconhecido")
    response.headers["Cache-Control"] = CACHE
    return found


@origins_router.get("/nearest", response_model=OriginOut)
def get_nearest_origin(
    lat: Annotated[float, Query(ge=-90, le=90)], lng: Annotated[float, Query(ge=-180, le=180)]
) -> OriginOut:
    """The departure city closest to a position, which is never logged or stored."""
    found = destinations.nearest_origin(lat, lng)
    if found is None:
        raise HTTPException(404, "Nenhuma cidade de saída cadastrada")
    return found


@origins_router.get("", response_model=list[OriginOut])
def list_origins(response: Response) -> list[OriginOut]:
    response.headers["Cache-Control"] = CACHE
    return destinations.origins()
