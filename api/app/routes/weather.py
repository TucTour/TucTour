from fastapi import APIRouter, HTTPException

from app.core.weather import CITIES, SourceUnavailable, forecast
from app.schemas.weather import ForecastOut

router = APIRouter(prefix="/v1")


@router.get("/weather/{cidade}", response_model=ForecastOut)
def get_weather(cidade: str) -> ForecastOut:
    if cidade not in CITIES:
        raise HTTPException(404, "Destino desconhecido")
    try:
        return forecast(cidade)
    except SourceUnavailable:
        raise HTTPException(503, "Previsão indisponível agora.") from None
