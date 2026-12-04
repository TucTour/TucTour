import uuid

from pydantic import BaseModel


class GuideOut(BaseModel):
    id: uuid.UUID
    handle: str
    nome: str
    whatsapp: str | None
    publicado: bool
