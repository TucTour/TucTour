from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.destination import Profile, Region, Vibe, Wire

Climate = Literal["qualquer", "calor", "ameno", "frio"]
Sort = Literal["nota", "custo", "nome"]
CriterionKey = Literal[
    "orcamento", "epoca", "chuva", "clima", "duracao", "distancia", "experiencia", "perfil"
]


class PrefsIn(BaseModel):
    """What the traveller asked for; the web's `Prefs`."""

    origin: str
    budget: int = Field(ge=1, le=1_000_000)  # reais per person
    month: int = Field(ge=0, le=11)  # 0 = January
    days: int = Field(ge=1, le=60)
    profile: Profile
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


class CriterionOut(Wire):
    key: CriterionKey
    label: str
    score: int
    weight: float  # 0 = the traveller did not ask for it, so it does not count
    note: str


class MatchOut(Wire):
    destination_id: str
    score: int
    cost: int  # transport plus stay, per person
    headline: str
    criteria: list[CriterionOut]
    score_by_month: list[int] | None = None


class RankingOut(Wire):
    matches: list[MatchOut]
