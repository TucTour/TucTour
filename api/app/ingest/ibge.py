"""IBGE municipalities, the geographic base every place hangs on (licence: docs/adr/0003)."""

import json
from collections.abc import Callable
from pathlib import Path
from typing import Any

import psycopg

from app.ingest import http
from app.ingest.runner import Counts, IngestError, Source, run

URL = "https://servicodados.ibge.gov.br/api/v1/localidades/municipios"
SOURCE = Source(
    "ibge",
    "IBGE Localidades",
    URL,
    "Open data of the federal executive (Decreto 8.777/2016)",
    "Fonte: IBGE",
)
DESTINATIONS_FILE = Path(__file__).parent.parent / "data" / "destination_ibge.json"
MINIMUM = 5500  # Brazil has about 5570: fewer means a broken or truncated answer

UPSERT = """
INSERT INTO municipality (ibge_code, name, uf) VALUES (%s, %s, %s)
ON CONFLICT (ibge_code) DO UPDATE SET name = excluded.name, uf = excluded.uf
RETURNING xmax = 0
"""


def destination_codes() -> set[int]:
    mapping: dict[str, list[int]] = json.loads(DESTINATIONS_FILE.read_text(encoding="utf-8"))
    return {code for codes in mapping.values() for code in codes}


def parse(body: bytes) -> list[tuple[int, str, str]]:
    """(code, name, uf). The region needs no column: it is the first digit of the code."""
    try:
        rows: list[dict[str, Any]] = json.loads(body)
        result = []
        for row in rows:
            # A municipality created recently may have no old-style microregion.
            region = row.get("regiao-imediata")
            state = (
                region["regiao-intermediaria"]["UF"]
                if region
                else row["microrregiao"]["mesorregiao"]["UF"]
            )
            result.append((int(row["id"]), str(row["nome"]), str(state["sigla"])))
    except (ValueError, KeyError, TypeError, AttributeError) as error:
        raise IngestError(f"unexpected answer shape ({type(error).__name__})") from None
    return result


def import_municipalities(
    url: str,
    fetch: Callable[[str], bytes] = http.fetch,
    minimum: int = MINIMUM,
    required: set[int] | None = None,
) -> Counts:
    needed = destination_codes() if required is None else required

    def work(conn: psycopg.Connection) -> Counts:
        rows = parse(fetch(URL))
        if len(rows) < minimum:
            raise IngestError(f"only {len(rows)} municipalities")
        if absent := needed - {code for code, _, _ in rows}:
            raise IngestError(f"destination codes not found: {sorted(absent)}")
        counts = Counts(seen=len(rows))
        for row in rows:
            written = conn.execute(UPSERT, row).fetchone()
            assert written
            counts.inserted += written[0]
            counts.updated += not written[0]
        return counts

    return run(url, SOURCE, work)
