import psycopg
from fastapi import APIRouter, Depends, HTTPException, Request

from app.core import places, recommendations
from app.core.config import settings
from app.core.logging import get_logger
from app.core.ratelimit import RateLimiter, client_ip
from app.schemas.place import (
    MunicipalityCountOut,
    PlaceSearchIn,
    PlaceSearchOut,
    RecommendIn,
    RecommendOut,
)

router = APIRouter(prefix="/v1")
log = get_logger("places")
MAX_BODY_BYTES = 1024  # enforced by BodyLimitMiddleware (see main.py)
limiter = RateLimiter(settings.places_per_minute, name="places", redis_url=settings.redis_url)


def rate_limit(request: Request) -> None:
    if not limiter.allow(client_ip(request)):
        raise HTTPException(429, "Muitas buscas. Tente de novo em instantes.")


@router.post("/places/search", response_model=PlaceSearchOut, dependencies=[Depends(rate_limit)])
def search_places(query: PlaceSearchIn) -> PlaceSearchOut:
    try:
        return places.search(query)
    except places.UnknownMunicipality:
        raise HTTPException(404, "Ainda não conhecemos lugares nesse município.") from None
    except psycopg.Error:
        log.exception("place search failed")
        raise HTTPException(503, "Busca indisponível agora.") from None


@router.post("/places/recommend", response_model=RecommendOut, dependencies=[Depends(rate_limit)])
def recommend_places(query: RecommendIn) -> RecommendOut:
    # The position and the preferences are used here and never logged or stored.
    try:
        return recommendations.recommend(query)
    except places.UnknownMunicipality:
        raise HTTPException(404, "Ainda não conhecemos lugares nesse município.") from None
    except psycopg.Error:
        log.exception("recommendation failed")
        raise HTTPException(503, "Busca indisponível agora.") from None


@router.get(
    "/places/municipalities",
    response_model=list[MunicipalityCountOut],
    dependencies=[Depends(rate_limit)],
)
def list_municipalities() -> list[MunicipalityCountOut]:
    try:
        return places.municipalities()
    except psycopg.Error:
        log.exception("municipality list failed")
        raise HTTPException(503, "Busca indisponível agora.") from None
