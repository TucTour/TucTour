"""Rain days and muggy air tell apart what millimetres and mean temperature leave tied (#244)."""

import pytest

from app.recommend.destinations import criteria, muggy_points, rain_score
from app.schemas.destination import DestinationOut
from app.schemas.ranking import CriterionOut, PrefsIn
from app.services import destinations as catalogue

pytestmark = pytest.mark.unit
WORLD = catalogue.catalog()
SAO = next(o for o in WORLD.origins if o.id == "sao")
PREFS = PrefsIn(origin="sao", budget=9000, month=0, days=5, profile="casal", climate="calor")
BASE = next(d for d in WORLD.destinations if d.id == "natal")


def graded(key: str, **update: object) -> CriterionOut:
    d: DestinationOut = BASE.model_copy(update=update)
    return next(c for c in criteria(d, SAO, PREFS) if c.key == key)


def test_same_millimetres_in_more_days_grades_lower_and_says_so() -> None:
    few = graded("chuva", rain=[150] * 12, rain_days=[4.0] * 12)
    many = graded("chuva", rain=[150] * 12, rain_days=[18.0] * 12)
    assert few.score > many.score
    assert "18 dias com chuva forte" in many.note


def test_same_temperature_with_muggier_air_grades_lower_when_a_climate_was_asked() -> None:
    dry = graded("clima", dew_point=[18.0] * 12)
    muggy = graded("clima", dew_point=[24.0] * 12)
    assert dry.score - muggy.score == 12
    assert "abafado" in muggy.note and "abafado" not in dry.note


def test_without_measurements_the_grade_is_the_old_one() -> None:
    assert rain_score(150, None) == 75
    assert muggy_points(None) == 0
    assert graded("chuva", rain=[150] * 12, rain_days=None).score == 75
