"""Do "experiência" (vibes) and "perfil" (fit) measure the same thing twice? (#246)

On demand: `python -m app.tools.vibe_fit_redundancy` prints the tables of
`docs/experiencia-perfil.md`. Analysis only: the variants live here and never reach the API.
"""

import statistics
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from itertools import product

from app.recommend import destinations as engine
from app.schemas.destination import DestinationOut, OriginOut
from app.schemas.ranking import PrefsIn, RankingIn
from app.services import destinations as catalogue
from app.tools.ranking_sensitivity import ORIGINS, PROFILES, base_queries

Keep = Callable[[PrefsIn], bool]
VARIANTS: dict[str, Keep] = {
    "sem Perfil": lambda p: False,
    "Perfil só sem tipo pedido": lambda p: not p.vibes,
}


@contextmanager
def profile_counts(keep: Keep) -> Iterator[None]:
    """Within the block, the "perfil" criterion weighs nothing when `keep(prefs)` is false."""
    original = engine.criteria

    def criteria(d, origin, p):  # type: ignore[no-untyped-def]
        return [
            c if c.key != "perfil" or keep(p) else c.model_copy(update={"weight": 0})
            for c in original(d, origin, p)
        ]

    engine.criteria = criteria
    try:
        yield
    finally:
        engine.criteria = original


def correlations(destinations: list[DestinationOut]) -> dict[str, dict[str, float]]:
    fits = {p: [d.fit[p] for d in destinations] for p in PROFILES}
    return {
        v: {
            p: statistics.correlation(
                [d.vibes[v] if v in d.vibes else 0 for d in destinations], fits[p]
            )
            for p in PROFILES
        }
        for v in engine.VIBES
    }


def separation(
    destinations: list[DestinationOut], origins: dict[str, OriginOut]
) -> dict[str, tuple[float, float]]:
    """Per criterion: mean spread of its grade, and mean share of destinations tied at the top."""
    spread: dict[str, list[float]] = {}
    tied: dict[str, list[float]] = {}
    for p in base_queries():
        rows = [engine.criteria(d, origins[p.origin], p) for d in destinations]
        for i, first in enumerate(rows[0]):
            if first.weight:
                scores = [r[i].score for r in rows]
                spread.setdefault(first.key, []).append(statistics.pstdev(scores))
                tied.setdefault(first.key, []).append(scores.count(max(scores)) / len(scores))
    return {k: (statistics.fmean(spread[k]), statistics.fmean(tied[k])) for k in spread}


def queries() -> list[PrefsIn]:
    """4 origins × 12 months × 4 profiles × (no type, or each of the 8 types)."""
    base = base_queries()[0]
    return [
        base.model_copy(update={"origin": o, "month": m, "profile": pr, "vibes": v})
        for o, m, pr, v in product(ORIGINS, range(12), PROFILES, ([], *([v] for v in engine.VIBES)))
    ]


def effect(
    destinations: list[DestinationOut], origins: dict[str, OriginOut], keep: Keep
) -> dict[str, tuple[float, float]]:
    """Against today, per kind of query: share whose number 1 changes and top 5 that stays."""
    changed: dict[str, list[float]] = {}
    kept: dict[str, list[float]] = {}
    for p in queries():
        request = RankingIn(prefs=p, limit=5)
        before = [m.destination.id for m in engine.run(destinations, origins, request)]
        with profile_counts(keep):
            after = [m.destination.id for m in engine.run(destinations, origins, request)]
        kind = "com tipo" if p.vibes else "sem tipo"
        changed.setdefault(kind, []).append(before[0] != after[0])
        kept.setdefault(kind, []).append(len(set(before) & set(after)) / 5)
    return {k: (statistics.fmean(changed[k]), statistics.fmean(kept[k])) for k in changed}


def main() -> None:
    world = catalogue.catalog()
    destinations, origins = list(world.destinations), {o.id: o for o in world.origins}
    print("| tipo × perfil | " + " | ".join(PROFILES) + " |\n|---|---|---|---|---|")
    for vibe, row in correlations(destinations).items():
        print(f"| {vibe} | " + " | ".join(f"{row[p]:+.2f}" for p in PROFILES) + " |")
    print("\n| critério | desvio da nota | empatados no máximo |\n|---|---|---|")
    for key, (spread, tied) in separation(destinations, origins).items():
        print(f"| {key} | {spread:.1f} | {tied:.0%} |")
    print("\n| variante | consultas | nº 1 muda | top 5 que se mantém |\n|---|---|---|---|")
    for name, keep in VARIANTS.items():
        for kind, (changed, kept) in effect(destinations, origins, keep).items():
            print(f"| {name} | {kind} | {changed:.0%} | {kept:.0%} |")


if __name__ == "__main__":
    main()
