"""What a trip costs by each way of getting there. Pure: no I/O.

All values are estimates from the straight-line distance and the destination's daily cost,
never a fare or an availability. `tests/data/budget_golden.json` was written by the web code
this replaced.
"""

from app.recommend.destinations import distance_km, js_round
from app.schemas.budget import BudgetLineOut, BudgetOut, Comfort, Mode, TransportOptionOut
from app.schemas.destination import DestinationOut, OriginOut

# ponytail: road distance is the straight line times 1.3; real routing is issue #127.
ROAD = 1.3
# Lodging levels as a multiple of the daily cost: a prototype assumption.
COMFORT: dict[Comfort, float] = {"economico": 0.75, "medio": 1, "conforto": 1.6}


def transport_each(km: int, mode: Mode, people: int) -> int:
    """Round trip, per person. The car splits fuel and tolls among the people in it."""
    if mode == "aviao":
        return js_round(km * 0.55) if km < 600 else js_round(450 + km * 0.45)
    if mode == "onibus":
        return js_round(km * ROAD * 2 * 0.25)
    return js_round(km * ROAD * 2 * 0.6 / people)


def budget(
    d: DestinationOut,
    origin: OriginOut,
    *,
    days: int,
    people: int,
    comfort: Comfort,
    budget_each: int,
) -> BudgetOut:
    km = distance_km(d, origin)
    stay = js_round(d.daily * days * COMFORT[comfort]) * people
    options = []
    modes: tuple[Mode, ...] = ("aviao", "onibus", "carro")
    for mode in modes:
        each = transport_each(km, mode, people)
        transport = each * people
        lines = [
            BudgetLineOut(label="Transporte (ida e volta)", value=transport, kind="estimativa"),
            BudgetLineOut(
                label=f"Hospedagem, alimentação e deslocamento local ({days} dias)",
                value=stay,
                kind="estimativa",
            ),
            BudgetLineOut(label="Atividades e passeios", value=None, kind="indisponivel"),
        ]
        total = transport + stay
        per_person = js_round(total / people)
        options.append(
            TransportOptionOut(
                mode=mode,
                distance_km=km if mode == "aviao" else js_round(km * ROAD),
                each=each,
                lines=lines,
                total=total,
                per_person=per_person,
                difference=budget_each - per_person,
                fits=per_person <= budget_each,
                partial=any(line.value is None for line in lines),
            )
        )
    return BudgetOut(options=options)
