"""The ranking moves the right way when a preference moves (#241)."""

import pytest

from app.services import destinations as catalogue
from app.tools import ranking_sensitivity as rs

pytestmark = pytest.mark.unit


@pytest.fixture(scope="module")
def world() -> tuple[list, dict]:  # type: ignore[type-arg]
    full = catalogue.catalog()
    return full.destinations, {o.id: o for o in full.origins}


def test_more_budget_days_or_distance_never_help_the_wrong_way(world) -> None:  # type: ignore[no-untyped-def]
    assert rs.monotonicity(*world) == []


def test_report_has_a_row_per_step(world) -> None:  # type: ignore[no-untyped-def]
    destinations, origins = world
    text = rs.report(destinations[:8], origins)
    assert all(step in text for step in rs.STEPS)
    assert "Violações de monotonicidade: 0" in text
