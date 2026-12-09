from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.destination import Profile, Region, Vibe, Wire

Climate = Literal["qualquer", "calor", "ameno", "frio"]
Sort = Literal["nota", "custo", "nome"]
CriterionKey = Literal[
    "orcamento", "epoca", "chuva", "clima", "duracao", "distancia", "experiencia", "perfil"
]


class GroupIn(BaseModel):
    """Who travels. Children (up to 11) pay part of the price; teens and adults all of it."""

    adults: int = Field(ge=1, le=10)
    teens: int = Field(default=0, ge=0, le=10)
    children: int = Field(default=0, ge=0, le=10)


class PrefsIn(BaseModel):
    """What the traveller asked for; the web's `Prefs`."""

    origin: str
    # Reais per person; with `group` it is the budget of the whole group instead.
    budget: int = Field(ge=1, le=1_000_000)
    month: int = Field(ge=0, le=11)  # 0 = January
    days: int = Field(ge=1, le=60)
    profile: Profile  # with `group`, the profile is derived from it and this is ignored
    group: GroupIn | None = None
    vibes: list[Vibe] = Field(default_factory=list, max_length=8)
    climate: Climate = "qualquer"
    nearby: bool = False
    novelty: bool = False


class RankingIn(BaseModel):
    prefs: PrefsIn
    region: Region | None = None
    only_fits: bool = False  # cost within the budget
    match_vibes: bool = False  # keep only destinations strong (2+) in one of the asked vibes
    sort: Sort = "nota"
    ids: list[str] | None = None  # rank only these destinations
    exclude: list[str] = Field(default_factory=list, max_length=50)
    similar_to: str | None = None  # destinations that share a strong vibe with this one
    limit: int | None = Field(default=None, ge=1, le=50)
    with_months: bool = False  # also the score of each month, for the month chart


class SeasonOut(Wire):
    """What the season score is made of."""

    condition: int  # how good the month is for the place, 0-100
    calendar: int  # points taken off by school breaks and long weekends
    crowding: int | None  # points taken off by a full airport; null = no reliable data


class CriterionOut(Wire):
    key: CriterionKey
    label: str
    score: int
    weight: float  # 0 = the traveller did not ask for it, so it does not count
    note: str
    season: SeasonOut | None = None  # only on "epoca"


class PeakOut(Wire):
    """The month asked for is a peak: why, and a calmer month that scores higher (if any)."""

    reason: str
    better_month: int | None = None  # 0 = January
    better_score: int | None = None


class MatchOut(Wire):
    destination_id: str
    score: int
    cost: int  # transport plus stay, per person
    headline: str
    criteria: list[CriterionOut]
    score_by_month: list[int] | None = None
    peak: PeakOut | None = None  # only with `with_months`; absent when the month is not a peak


class RankingOut(Wire):
    matches: list[MatchOut]
