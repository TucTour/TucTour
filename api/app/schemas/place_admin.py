from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.destination import SourceOut, Wire

Status = Literal["published", "unpublished", "held"]


class AdminPlaceSummary(Wire):
    id: int
    name: str
    category: str
    municipality: str | None
    published: bool
    flags: list[str]
    duplicate_of: int | None
    held_reason: str | None


class AdminPlacePage(Wire):
    items: list[AdminPlaceSummary]
    total: int
    municipalities: list[tuple[int, str]]
    categories: list[str]


class MediaIn(Wire):
    url: str = Field(pattern=r"^https://", max_length=2000)
    author: str = Field(min_length=1, max_length=200)
    license: str = Field(min_length=1, max_length=200)
    source_url: str = Field(pattern=r"^https://", max_length=2000)


class MediaOut(MediaIn):
    id: int


class SimilarPlace(Wire):
    id: int
    name: str
    source: str
    same: bool | None  # what a person answered; null: nobody yet


class AdminPlace(AdminPlaceSummary):
    """Everything above `media` is shown, never edited: it is what the source said (ADR 0003)."""

    lat: float
    lng: float
    attributes: dict[str, str]
    kind: str
    confidence: int | None
    collected_at: datetime
    missing: bool  # the source no longer has it
    source: SourceOut
    media: list[MediaOut]
    similar: list[SimilarPlace]


class HoldIn(BaseModel):
    reason: str = Field(min_length=1, max_length=500)


class PairIn(Wire):
    other_id: int
    same: bool
