from fastapi import APIRouter, HTTPException

from app.schemas.weather import ForecastOut
from app.services.weather import SourceUnavailable, forecast, spot

router = APIRouter()


@router.get("/{destination}", response_model=ForecastOut)
def get_forecast(destination: str) -> ForecastOut:
    if spot(destination) is None:
        raise HTTPException(404, "Destino desconhecido")
    try:
        return forecast(destination)
    except SourceUnavailable:
        raise HTTPException(503, "Previsão indisponível agora.") from None
