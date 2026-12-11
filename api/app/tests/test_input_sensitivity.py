"""The #247 study: every perturbation reaches the engine and leaves the catalogue alone."""

import pytest

from app.services import destinations as catalogue
from app.tools.input_sensitivity import INPUTS, compare, perturbed

pytestmark = pytest.mark.unit
WORLD = catalogue.catalog()


def snapshot() -> list[object]:
    # The excluded fields are not in model_dump.
    return [(d.model_dump(), d.rain_days, d.dew_point, d.crowding) for d in WORLD.destinations]


@pytest.mark.parametrize("name", [*INPUTS, "vibes"])
def test_each_input_changes_a_copy_and_repeats_with_the_same_seed(name: str) -> None:
    before = snapshot()
    moved = perturbed(WORLD.destinations, name, 0)
    field = {"minDays": "min_days", "bestMonths": "best_months"}.get(name, name)  # input → field
    pairs = zip(WORLD.destinations, moved, strict=True)
    assert any(getattr(a, field) != getattr(b, field) for a, b in pairs)
    assert moved == perturbed(WORLD.destinations, name, 0)
    assert snapshot() == before


def test_compare_counts_a_new_leader_and_what_stays() -> None:
    assert compare([["a", "b"]], [["b", "c"]]) == (1, 0.5)
