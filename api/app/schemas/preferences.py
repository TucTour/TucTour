from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

# Mirrors Prefs in web/src/lib/tuc/engine.ts. There is deliberately no destination field:
# the model can never put a place on screen, only the rules over published destinations can.
Vibe = Literal[
    "praia", "natureza", "serra", "romance", "descanso", "aventura", "cultura", "gastronomia"
]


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


class InterpretIn(BaseModel):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=300)]


class InterpretOut(BaseModel):
    preferences: Preferences | None  # null: the client uses its predefined answers
