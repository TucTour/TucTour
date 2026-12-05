"""Ranking rules (see app/recommend/ranking.py)."""

from typing import get_args

import pytest

from app.recommend.ranking import (
    CATEGORY_NAMES,
    NOT_ENOUGH,
    Candidate,
    Criterion,
    evaluate,
    rank,
)
from app.schemas.preferences import PlaceCategory, Preferences

pytestmark = pytest.mark.unit


def place(id: int = 1, category: str = "waterfall", km: float = 10, **more: object) -> Candidate:
    fields: dict[str, object] = {"published": True, **more}
    return Candidate(id, category, km, **fields)  # type: ignore[arg-type]


def one(candidate: Candidate, key: str, **wanted: object) -> Criterion:
    found = evaluate(candidate, Preferences.model_validate(wanted), 100).criteria
    return next(item for item in found if item.key == key)


def order(places: list[Candidate], radius_km: float = 100, **wanted: object) -> list[int]:
    ranking = rank(places, Preferences.model_validate(wanted), radius_km)
    return [item.candidate.id for item in ranking.items]


def test_hard_filters() -> None:
    places = [
        place(1),
        place(2, published=False),
        place(3, km=101),
        place(4, category="museum"),
    ]
    assert order(places, categories=["waterfall"]) == [1]


def test_closer_scores_higher() -> None:
    assert one(place(km=10), "distance").score == 90
    assert one(place(km=10), "distance").note == "10,0 km em linha reta"
    assert order([place(1, km=50), place(2, km=5)]) == [2, 1]


@pytest.mark.parametrize(
    ("category", "wanted", "score"),
    [
        ("waterfall", {"categories": ["waterfall"]}, 100),
        ("museum", {"vibes": ["cultura"]}, 100),
        ("beach", {"vibes": ["cultura"]}, 0),
        ("beach", {"vibes": ["romance"]}, None),
    ],
)
def test_preference_only_claims_what_the_category_proves(
    category: str, wanted: dict[str, object], score: int | None
) -> None:
    assert one(place(category=category), "preference", **wanted).score == score


@pytest.mark.parametrize(
    ("fee", "price", "score"),
    [("no", "free", 100), ("yes", "free", 0), ("yes", "cheap", None), (None, "free", None)],
)
def test_cost(fee: str | None, price: str, score: int | None) -> None:
    candidate = place(attributes={"fee": fee} if fee else {})
    assert one(candidate, "cost", price=price).score == score


@pytest.mark.parametrize(
    ("tag", "score"), [("yes", 100), ("limited", 50), ("no", 0), ("designated?", None)]
)
def test_access(tag: str, score: int | None) -> None:
    assert one(place(attributes={"wheelchair": tag}), "access", accessible=True).score == score


@pytest.mark.parametrize(
    ("key", "wanted"),
    [
        ("children", {"children": True}),
        ("season", {"when": "today"}),
        ("season", {"month": 0}),
        ("duration", {"hours": 2}),
    ],
)
def test_without_data_the_criterion_is_unknown(key: str, wanted: dict[str, object]) -> None:
    assert one(place(), key, **wanted).score is None


def test_unknown_leaves_the_score_and_lowers_coverage() -> None:
    plain = evaluate(place(km=20), Preferences(categories=["waterfall"]), 100)
    assert (plain.score, plain.coverage) == (91, 0.88)  # (4*100 + 3*80) / 7; confidence unknown
    curated = evaluate(place(km=20, confidence=60), Preferences(categories=["waterfall"]), 100)
    assert (curated.score, curated.coverage) == (88, 1.0)


def test_too_little_data_says_so_instead_of_scoring() -> None:
    wanted = Preferences(price="free", accessible=True, children=True)
    ranking = rank([place(1, km=30), place(2, km=3)], wanted, 100)
    assert ranking.message == NOT_ENOUGH
    assert [item.score for item in ranking.items] == [None, None]
    assert [item.candidate.id for item in ranking.items] == [2, 1]  # nearest first


def test_a_known_failure_goes_after_the_unknown() -> None:
    places = [place(1, km=1, attributes={"fee": "yes"}), place(2, km=60)]
    ranking = rank(places, Preferences(price="free"), 100)
    assert [item.candidate.id for item in ranking.items] == [2, 1]
    assert ranking.message == NOT_ENOUGH  # the only scored one is known not to be free


def test_confirmed_access_goes_before_a_closer_unknown() -> None:
    places = [place(1, km=1), place(2, km=60, attributes={"wheelchair": "yes"})]
    assert order(places, accessible=True, categories=["waterfall"]) == [2, 1]


def test_what_was_not_asked_for_goes_last() -> None:
    places = [place(1, category="restaurant", km=1), place(2, category="museum", km=90)]
    assert order(places, vibes=["cultura"]) == [2, 1]


def test_nothing_eligible_is_just_empty() -> None:
    assert rank([], Preferences(), 100).message is None


def test_same_input_same_order() -> None:
    places = [place(3), place(1), place(2)]
    assert order(places) == order(places[::-1]) == [1, 2, 3]


def test_affiliate_never_changes_the_order() -> None:
    plain = [place(1, km=5), place(2, km=40)]
    paying = [place(1, km=5), place(2, km=40, attributes={"affiliate_url": "https://x.example"})]
    assert order(plain) == order(paying)
    wanted = Preferences(categories=["waterfall"])
    assert evaluate(plain[1], wanted, 100).score == evaluate(paying[1], wanted, 100).score


def test_every_category_has_a_name() -> None:
    assert set(CATEGORY_NAMES) == set(get_args(PlaceCategory))
