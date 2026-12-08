from typing import Annotated, Literal, Self

from pydantic import BaseModel, Field, StringConstraints, model_validator

from app.schemas.destination import Wire
from app.schemas.ranking import PrefsIn

Interest = Literal[
    "agua", "cachoeira", "trilha", "praia", "frio", "comida", "cultura", "bichos"
]  # fmt: skip
Mood = Literal["greet", "ask", "reveal", "think"]
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=300)]


class WorldScene(Wire):
    id: str
    title: str
    tuc: str
    price: str | None
    duration: str | None
    interests: list[Interest]


class World(Wire):
    """The part of a city's immersive content the conversation speaks about."""

    id: str
    arrival_line: str
    scenes: list[WorldScene]


class Context(BaseModel):
    """What Tuc remembers between turns. The client keeps it; the server holds no session."""

    prefs: PrefsIn
    interests: list[Interest] = Field(default_factory=list, max_length=8)
    current: str | None = None  # destination being talked about
    seen: list[str] = Field(default_factory=list, max_length=60)


class About(BaseModel):
    destination: str
    scene: str | None = None


class ReplyIn(BaseModel):
    context: Context
    # Exactly one: what was typed, or the place the traveller tapped "ask about this" on.
    text: Text | None = None
    about: About | None = None

    @model_validator(mode="after")
    def _one_of(self) -> Self:
        if (self.text is None) == (self.about is None):
            raise ValueError("Envie uma mensagem ou um lugar, não os dois.")
        return self


class Item(BaseModel):
    id: str
    note: str


class Reveal(BaseModel):
    kind: Literal["reveal"] = "reveal"
    id: str
    reasons: list[str]


class Choices(BaseModel):
    kind: Literal["choices"] = "choices"
    items: list[Item]


class Photos(BaseModel):
    kind: Literal["photos"] = "photos"
    id: str
    scenes: list[str]


class Compare(BaseModel):
    kind: Literal["compare"] = "compare"
    ids: list[str]


class Months(BaseModel):
    kind: Literal["months"] = "months"
    id: str


Block = Reveal | Choices | Photos | Compare | Months


class Message(BaseModel):
    text: str
    block: Block | None = None


class Open(BaseModel):
    id: str
    scene: str | None = None


class Chip(BaseModel):
    label: str
    say: str | None = None  # what gets said when tapped; defaults to the label
    open: Open | None = None  # opens the exploration instead of talking


class ReplyOut(BaseModel):
    context: Context
    messages: list[Message]  # only Tuc's new ones
    chips: list[Chip]
    mood: Mood
