"""An asked climate that is far off costs the whole grade, not only its own share (#269)."""

import pytest

from app.recommend.destinations import climate_factor
from app.schemas.ranking import CriterionOut

pytestmark = pytest.mark.unit


def factor(score: int, weight: float = 2) -> float:
    return climate_factor(
        [CriterionOut(key="clima", label="Clima", score=score, weight=weight, note="")]
    )


def test_falls_continuously_under_the_floor() -> None:
    assert (factor(100), factor(60), factor(30), factor(0)) == (1, 1, 0.85, 0.7)


def test_nothing_changes_when_no_climate_was_asked() -> None:
    assert factor(0, weight=0) == 1
    assert climate_factor([]) == 1
