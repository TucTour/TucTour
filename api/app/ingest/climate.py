"""Monthly climate per destination, from NASA POWER daily data (licence: ADR 0003).

One script, no scheduler: `poetry run python -m app.ingest.climate` asks for ten complete years at
each destination's point and writes `app/data/climate.json`. A month without enough valid days makes
the destination unknown (null with a reason), never zero. A failed request stops the run, so a
network error is never recorded as "no data". The ranking does not read this file yet.
"""

import json
from datetime import date
from pathlib import Path
from typing import Any

from app.ingest.http import fetch

DATA = Path(__file__).parent.parent / "data"
URL = "https://power.larc.nasa.gov/api/temporal/daily/point"
PARAMETERS = ("T2M", "RH2M", "T2MDEW", "PRECTOTCORR")
YEARS = 10
MISSING = -999.0
MIN_VALID = 0.9  # share of a month's days that must have a value
RAIN_DAY_MM = (1, 5)  # reanalysis drizzles: keep both so the threshold can be calibrated


def request_url(lat: float, lng: float, years: range) -> str:
    return (
        f"{URL}?parameters={','.join(PARAMETERS)}&community=RE&latitude={lat}&longitude={lng}"
        f"&start={years.start}0101&end={years.stop - 1}1231&format=JSON"
    )


def monthly(series: dict[str, dict[str, float]], years: range) -> dict[str, list[float]] | None:
    """`{parameter: {YYYYMMDD: value}}` to twelve values each; None if any month is too empty."""
    out: dict[str, list[float]] = {
        k: [] for k in ("temp", "humidity", "dewPoint", "rainMm", "rainDays1mm", "rainDays5mm")
    }
    for month in range(1, 13):
        days: dict[str, list[float]] = {}
        for name in PARAMETERS:
            seen = [v for k, v in series[name].items() if int(k[4:6]) == month]
            days[name] = [v for v in seen if v != MISSING]
            if not seen or len(days[name]) < MIN_VALID * len(seen):
                return None
        rain = days["PRECTOTCORR"]
        # Averages per day, scaled to a month of this length, so gaps do not lower the totals.
        length = len([k for k in series["PRECTOTCORR"] if int(k[4:6]) == month]) / len(years)
        out["temp"].append(round(sum(days["T2M"]) / len(days["T2M"]), 1))
        out["humidity"].append(round(sum(days["RH2M"]) / len(days["RH2M"])))
        out["dewPoint"].append(round(sum(days["T2MDEW"]) / len(days["T2MDEW"]), 1))
        out["rainMm"].append(round(sum(rain) / len(rain) * length))
        for mm in RAIN_DAY_MM:
            share = sum(v >= mm for v in rain) / len(rain)
            out[f"rainDays{mm}mm"].append(round(share * length, 1))
    return out


def build(destinations: list[dict[str, Any]], years: range, today: date) -> dict[str, Any]:
    period = f"{years.start}-{years.stop - 1}"
    version = ""
    out: dict[str, dict[str, Any]] = {}
    for d in destinations:
        answer = json.loads(fetch(request_url(d["lat"], d["lng"], years), timeout=120))
        version = answer.get("header", {}).get("api", {}).get("version", version)
        values = monthly(answer["properties"]["parameter"], years)
        out[d["id"]] = {
            "months": values,
            "reason": None if values else "dados diários insuficientes no ponto",
            "period": period,
            "collectedAt": today.isoformat(),
        }
    source = {
        "name": "NASA POWER Project, daily data",
        "url": URL,
        "version": version,
        "license": "CC BY 4.0",
        "attribution": "Fonte: NASA POWER Project",
    }
    measure = (
        "médias do mês, January first: temperatura e ponto de orvalho em °C a 2 m, umidade "
        "relativa em %, chuva em mm e dias com chuva de pelo menos 1 mm e 5 mm; grade de ~50 km"
    )
    return {"source": source, "measure": measure, "destinations": out}


def main() -> None:
    catalogue = json.loads((DATA / "destinations.json").read_text("utf-8"))["destinations"]
    today = date.today()
    result = build(catalogue, range(today.year - YEARS, today.year), today)
    out = DATA / "climate.json"
    out.write_text(json.dumps(result, ensure_ascii=False) + "\n", encoding="utf-8")
    known = sum(e["months"] is not None for e in result["destinations"].values())
    print(f"{len(result['destinations'])} destinations, {known} with climate")


if __name__ == "__main__":
    main()
