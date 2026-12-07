from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel

Profile = Literal["casal", "familia", "amigos", "solo"]
Vibe = Literal[
    "praia", "natureza", "serra", "romance", "descanso", "aventura", "cultura", "gastronomia"
]
Region = Literal["Sul", "Sudeste", "Centro-Oeste", "Nordeste"]
Level = Literal[1, 2, 3]
PROFILES: tuple[Profile, ...] = ("casal", "familia", "amigos", "solo")


class Wire(BaseModel):
    # camelCase on the wire: it is the shape the web already consumes.
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class OriginOut(Wire):
    id: str
    name: str
    lat: float
    lng: float


class PickOut(Wire):
    """Attraction or dish that may be especially good for some profiles."""

    name: str
    text: str
    for_profiles: list[Profile] | None = Field(default=None, alias="for")


class DestinationOut(Wire):
    id: str
    name: str
    uf: str = Field(min_length=2, max_length=2)
    region: Region
    lat: float = Field(ge=-34, le=6)
    lng: float = Field(ge=-74, le=-34)
    tagline: str
    hidden: bool = (
        False  # less obvious destination, surfaced when the traveller wants something new
    )
    daily: int = Field(gt=0)  # illustrative daily cost per person, in reais
    min_days: int = Field(gt=0)
    vibes: dict[Vibe, Level]
    fit: dict[Profile, Level]
    temps: list[int] = Field(min_length=12, max_length=12)  # mean °C, January first
    rain: list[int] = Field(min_length=12, max_length=12)  # mm, January first
    best_months: list[int]  # 0 = January
    gallery: list[str]
    story: str
    culture: str
    attractions: list[PickOut]
    food: list[PickOut]
    intro: dict[Profile, str]

    @field_validator("fit", "intro")
    @classmethod
    def _every_profile(cls, value: dict[Profile, object]) -> dict[Profile, object]:
        if set(value) != set(PROFILES):
            raise ValueError(f"needs exactly {', '.join(PROFILES)}")
        return value

    @field_validator("best_months")
    @classmethod
    def _months(cls, value: list[int]) -> list[int]:
        if not all(0 <= month <= 11 for month in value):
            raise ValueError("months go from 0 (January) to 11")
        return value


class CatalogFile(BaseModel):
    origins: list[OriginOut]
    destinations: list[DestinationOut]

    @field_validator("origins", "destinations")
    @classmethod
    def _unique_ids(
        cls, value: list[OriginOut] | list[DestinationOut]
    ) -> list[OriginOut] | list[DestinationOut]:
        ids = [item.id for item in value]
        if len(set(ids)) != len(ids):
            raise ValueError("duplicate id")
        return value
