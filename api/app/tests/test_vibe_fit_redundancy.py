"""The #246 study: its variant must not leak into the engine."""

import pytest

from app.recommend import destinations as engine
from app.services import destinations as catalogue
from app.tools.vibe_fit_redundancy import correlations, profile_counts, queries

pytestmark = pytest.mark.unit
WORLD = catalogue.catalog()


def weight_of_profile() -> float:
    p = queries()[0]
    origin = next(o for o in WORLD.origins if o.id == p.origin)
    listed = engine.criteria(WORLD.destinations[0], origin, p)
    return next(c.weight for c in listed if c.key == "perfil")


def test_variant_silences_the_profile_only_inside_the_block() -> None:
    with profile_counts(lambda p: False):
        assert weight_of_profile() == 0
    assert weight_of_profile() == 1.5


def test_romance_and_couple_are_the_strongest_overlap() -> None:
    matrix = correlations(list(WORLD.destinations))
    pairs = {(v, p): r for v, row in matrix.items() for p, r in row.items()}
    assert max(pairs, key=lambda k: pairs[k]) == ("romance", "casal")
