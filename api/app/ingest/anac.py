"""Monthly crowding index per destination, from ANAC's open flight statistics (licence: ADR 0003).

One script, no scheduler: `poetry run python -m app.ingest.anac` reads the national file in
streaming (it is ~360 MB), adds the passengers that arrived at each destination's airports in the
last complete years and writes `app/data/crowding.json`. 100 = an average month of the year.
Destinations without a representative airport get `index: null`, never a zero.
"""

import csv
import json
import statistics
import urllib.request
from collections.abc import Iterable, Iterator
from datetime import date
from pathlib import Path
from typing import Any

DATA = Path(__file__).parent.parent / "data"
URL = (
    "https://sistemas.anac.gov.br/dadosabertos/Voos%20e%20opera%C3%A7%C3%B5es%20a%C3%A9reas/"
    "Dados%20Estat%C3%ADsticos%20do%20Transporte%20A%C3%A9reo/Dados_Estatisticos.csv"
)
LICENSE = "Open data of the federal executive (Decreto 8.777/2016); dataset licence not confirmed"
MAX_GATEWAY_KM = 60  # farther than this the airport is not "the way to the destination"


def stream_lines(url: str = URL) -> Iterator[str]:
    """The file line by line, never held in memory. Text is latin-1; only ASCII columns are read."""
    with urllib.request.urlopen(url, timeout=60) as res:  # noqa: S310 (fixed https URL)
        for raw in res:
            yield raw.decode("latin-1")


def totals(
    lines: Iterable[str], airports: set[str], years: range
) -> tuple[str, dict[str, list[int]]]:
    """(the file's "Atualizado em" date, passengers per airport and month, summed over `years`)."""
    iterator = iter(lines)
    updated = next(iterator).split(":", 1)[1].strip()
    per_airport = {code: [0] * 12 for code in airports}
    for row in csv.DictReader(iterator, delimiter=";"):
        code = row["AEROPORTO_DE_DESTINO_SIGLA"]
        if code in per_airport and int(row["ANO"]) in years:
            passengers = int(row["PASSAGEIROS_PAGOS"] or 0) + int(row["PASSAGEIROS_GRATIS"] or 0)
            per_airport[code][int(row["MES"]) - 1] += passengers
    return updated, per_airport


def index_of(per_airport: dict[str, list[int]], codes: list[str]) -> list[int] | None:
    """Passengers of the destination's airports, 100 = the average month; None without data."""
    months = [sum(per_airport[c][m] for c in codes) for m in range(12)]
    mean = statistics.fmean(months)
    return [round(v / mean * 100) for v in months] if mean > 0 else None


def build(
    lines: Iterable[str],
    mapping: dict[str, dict[str, Any]],
    years: range,
    today: date,
    ids: Iterable[str],
) -> dict[str, Any]:
    """Every id in `ids` gets an entry; one with no representative airport is unknown (null)."""
    wanted = {
        c for m in mapping.values() if m["gatewayKm"] <= MAX_GATEWAY_KM for c in m["airports"]
    }
    updated, per_airport = totals(lines, wanted, years)
    period = f"{years.start}-{years.stop - 1}"
    out: dict[str, dict[str, Any]] = {}
    for dest in ids:
        m = mapping.get(dest)
        near = m is not None and m["gatewayKm"] <= MAX_GATEWAY_KM
        reason = "sem aeroporto no mapa: chega-se por terra"
        if m is not None:
            reason = f"aeroporto a {m['gatewayKm']} km: não representa o destino"
        out[dest] = {
            "airports": m["airports"] if m and near else [],
            "index": index_of(per_airport, m["airports"]) if m and near else None,
            "reason": None if near else reason,
            "period": period,
            "collectedAt": today.isoformat(),
        }
    source = {
        "name": "ANAC, Dados Estatísticos do Transporte Aéreo",
        "url": URL,
        "license": LICENSE,
        "attribution": "Fonte: ANAC",
        "updated": updated,
    }
    measure = "passageiros (pagos e grátis) que chegaram ao aeroporto, 100 = média dos 12 meses"
    return {"source": source, "measure": measure, "destinations": out}


def main() -> None:
    airports = json.loads((DATA / "destination_airports.json").read_text("utf-8"))
    mapping = {k: v for k, v in airports.items() if not k.startswith("_")}
    today = date.today()
    catalogue = json.loads((DATA / "destinations.json").read_text("utf-8"))["destinations"]
    ids = [d["id"] for d in catalogue]
    result = build(stream_lines(), mapping, range(today.year - 3, today.year), today, ids)
    out = DATA / "crowding.json"
    out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
