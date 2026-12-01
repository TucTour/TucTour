import re
from datetime import date
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints, field_validator, model_validator

from app.core.cidades import CIDADE_SLUGS

Nome = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]


def normalizar_whatsapp(value: str) -> str:
    digits = re.sub(r"\D", "", value)
    if 10 <= len(digits) <= 11:
        return f"55{digits}"
    if 12 <= len(digits) <= 13 and digits.startswith("55"):
        return digits
    raise ValueError("WhatsApp inválido: informe DDD e número")


class LeadIn(BaseModel):
    nome: Nome
    whatsapp: str
    lgpd_opt_in: bool
    cidade_slug: str
    data_checkin: date | None = None
    data_checkout: date | None = None
    score_medio: int = Field(default=0, ge=0, le=100)
    origem_aeroporto: str | None = Field(default=None, max_length=16)
    viajantes: int = Field(default=2, ge=1, le=10)
    categoria_hotel: str = Field(default="padrao", max_length=24)
    website: str = ""  # honeypot: humans never see or fill it

    @field_validator("whatsapp")
    @classmethod
    def normalize_whatsapp(cls, value: str) -> str:
        return normalizar_whatsapp(value)

    @field_validator("lgpd_opt_in")
    @classmethod
    def must_consent(cls, value: bool) -> bool:
        if not value:
            raise ValueError("Consentimento LGPD obrigatório")
        return value

    @field_validator("cidade_slug")
    @classmethod
    def known_city(cls, value: str) -> str:
        if value not in CIDADE_SLUGS:
            raise ValueError("Destino desconhecido")
        return value

    @model_validator(mode="after")
    def checkout_after_checkin(self) -> "LeadIn":
        if self.data_checkin and self.data_checkout and self.data_checkout < self.data_checkin:
            raise ValueError("Check-out antes do check-in")
        return self


class LeadOut(BaseModel):
    ok: bool = True
    id: str
