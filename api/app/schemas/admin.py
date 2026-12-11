import uuid

from pydantic import BaseModel


class AdminOut(BaseModel):
    id: uuid.UUID
