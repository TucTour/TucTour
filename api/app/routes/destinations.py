from fastapi import APIRouter, HTTPException, Response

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


@origins_router.get("", response_model=list[OriginOut])
def list_origins(response: Response) -> list[OriginOut]:
    response.headers["Cache-Control"] = CACHE
    return destinations.origins()
