"""How much the ranking depends on how right its inputs are (#247).

On demand: `python -m app.tools.input_sensitivity` prints the table of
`docs/sensibilidade-fontes.md`. Each input is moved by a plausible error, up or down at random per
destination (fixed seeds), and the top 5 is compared with today's. Analysis only.
"""

import random
import statistics
from collections.abc import Callable, Iterator, Sequence
from contextlib import contextmanager
from itertools import product
from typing import Any, get_args

from app.recommend import destinations as engine
from app.recommend import seasons
from app.schemas.destination import DestinationOut, OriginOut, Vibe
from app.schemas.ranking import GroupIn, PrefsIn, RankingIn
from app.services import destinations as catalogue
from app.tools.ranking_sensitivity import ORIGINS, PROFILES

SEEDS = range(5)
BUDGETS = (2000, 2800, 3500, 5000, 6000)
CLIMATES = get_args(PrefsIn.model_fields["climate"].annotation)
Change = Callable[[DestinationOut, int], dict[str, Any]]  # destination, +1 or −1 → new fields


def _level(value: int, step: int, low: int) -> int:
    return max(low, min(3, value + step))


def _vibes(d: DestinationOut, rng: random.Random) -> dict[str, int]:
    moved = {
        v: _level(d.vibes[v] if v in d.vibes else 0, rng.choice((-1, 1)), 0) for v in engine.VIBES
    }
    return {v: level for v, level in moved.items() if level}


def _shift(values: list[float] | None, by: float) -> list[float] | None:
    return None if values is None else [max(0, x + by) for x in values]


def _scale(values: list[int] | None, factor: float) -> list[int] | None:
    return None if values is None else [round(x * factor) for x in values]


# input → (assumed error, change of one destination); keys of the change are model field names
INPUTS: dict[str, tuple[str, Change]] = {
    "daily": ("±15%", lambda d, s: {"daily": round(d.daily * (1 + 0.15 * s))}),
    "temps": ("±2 °C", lambda d, s: {"temps": [t + 2 * s for t in d.temps]}),
    "rain": ("±30%", lambda d, s: {"rain": _scale(d.rain, 1 + 0.3 * s)}),
    "rain_days": ("±3 dias", lambda d, s: {"rain_days": _shift(d.rain_days, 3 * s)}),
    "dew_point": ("±1 °C", lambda d, s: {"dew_point": _shift(d.dew_point, s)}),
    "bestMonths": ("±1 mês", lambda d, s: {"best_months": [(m + s) % 12 for m in d.best_months]}),
    "fit": ("±1 nível", lambda d, s: {"fit": {k: _level(v, s, 1) for k, v in d.fit.items()}}),
    "minDays": ("±1 dia", lambda d, s: {"min_days": max(1, d.min_days + s)}),
    "crowding": ("±20%", lambda d, s: {"crowding": _scale(d.crowding, 1 + 0.2 * s)}),
}


def perturbed(destinations: Sequence[DestinationOut], name: str, seed: int) -> list[DestinationOut]:
    """A copy of the catalogue with one input off for every destination."""
    rng = random.Random(f"{name}:{seed}")  # noqa: S311 (reproducible study, not security)
    if name == "vibes":
        return [d.model_copy(update={"vibes": _vibes(d, rng)}) for d in destinations]
    change = INPUTS[name][1]
    return [d.model_copy(update=change(d, rng.choice((-1, 1)))) for d in destinations]


def queries() -> list[PrefsIn]:
    """4 origins × 12 months × 4 profiles, cycling budget, asked type and asked climate."""
    types: list[list[Vibe]] = [[], *([v] for v in get_args(Vibe))]
    return [
        PrefsIn(
            origin=o, month=m, profile=pr, days=5, budget=BUDGETS[i % len(BUDGETS)],
            vibes=types[i % len(types)], climate=CLIMATES[i % len(CLIMATES)],
        )
        for i, (o, m, pr) in enumerate(product(ORIGINS, range(12), PROFILES))
    ]  # fmt: skip


def with_children() -> list[PrefsIn]:
    group = GroupIn(adults=2, children=1)
    return [p.model_copy(update={"group": group, "budget": p.budget * 2}) for p in queries()]


def tops(
    destinations: Sequence[DestinationOut], origins: dict[str, OriginOut], asked: list[PrefsIn]
) -> list[list[str]]:
    return [
        [m.destination.id for m in engine.run(destinations, origins, RankingIn(prefs=p, limit=5))]
        for p in asked
    ]


def compare(before: list[list[str]], after: list[list[str]]) -> tuple[float, float]:
    """(share of queries whose number 1 changes, mean share of the top 5 that stays)."""
    first = statistics.fmean(a[:1] != b[:1] for a, b in zip(before, after, strict=True))
    kept = statistics.fmean(
        len(set(a) & set(b)) / max(1, len(a)) for a, b in zip(before, after, strict=True)
    )
    return first, kept


@contextmanager
def constant(module: Any, name: str, value: Any) -> Iterator[None]:
    original = getattr(module, name)
    setattr(module, name, value)
    try:
        yield
    finally:
        setattr(module, name, original)


def _mean(runs: list[tuple[float, float]]) -> tuple[float, float]:
    first, kept = zip(*runs, strict=True)
    return statistics.fmean(first), statistics.fmean(kept)


def _transport_off(seed: int, destinations: Sequence[DestinationOut]) -> Callable[..., int]:
    """`trip_cost` with the transport part 15% up or down for each destination."""
    rng = random.Random(f"transport:{seed}")  # noqa: S311
    factor = {d.id: 1 + 0.15 * rng.choice((-1, 1)) for d in destinations}
    trip_cost = engine.trip_cost

    def moved(d: DestinationOut, origin: OriginOut, days: int) -> int:
        fixed = d.daily * days
        return round((trip_cost(d, origin, days) - fixed) * factor[d.id]) + fixed

    return moved


def study(
    destinations: Sequence[DestinationOut], origins: dict[str, OriginOut]
) -> dict[str, tuple[str, float, float]]:
    """input → (assumed error, number 1 changes, top 5 kept), averaged over seeds or values."""
    asked, family = queries(), with_children()
    base = tops(destinations, origins, asked)
    out: dict[str, tuple[str, float, float]] = {}
    errors = {name: error for name, (error, _) in INPUTS.items()} | {"vibes": "±1 nível"}
    for name, error in errors.items():
        runs = [
            compare(base, tops(perturbed(destinations, name, seed), origins, asked))
            for seed in SEEDS
        ]
        out[name] = (error, *_mean(runs))
    runs = []
    for seed in SEEDS:
        with constant(engine, "trip_cost", _transport_off(seed, destinations)):
            runs.append(compare(base, tops(destinations, origins, asked)))
    out["transport"] = ("±15%", *_mean(runs))
    for label, module, name, values, who in (
        ("CHILD_SHARE", engine, "CHILD_SHARE", (0.4, 0.8), family),
        ("calendar", seasons, "SCHOOL_POINTS", (10, 20), asked),
    ):
        today = tops(destinations, origins, who)
        runs = []
        for value in values:
            with constant(module, name, value):
                runs.append(compare(today, tops(destinations, origins, who)))
        out[label] = (" ou ".join(map(str, values)), *_mean(runs))
    return out


def main() -> None:
    world = catalogue.catalog()
    result = study(list(world.destinations), {o.id: o for o in world.origins})
    print("| entrada | erro assumido | nº 1 muda | top 5 que se mantém |\n|---|---|---|---|")
    for name, (error, first, kept) in sorted(result.items(), key=lambda r: r[1][2]):
        print(f"| {name} | {error} | {first:.0%} | {kept:.0%} |")


if __name__ == "__main__":
    main()
