from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

# Mirrors Prefs in web/src/lib/tuc/engine.ts. There is deliberately no destination field:
# the model can never put a place on screen, only the rules over published destinations can.
Vibe = Literal[
    "praia", "natureza", "serra", "romance", "descanso", "aventura", "cultura", "gastronomia"
]

# The categories the importers write into `place` (see app/ingest/osm.py).
PlaceCategory = Literal[
    "waterfall", "beach", "nature_reserve", "park", "square", "viewpoint", "museum", "heritage",
    "attraction", "restaurant", "trail",
]  # fmt: skip


class Preferences(BaseModel):
    model_config = ConfigDict(extra="ignore", strict=True)

    budget: int | None = Field(default=None, ge=300, le=100_000)
    month: int | None = Field(default=None, ge=0, le=11)
    days: int | None = Field(default=None, ge=2, le=14)
    profile: Literal["casal", "familia", "amigos", "solo"] | None = None
    vibes: list[Vibe] | None = Field(default=None, max_length=8)
    climate: Literal["calor", "ameno", "frio"] | None = None
    nearby: bool | None = None
    novelty: bool | None = None
    # Filters for the experience search. Not said means empty, never a default.
    categories: list[PlaceCategory] | None = Field(default=None, max_length=11)
    when: Literal["today", "weekend"] | None = None
    radius_km: int | None = Field(default=None, ge=1, le=300)
    hours: int | None = Field(default=None, ge=1, le=12)
    price: Literal["free", "cheap"] | None = None
    children: bool | None = None
    accessible: bool | None = None


class InterpretIn(BaseModel):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=300)]


class InterpretOut(BaseModel):
    preferences: Preferences | None  # null: nothing could be read from the sentence
