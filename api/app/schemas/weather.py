from datetime import date, datetime

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class DailyForecast(BaseModel):
    # camelCase on the wire: it is the shape the city page already consumes.
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    iso_date: date
    temp_min_c: int
    temp_max_c: int
    precipitation_mm: float
    precipitation_prob_pct: int
    wind_max_knots: float
    wind_gust_knots: float
    uv_index_max: int
    weather_code: int
    weather_label: str
    wave_height_max_m: float | None
    swell_height_max_m: float | None


class ForecastOut(BaseModel):
    fetched_at: datetime
    stale: bool  # the source failed and this is an older cached answer
    days: list[DailyForecast]
