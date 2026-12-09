"""The crowding index: what it reads, and what it refuses to say."""

from datetime import date

import pytest

from app.ingest.anac import build

pytestmark = pytest.mark.unit
HEAD = "Atualizado em: 2026-12-09"
COLS = '"ANO";"MES";"AEROPORTO_DE_DESTINO_SIGLA";"PASSAGEIROS_PAGOS";"PASSAGEIROS_GRATIS"'
IDS = ["praia", "serra", "vazio", "fora-do-mapa"]
MAPPING = {
    "praia": {"airports": ["SBAA"], "gatewayKm": 10},
    "serra": {"airports": ["SBAA"], "gatewayKm": 120},
    "vazio": {"airports": ["SBZZ"], "gatewayKm": 5},
}


def rows(*lines: str) -> list[str]:
    return [HEAD, COLS, *lines]


def test_index_is_a_month_over_the_average_for_the_asked_years_only() -> None:
    lines = rows(
        '"2024";"1";"SBAA";"300";"0"',
        '"2024";"2";"SBAA";"90";"10"',  # paid + free
        '"2020";"1";"SBAA";"99999";"0"',  # outside the years: ignored
        '"2024";"1";"SBBB";"99999";"0"',  # another airport: ignored
    )
    got = build(lines, MAPPING, range(2023, 2026), date(2026, 12, 9), IDS)
    praia = got["destinations"]["praia"]
    # January 300, February 100, the other ten months 0: mean 400 / 12 = 33.33
    assert praia["index"][0] == 900 and praia["index"][1] == 300 and praia["index"][2] == 0
    assert praia["period"] == "2023-2025" and praia["collectedAt"] == "2026-12-09"
    assert got["source"]["updated"] == "2026-12-09"


def test_a_far_airport_or_no_passengers_is_unknown_not_zero() -> None:
    got = build(
        rows('"2024";"1";"SBAA";"10";"0"'), MAPPING, range(2023, 2026), date(2026, 12, 9), IDS
    )
    far = got["destinations"]["serra"]
    assert far["index"] is None and far["airports"] == [] and "120 km" in far["reason"]
    assert got["destinations"]["vazio"]["index"] is None  # no rows: unknown, not a flat zero
    unmapped = got["destinations"]["fora-do-mapa"]
    assert unmapped["index"] is None and unmapped["reason"] and unmapped["collectedAt"]
