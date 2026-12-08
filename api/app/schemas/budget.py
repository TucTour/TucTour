from typing import Literal

from app.schemas.destination import Wire

Mode = Literal["aviao", "onibus", "carro"]
Comfort = Literal["economico", "medio", "conforto"]


class BudgetLineOut(Wire):
    label: str
    value: int | None  # total for the group; null when there is no data, never zero
    kind: Literal["estimativa", "indisponivel"]


class TransportOptionOut(Wire):
    mode: Mode
    distance_km: int  # straight line by plane, estimated road distance otherwise
    each: int  # round trip, per person
    lines: list[BudgetLineOut]
    total: int
    per_person: int
    difference: int  # budget minus per_person
    fits: bool
    partial: bool  # the total leaves out what has no data


class BudgetOut(Wire):
    options: list[TransportOptionOut]
