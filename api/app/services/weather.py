"""14-day forecast from Open-Meteo, cached per city. See docs/adr/0002-previsao-do-tempo.md."""

import json
import time
import urllib.parse
import urllib.request
from datetime import UTC, datetime
from http.client import HTTPException
from pathlib import Path
from typing import Any

from app.core.config import settings
from app.core.logging import get_logger
from app.schemas.weather import DailyForecast, ForecastOut
from app.services import destinations
from app.services.geo import distance_km

log = get_logger("weather")
CITIES: dict[str, dict[str, Any]] = json.loads(
    (Path(__file__).resolve().parent.parent / "data" / "city_coords.json").read_text("utf-8")
)
DAILY = (
    "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,"
    "precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max"
)
# ponytail: one cache per process; move to Redis if the source quota becomes a problem.
_cache: dict[str, tuple[float, ForecastOut]] = {}


class SourceUnavailable(Exception):
    pass


def _label(code: int) -> str:
    if code == 0:
        return "Céu limpo"
    if code in (1, 2):
        return "Sol com poucas nuvens"
    if code == 3:
        return "Tempo nublado"
    if code in (45, 48):
        return "Neblina / cerração"
    if 51 <= code <= 57:
        return "Garoa leve"
    if 61 <= code <= 63:
        return "Chuva leve a moderada"
    if 65 <= code <= 67:
        return "Chuva forte"
    if 80 <= code <= 82:
        return "Pancadas rápidas de chuva"
    if code >= 95:
        return "Pancadas com trovoadas"
    return "Tempo variável"


def _get(host: str, path: str, params: dict[str, str]) -> dict[str, Any]:
    if settings.open_meteo_api_key:  # commercial plan: same API on the "customer-" hosts
        host = f"customer-{host}"
        params = {**params, "apikey": settings.open_meteo_api_key}
    url = f"https://{host}{path}?{urllib.parse.urlencode(params)}"
    request = urllib.request.Request(url, headers={"User-Agent": "tuctour-api"})
    with urllib.request.urlopen(request, timeout=5) as response:
        daily = json.load(response)["daily"]
    if not isinstance(daily, dict):
        raise ValueError("no daily data")
    return daily


def _at(series: dict[str, Any], key: str, index: int) -> float | None:
    values = series.get(key) or []
    value = values[index] if index < len(values) else None
    return float(value) if isinstance(value, int | float) else None


def _or(value: float | None, fallback: float) -> float:
    return fallback if value is None else value


NEAR_KM = 60  # a destination this close to a known city shares its spot (and its coast flag)


def spot(key: str) -> dict[str, Any] | None:
    """Where to forecast for a city slug or a destination id; None when the id is unknown."""
    if key in CITIES:
        return CITIES[key]
    found = destinations.destination(key)
    if found is None:
        return None

    def km(city: dict[str, Any]) -> float:
        return distance_km(found.lat, found.lng, city["lat"], city["lng"])

    near = min(CITIES.values(), key=km)
    if km(near) <= NEAR_KM:
        return near
    # ponytail: no coast flag for a destination with no known city nearby, so no wave data.
    return {"lat": found.lat, "lng": found.lng, "coastal": False}


def _fetch(slug: str) -> ForecastOut:
    city = spot(slug)
    if city is None:
        raise KeyError(slug)
    where = {
        "latitude": f"{city['lat']:.4f}",
        "longitude": f"{city['lng']:.4f}",
        "timezone": "America/Sao_Paulo",
        "forecast_days": "14",
    }
    daily = _get(
        "api.open-meteo.com", "/v1/forecast", {**where, "daily": DAILY, "wind_speed_unit": "kn"}
    )
    marine: dict[str, Any] = {}
    if city["coastal"]:
        try:
            marine = _get(
                "marine-api.open-meteo.com",
                "/v1/marine",
                {**where, "daily": "wave_height_max,swell_wave_height_max"},
            )
        except (OSError, HTTPException, ValueError, KeyError):
            log.warning("marine forecast unavailable", extra={"ctx": {"cidade": slug}})
    waves = {day: i for i, day in enumerate(marine.get("time") or [])}

    days = []
    for i, day in enumerate(daily["time"]):
        code = round(_or(_at(daily, "weather_code", i), 1))
        j = waves.get(day)
        days.append(
            DailyForecast(
                iso_date=day,
                temp_min_c=round(_or(_at(daily, "temperature_2m_min", i), 20)),
                temp_max_c=round(_or(_at(daily, "temperature_2m_max", i), 28)),
                precipitation_mm=round(_or(_at(daily, "precipitation_sum", i), 0), 1),
                precipitation_prob_pct=round(
                    _or(_at(daily, "precipitation_probability_max", i), 0)
                ),
                wind_max_knots=round(_or(_at(daily, "wind_speed_10m_max", i), 8), 1),
                wind_gust_knots=round(_or(_at(daily, "wind_gusts_10m_max", i), 12), 1),
                uv_index_max=round(_or(_at(daily, "uv_index_max", i), 7)),
                weather_code=code,
                weather_label=_label(code),
                wave_height_max_m=None if j is None else _at(marine, "wave_height_max", j),
                swell_height_max_m=None if j is None else _at(marine, "swell_wave_height_max", j),
            )
        )
    if not days:
        raise ValueError("empty forecast")
    return ForecastOut(fetched_at=datetime.now(UTC), stale=False, days=days)


def forecast(slug: str) -> ForecastOut:
    """Cached forecast for a known city; the old one, marked stale, when the source fails."""
    cached = _cache.get(slug)
    if cached and time.monotonic() - cached[0] < settings.weather_ttl_s:
        return cached[1]
    try:
        fresh = _fetch(slug)
    except (OSError, HTTPException, ValueError, KeyError, TypeError) as error:
        log.warning(
            "forecast source failed",
            extra={"ctx": {"cidade": slug, "reason": type(error).__name__}},
        )
        if cached:
            return cached[1].model_copy(update={"stale": True})
        raise SourceUnavailable(slug) from None
    _cache[slug] = (time.monotonic(), fresh)
    return fresh
