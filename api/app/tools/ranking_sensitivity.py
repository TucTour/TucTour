"""How the ranking reacts to small changes in what the traveller asked for (#241).

Pure functions plus an on-demand report: `python -m app.tools.ranking_sensitivity`.
The monotonicity checks run in CI (`test_ranking_sensitivity.py`); the stability numbers do not,
they are attached to any pull request that changes the grade.
"""

from collections.abc import Callable, Sequence
from dataclasses import dataclass
from itertools import product

from app.recommend.destinations import VIBES, criteria, distance_km, evaluate, run
from app.schemas.destination import DestinationOut, OriginOut, Profile
from app.schemas.ranking import PrefsIn, RankingIn

ORIGINS = ("sao", "rio", "poa", "rec")
PROFILES: tuple[Profile, ...] = ("solo", "casal", "familia", "amigos")
BASE_BUDGET = 6000
BASE_DAYS = 5
TOP = 5

STEPS: dict[str, Callable[[PrefsIn], PrefsIn]] = {
    "orçamento +R$ 200": lambda p: p.model_copy(update={"budget": p.budget + 200}),
    "orçamento −R$ 200": lambda p: p.model_copy(update={"budget": p.budget - 200}),
    "dias +1": lambda p: p.model_copy(update={"days": p.days + 1}),
    "dias −1": lambda p: p.model_copy(update={"days": p.days - 1}),
    "mês seguinte": lambda p: p.model_copy(update={"month": (p.month + 1) % 12}),
    "mês anterior": lambda p: p.model_copy(update={"month": (p.month - 1) % 12}),
    "perto ligado": lambda p: p.model_copy(update={"nearby": True}),
}


def base_queries() -> list[PrefsIn]:
    """4 origins × 12 months × 4 profiles, each with and without one asked vibe."""
    vibe = next(iter(VIBES))
    return [
        PrefsIn(origin=o, budget=BASE_BUDGET, month=m, days=BASE_DAYS, profile=pr, vibes=v)  # type: ignore[arg-type]
        for o, m, pr, v in product(ORIGINS, range(12), PROFILES, ([], [vibe]))
    ]


def top(
    destinations: Sequence[DestinationOut], origins: dict[str, OriginOut], p: PrefsIn
) -> list[str]:
    ranked = run(destinations, origins, RankingIn(prefs=p, limit=TOP))
    return [m.destination.id for m in ranked]


@dataclass(frozen=True)
class StepStats:
    step: str
    overlap: float  # mean share of the top 5 that stays
    first_changes: float  # share of queries whose number 1 changes


def stability(
    destinations: Sequence[DestinationOut], origins: dict[str, OriginOut]
) -> tuple[list[StepStats], list[tuple[str, int, list[str]]]]:
    """Per step stats, and the 10 base queries whose number 1 changes in most steps."""
    queries = base_queries()
    kept = {step: 0.0 for step in STEPS}
    flips = {step: 0 for step in STEPS}
    jumpy: list[tuple[str, int, list[str]]] = []
    for p in queries:
        before = top(destinations, origins, p)
        changed: list[str] = []
        for step, change in STEPS.items():
            after = top(destinations, origins, change(p))
            kept[step] += len(set(before) & set(after)) / TOP
            if after[0] != before[0]:
                flips[step] += 1
                changed.append(step)
        label = f"{p.origin} · {p.profile} · mês {p.month + 1}" + (" · com tipo" if p.vibes else "")
        jumpy.append((label, len(changed), changed))
    n = len(queries)
    stats = [StepStats(s, kept[s] / n, flips[s] / n) for s in STEPS]
    jumpy.sort(key=lambda j: -j[1])
    return stats, jumpy[:10]


def monotonicity(
    destinations: Sequence[DestinationOut], origins: dict[str, OriginOut]
) -> list[str]:
    """Violations of: more budget never lowers a grade; more days never lowers Duração;
    a closer origin never lowers Distância. Empty when all hold."""
    bad: list[str] = []
    for p in base_queries()[::7]:  # a spread of months, profiles and vibes is enough
        origin = origins[p.origin]
        for d in destinations:
            last = -1
            for budget in range(1000, 30001, 500):
                score = evaluate(d, origin, p.model_copy(update={"budget": budget})).score
                if score < last:
                    bad.append(f"{d.id} {p.origin}: nota cai com orçamento {budget}")
                last = score
            last = -1
            for days in range(1, 15):
                listed = criteria(d, origin, p.model_copy(update={"days": days}))
                score = next(c.score for c in listed if c.key == "duracao")
                if score < last:
                    bad.append(f"{d.id}: Duração cai com {days} dias")
                last = score
    for d in destinations:
        scored = sorted(
            (
                distance_km(d, o),
                next(c.score for c in criteria(d, o, base_queries()[0]) if c.key == "distancia"),
            )
            for o in origins.values()
        )
        for (_, near), (_, far) in zip(scored, scored[1:], strict=False):
            if far > near:
                bad.append(f"{d.id}: Distância sobe com origem mais longe")
    return bad


def report(destinations: Sequence[DestinationOut], origins: dict[str, OriginOut]) -> str:
    stats, jumpy = stability(destinations, origins)
    lines = [
        f"{len(base_queries())} consultas-base, {len(destinations)} destinos, top {TOP}.",
        "",
        "| Passo | Top 5 que se mantém | Nº 1 muda |",
        "|---|---|---|",
        *[f"| {s.step} | {s.overlap:.0%} | {s.first_changes:.0%} |" for s in stats],
        "",
        "Consultas em que o nº 1 muda em mais passos:",
        "",
        *[f"- {label}: {n} de {len(STEPS)} ({', '.join(c)})" for label, n, c in jumpy],
        "",
        f"Violações de monotonicidade: {len(monotonicity(destinations, origins))}",
    ]
    return "\n".join(lines)


def main() -> None:
    from app.services import destinations as catalogue

    full = catalogue.catalog()
    print(report(full.destinations, {o.id: o for o in full.origins}))


if __name__ == "__main__":
    main()
