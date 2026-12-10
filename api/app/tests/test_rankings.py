"""The server ranks like the web did: ranking_golden.json was written by the web engine."""

import json
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.recommend.destinations import budget_note, budget_score, viability
from app.services import destinations

pytestmark = pytest.mark.unit
client = TestClient(app)
GOLDEN: dict[str, Any] = json.loads(
    (Path(__file__).parent / "data" / "ranking_golden.json").read_text("utf-8")
)


@pytest.fixture(autouse=True)
def _golden_catalogue(monkeypatch: pytest.MonkeyPatch) -> None:
    """The golden file was written when the catalogue had only the first destinations."""
    full = destinations.catalog()
    # No climate measurements: the golden file holds the grades of the data the web had.
    first = [
        d.model_copy(update={"rain_days": None, "dew_point": None})
        for d in full.destinations
        if d.review_pending
    ]
    golden = full.model_copy(update={"destinations": first})
    monkeypatch.setattr(destinations, "catalog", lambda: golden)


def ask(prefs: dict[str, Any], **extra: Any) -> list[dict[str, Any]]:
    res = client.post("/rankings", json={"prefs": prefs, **extra})
    assert res.status_code == 200, res.text
    return list(res.json()["matches"])


def test_ranks_like_the_web_did() -> None:
    for case in GOLDEN["cases"]:
        got = ask(case["prefs"])
        assert [(m["destinationId"], m["score"], m["cost"]) for m in got] == [
            (w["id"], w["score"], w["cost"]) for w in case["rank"]
        ], case["prefs"]
        for mine, web in zip(got, case["rank"], strict=True):
            if "criteria" in web:  # the first cases carry every note, headline and weight
                assert mine["headline"] == web["headline"]
                assert mine["criteria"] == web["criteria"]


def test_filters_and_sorts_like_the_web_did() -> None:
    for case in GOLDEN["filters"]:
        got = ask(
            case["prefs"],
            region=case["region"] or None,
            only_fits=case["onlyFits"],
            match_vibes=True,
            sort=case["sort"],
        )
        assert [m["destinationId"] for m in got] == case["ids"], case


def test_similar_destinations_like_the_web_did() -> None:
    for case in GOLDEN["similar"]:
        got = ask(case["prefs"], similar_to=case["to"], limit=3)
        assert [(m["destinationId"], m["score"], m["cost"]) for m in got] == [
            (w["id"], w["score"], w["cost"]) for w in case["matches"]
        ], case


def test_score_of_every_month_like_the_web_did() -> None:
    for case in GOLDEN["months"]:
        (got,) = ask(case["prefs"], ids=[case["id"]], with_months=True)
        assert got["scoreByMonth"] == case["scores"]


def test_ids_exclude_and_limit_narrow_the_answer() -> None:
    prefs = GOLDEN["cases"][0]["prefs"]
    assert {m["destinationId"] for m in ask(prefs, ids=["bonito", "gramado"])} == {
        "bonito",
        "gramado",
    }
    assert "bonito" not in {m["destinationId"] for m in ask(prefs, exclude=["bonito"])}
    assert len(ask(prefs, limit=2)) == 2
    assert (
        "scoreByMonth" in ask(prefs, limit=1)[0] and ask(prefs, limit=1)[0]["scoreByMonth"] is None
    )


def test_a_destination_is_never_similar_to_itself() -> None:
    prefs = GOLDEN["cases"][0]["prefs"]
    assert "bonito" not in {m["destinationId"] for m in ask(prefs, similar_to="bonito")}


def test_rejects_what_it_cannot_rank() -> None:
    prefs = GOLDEN["cases"][0]["prefs"]
    assert client.post("/rankings", json={"prefs": {**prefs, "origin": "xxx"}}).status_code == 422
    assert client.post("/rankings", json={"prefs": {**prefs, "month": 12}}).status_code == 422
    assert client.post("/rankings", json={"prefs": {**prefs, "budget": 0}}).status_code == 422
    assert client.post("/rankings", json={"prefs": {**prefs, "vibes": ["x"]}}).status_code == 422
    assert (
        client.post("/rankings", json={"prefs": prefs, "similar_to": "atlantida"}).status_code
        == 404
    )


def test_budget_score_rewards_slack_and_is_continuous_at_the_limit() -> None:
    """Same destination, same month: only the budget changes, so only `orcamento` moves."""
    prefs = GOLDEN["cases"][0]["prefs"]
    (cost,) = {m["cost"] for m in ask(prefs, ids=["bonito"])}

    def budget_score(budget: int) -> int:
        (match,) = ask({**prefs, "budget": budget}, ids=["bonito"])
        return int(next(c["score"] for c in match["criteria"] if c["key"] == "orcamento"))

    assert budget_score(cost * 3) > budget_score(cost * 2) > budget_score(cost) == 65
    assert budget_score(cost) > budget_score(cost * 9 // 10)  # 10% over the budget


def test_distance_costs_points_from_the_first_kilometres() -> None:
    """Same destination, same prefs: only the origin moves, so only the distance does."""
    from app.recommend.destinations import evaluate
    from app.schemas.ranking import PrefsIn

    full = destinations.catalog()
    dest = full.destinations[0]
    prefs = PrefsIn.model_validate({**GOLDEN["cases"][0]["prefs"], "budget": 1_000_000})
    origin = next(o for o in full.origins if o.id == prefs.origin)

    def nota(km_north: float) -> int:
        moved = origin.model_copy(update={"lat": dest.lat + km_north / 111, "lng": dest.lng})
        return evaluate(dest, moved, prefs).score

    assert nota(275) - nota(442) >= 3
    assert nota(50) > nota(150) > nota(300)  # no free band any more


def test_rain_is_graded_without_a_step() -> None:
    from app.recommend.destinations import criteria
    from app.schemas.ranking import PrefsIn

    full = destinations.catalog()
    dest = full.destinations[0]
    prefs = PrefsIn.model_validate(GOLDEN["cases"][0]["prefs"])
    origin = next(o for o in full.origins if o.id == prefs.origin)

    def chuva(mm: int) -> int:
        rain = [mm] * 12
        wet = dest.model_copy(update={"rain": rain})
        return next(c.score for c in criteria(wet, origin, prefs) if c.key == "chuva")

    assert chuva(100) == 100 and chuva(300) == 0
    assert chuva(150) > chuva(195) > chuva(250)
    assert abs(chuva(195) - chuva(205)) <= 5  # the old rule jumped 20 points at 200 mm


def test_group_makes_the_budget_the_total_and_derives_the_profile() -> None:
    prefs = {**GOLDEN["cases"][0]["prefs"], "budget": 20_000}
    (alone,) = ask(prefs, ids=["bonito"])
    couple = ask({**prefs, "group": {"adults": 2}}, ids=["bonito"])[0]
    family = ask({**prefs, "group": {"adults": 2, "children": 2}}, ids=["bonito"])[0]

    assert couple["cost"] == 2 * alone["cost"]
    assert abs(family["cost"] - round(3.2 * alone["cost"])) <= 1  # children pay 60%

    def perfil(match: dict[str, Any]) -> str:
        return str(next(c["note"] for c in match["criteria"] if c["key"] == "perfil"))

    assert perfil(family).endswith("família com crianças")
    assert perfil(couple).endswith("casal")
    solo = ask({**prefs, "group": {"adults": 1}}, ids=["bonito"])[0]
    assert solo["cost"] == alone["cost"] and perfil(solo).endswith("só eu")
    friends = ask({**prefs, "group": {"adults": 3}}, ids=["bonito"])[0]
    assert perfil(friends).endswith("amigos")


def test_group_is_validated() -> None:
    prefs = GOLDEN["cases"][0]["prefs"]
    for bad in ({"adults": 0}, {"adults": 2, "children": -1}, {"adults": 11}):
        res = client.post("/rankings", json={"prefs": {**prefs, "group": bad}})
        assert res.status_code == 422, bad


def test_school_breaks_and_holidays_take_points_off_the_season() -> None:
    from app.recommend.destinations import criteria
    from app.recommend.seasons import pressure
    from app.schemas.ranking import PrefsIn

    assert pressure(0)[0] > pressure(1)[0] > pressure(5)[0] == 0  # summer break > Carnaval > quiet
    assert "férias escolares de inverno" in pressure(6)[1] and pressure(7) == (0, "")

    full = destinations.catalog()
    dest = full.destinations[0]
    origin = next(o for o in full.origins if o.id == GOLDEN["cases"][0]["prefs"]["origin"])
    # The same destination, with every month a best month: only the crowd differs.
    flat = dest.model_copy(update={"best_months": list(range(12))})

    def epoca(month: int) -> tuple[int, str]:
        prefs = PrefsIn.model_validate({**GOLDEN["cases"][0]["prefs"], "month": month})
        c = next(c for c in criteria(flat, origin, prefs) if c.key == "epoca")
        return c.score, c.note

    quiet, busy = epoca(5), epoca(0)
    assert quiet[0] == 100 and busy[0] == 80
    assert "mais cheio" not in quiet[1] and "férias escolares de verão" in busy[1]


def test_season_holidays_match_the_holiday_list() -> None:
    from app.recommend.seasons import HOLIDAY_MONTHS
    from app.services.holidays import HOLIDAYS

    listed: dict[int, set[str]] = {}
    for h in HOLIDAYS:
        listed.setdefault(h.date.month - 1, set()).add(h.name)
    assert {m: set(names) for m, names in HOLIDAY_MONTHS.items()} == listed


def test_a_peak_month_says_why_and_offers_a_calmer_better_month() -> None:
    prefs = GOLDEN["cases"][0]["prefs"]

    def match(month: int, **extra: Any) -> dict[str, Any]:
        (m,) = ask({**prefs, "month": month}, ids=["bonito"], **extra)
        return m

    jan = match(0, with_months=True)
    peak = jan["peak"]
    assert "férias escolares de verão" in peak["reason"]
    better = peak["betterMonth"]
    assert better is not None and better not in (0, 6, 11, 1)  # not another peak
    assert peak["betterScore"] == jan["scoreByMonth"][better] > jan["scoreByMonth"][0]

    quiet = match(5, with_months=True)
    assert quiet["peak"] is None  # June: no break, no holiday: nothing is claimed
    assert match(0)["peak"] is None  # not asked for months, so no verdict either


def test_budget_curve_is_gradual_continuous_and_monotonic_up_to_double() -> None:
    budget = 10_000
    scores = [budget_score(cost, budget) for cost in range(budget, 3 * budget + 1, 10)]
    grades = [viability(cost, budget) for cost in range(budget, 3 * budget + 1, 10)]
    assert all(a >= b and a - b < 0.5 for a, b in zip(scores, scores[1:], strict=False))
    assert all(a >= b and a - b < 0.01 for a, b in zip(grades, grades[1:], strict=False))
    assert budget_score(10_500, budget) > 60 > 20 > budget_score(14_000, budget) > 0
    assert budget_score(15_000, budget) == budget_score(30_000, budget) == 0
    assert (viability(13_500, budget), viability(15_000, budget)) == (1, 0.7)
    notes = [budget_note(c, budget).split()[0:3] for c in (10_500, 14_000, 16_000)]
    assert [" ".join(n) for n in notes] == [
        "Passa um pouco:",
        "Passa R$ 4.000",
        "Fora do orçamento:",
    ]
