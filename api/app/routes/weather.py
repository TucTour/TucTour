from fastapi import APIRouter, HTTPException

from app.core.weather import CITIES, SourceUnavailable, forecast
from app.schemas.weather import ForecastOut

router = APIRouter()


@router.get("/{destination}", response_model=ForecastOut)
def get_forecast(destination: str) -> ForecastOut:
    if destination not in CITIES:
        raise HTTPException(404, "Destino desconhecido")
    try:
        return forecast(destination)
    except SourceUnavailable:
        raise HTTPException(503, "Previsão indisponível agora.") from None
