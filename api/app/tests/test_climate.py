"""The monthly climate: what it averages, and what it refuses to say."""

import json
from datetime import date, timedelta

import pytest

from app.ingest import climate

pytestmark = pytest.mark.unit
YEARS = range(2024, 2026)


def series(rain: float = 0.0, missing_month: int = 0) -> dict[str, dict[str, float]]:
    start = date(YEARS.start, 1, 1)
    days = [start + timedelta(n) for n in range((date(YEARS.stop, 1, 1) - start).days)]
    out = {}
    for name, value in (("T2M", 20.0), ("RH2M", 80.0), ("T2MDEW", 16.0), ("PRECTOTCORR", rain)):
        out[name] = {
            d.strftime("%Y%m%d"): climate.MISSING if d.month == missing_month else value
            for d in days
        }
    return out


def test_months_are_averages_over_the_years_and_rain_days_use_both_thresholds() -> None:
    months = climate.monthly(series(rain=2.0), YEARS)
    assert months
    assert (months["temp"][0], months["humidity"][0], months["dewPoint"][0]) == (20.0, 80, 16.0)
    assert (months["rainMm"][0], months["rainDays1mm"][0], months["rainDays5mm"][0]) == (62, 31, 0)
    assert months["rainMm"][1] == 57  # February 2024 had 29 days, 2025 had 28


def test_a_month_without_data_is_unknown_not_zero(monkeypatch: pytest.MonkeyPatch) -> None:
    parameter = series(missing_month=3)
    payload = {"header": {"api": {"version": "v2"}}, "properties": {"parameter": parameter}}
    monkeypatch.setattr(climate, "fetch", lambda url, **_: json.dumps(payload).encode())
    got = climate.build([{"id": "a", "lat": 1, "lng": 2}], YEARS, date(2026, 12, 10))
    entry = got["destinations"]["a"]
    assert entry["months"] is None and entry["reason"]
    assert (entry["period"], entry["collectedAt"]) == ("2024-2025", "2026-12-10")
    assert got["source"]["version"] == "v2"
