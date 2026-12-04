import uuid
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EventName = Literal[
    "descoberta_iniciada",
    "recomendacao_exibida",
    "destino_aberto",
    "quero_ir",
    "ja_conhecia",
    "uso_catalogo",
    "clique_afiliado",
    "preferencia",
]
EventValue = Literal["sim", "nao", "tuc", "catalogo"]

ALLOWED_VALUES: dict[str, tuple[str, ...]] = {
    "ja_conhecia": ("sim", "nao"),
    "preferencia": ("tuc", "catalogo"),
}
NEEDS_DESTINATION = {"destino_aberto", "quero_ir", "ja_conhecia", "clique_afiliado"}


class EventIn(BaseModel):
    model_config = ConfigDict(extra="forbid")  # nothing personal can ride along

    sessao: uuid.UUID
    nome: EventName
    destino: str | None = Field(default=None, pattern=r"^[a-z0-9-]{1,60}$")
    valor: EventValue | None = None

    @model_validator(mode="after")
    def fields_match_the_event(self) -> "EventIn":
        allowed = ALLOWED_VALUES.get(self.nome)
        if allowed is None and self.valor is not None:
            raise ValueError("Este evento não tem valor")
        if allowed is not None and self.valor not in allowed:
            raise ValueError(f"Valor deve ser um de: {', '.join(allowed)}")
        if self.nome in NEEDS_DESTINATION and self.destino is None:
            raise ValueError("Informe o destino")
        return self
