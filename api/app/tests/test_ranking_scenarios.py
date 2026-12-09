"""Cases that fail when the ranking contradicts itself (#240), on the full catalogue.

`data/ranking_scenarios.json` holds the request, what is expected and the rule it protects. A case
the engine already fails carries `xfail` with the reason; the issue that fixes it removes the mark
(strict, so a fixed case cannot stay marked). Same case format #133 extends.
"""

import json
from pathlib import Path
from typing import Any

import pytest

from app.recommend.destinations import criteria, evaluate, run
from app.schemas.destination import Profile
from app.schemas.ranking import PrefsIn, RankingIn
from app.services import destinations as catalogue

pytestmark = pytest.mark.unit
DATA = json.loads((Path(__file__).parent / "data" / "ranking_scenarios.json").read_text("utf-8"))
WORLD = catalogue.catalog()
ORIGINS = {o.id: o for o in WORLD.origins}
PROFILES: tuple[Profile, ...] = ("solo", "casal", "familia", "amigos")


def prefs(extra: dict[str, Any]) -> PrefsIn:
    return PrefsIn.model_validate({**DATA["defaults"], **extra})


def dominated(p: PrefsIn) -> list[str]:
    """Pairs where A is at least as good on every criterion, better on one, yet grades lower."""
    rows = []
    for d in WORLD.destinations:
        scores = tuple(c.score for c in criteria(d, ORIGINS[p.origin], p) if c.weight)
        rows.append((d.id, scores, evaluate(d, ORIGINS[p.origin], p).score))
    return [
        f"{a} {sa} perde para {b} {sb}"
        for a, va, sa in rows
        for b, vb, sb in rows
        if sa < sb and va != vb and all(x >= y for x, y in zip(va, vb, strict=True))
    ]


def problems(case: dict[str, Any]) -> list[str]:
    p = prefs(case["prefs"])
    ranked = run(WORLD.destinations, ORIGINS, RankingIn(prefs=p))
    ids = [m.destination.id for m in ranked]
    score = {m.destination.id: m.score for m in ranked}
    fits = run(WORLD.destinations, ORIGINS, RankingIn(prefs=p, only_fits=True))
    out = []
    if case.get("nothing_fits") and fits:
        out.append(f"esperava lista vazia, couberam {len(fits)}")
    if "only_fits_count" in case and len(fits) != case["only_fits_count"]:
        out.append(f"couberam {[m.destination.id for m in fits]}")
    if "max_top_score" in case and ranked[0].score > case["max_top_score"]:
        out.append(f"{ids[0]} tem nota {ranked[0].score}")
    if "top1_in" in case and ids[0] not in case["top1_in"]:
        out.append(f"lidera {ids[0]}")
    if ids[0] in case.get("not_top1", []):
        out.append(f"lidera {ids[0]} ({ranked[0].score})")
    for dest, cap in case.get("max_score", {}).items():
        if score[dest] > cap:
            out.append(f"{dest} tem {score[dest]}, teto {cap}")
    for first, second in case.get("order", []):
        if ids.index(first) > ids.index(second):
            out.append(f"{second} ({score[second]}) veio antes de {first} ({score[first]})")
    if case.get("no_dominance"):
        out += dominated(p)[:5]
    return out


@pytest.mark.parametrize(
    "case",
    [
        pytest.param(
            c,
            id=c["id"],
            marks=[pytest.mark.xfail(reason=c["xfail"], strict=True)] if "xfail" in c else [],
        )
        for c in DATA["scenarios"]
    ],
)
def test_scenario(case: dict[str, Any]) -> None:
    assert not problems(case), f"{case['rule']}: {'; '.join(problems(case))}"


def test_no_destination_beats_another_on_every_criterion_and_grades_lower() -> None:
    """12 months × 4 profiles. `novelty` is left out: its bonus is a deliberate exception."""
    for month in range(12):
        for profile in PROFILES:
            p = prefs({"month": month, "profile": profile})
            assert not dominated(p), (month, profile, dominated(p)[:3])
