"""Época is made of condition, calendar and crowding, and says each one (#243)."""

import pytest

from app.recommend.destinations import criteria
from app.recommend.seasons import crowding_points
from app.schemas.ranking import PrefsIn, SeasonOut
from app.services import destinations as catalogue

pytestmark = pytest.mark.unit
WORLD = catalogue.catalog()
SAO = next(o for o in WORLD.origins if o.id == "sao")


def season(destination: str, month: int) -> tuple[int, SeasonOut]:
    d = next(d for d in WORLD.destinations if d.id == destination)
    p = PrefsIn(origin="sao", budget=9000, month=month, days=5, profile="casal")
    c = next(c for c in criteria(d, SAO, p) if c.key == "epoca")
    assert c.season
    return c.score, c.season


def test_good_weather_and_a_crowded_month_stay_apart() -> None:
    _, gramado = season("gramado", 6)
    score, natal = season("natal", 0)
    assert (gramado.condition, natal.condition) == (100, 100)
    assert gramado.calendar > 0 and natal.calendar > 0
    assert natal.crowding and score == natal.condition - natal.calendar - natal.crowding


def test_no_reliable_index_means_unknown_and_no_points_off() -> None:
    score, gramado = season("gramado", 6)  # reached by car: no airport to count
    assert gramado.crowding is None
    assert score == gramado.condition - gramado.calendar


def test_crowding_points_start_above_the_average_month_and_are_capped() -> None:
    index = [90, 100, 106, 127, 300] + [100] * 7
    assert [crowding_points(index, m) for m in range(5)] == [0, 0, 2, 9, 10]
    assert crowding_points(None, 0) is None
