from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

MAX_RADIUS_KM = 300

Category = Annotated[str, StringConstraints(pattern=r"^[a-z_]{1,30}$")]


class PlaceSearchIn(BaseModel):
    """Sent in the body so the traveller's position never lands in a URL or an access log."""

    model_config = ConfigDict(extra="forbid")

    lat: float | None = Field(default=None, ge=-90, le=90)
    lng: float | None = Field(default=None, ge=-180, le=180)
    municipality: int | None = Field(default=None, ge=1_000_000, le=5_999_999)
    radius_km: float = Field(default=50, gt=0, le=MAX_RADIUS_KM)
    categories: list[Category] | None = Field(default=None, min_length=1, max_length=15)
    limit: int = Field(default=20, ge=1, le=50)
    offset: int = Field(default=0, ge=0, le=1000)

    @model_validator(mode="after")
    def one_origin(self) -> "PlaceSearchIn":
        if (self.lat is None) != (self.lng is None):
            raise ValueError("Informe latitude e longitude juntas")
        if (self.lat is None) == (self.municipality is None):
            raise ValueError("Informe a posição ou o município")
        return self


class MunicipalityOut(BaseModel):
    code: int
    name: str
    uf: str


class PlaceSourceOut(BaseModel):
    name: str
    attribution: str
    url: str


class PlaceOut(BaseModel):
    id: int
    name: str
    category: str
    distance_km: float
    lat: float
    lng: float
    municipality: MunicipalityOut | None
    attributes: dict[str, str]
    kind: Literal["official", "estimate", "community", "unknown"]
    collected_at: datetime
    source: PlaceSourceOut
    also_from: list[PlaceSourceOut]  # other sources that have this same place


class PlaceSearchOut(BaseModel):
    items: list[PlaceOut]
    total: int
    distance_type: Literal["straight_line"] = "straight_line"
    # "municipality_estimate": no position given, measured from the middle of its known places.
    origin: Literal["position", "municipality_estimate"]
    suggested_radius_km: int | None = None  # only when nothing was found and a wider search would
