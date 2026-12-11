import uuid
from datetime import datetime

from pydantic import AwareDatetime, BaseModel

from app.schemas.destination import DestinationOut, Wire


class AdminOut(BaseModel):
    id: uuid.UUID


class AdminDestinationSummary(Wire):
    id: str
    name: str
    uf: str
    published: bool
    updated_at: datetime


class AdminDestination(Wire):
    destination: DestinationOut
    published: bool
    ever_published: bool  # such a destination can only be unpublished
    # Sent back on every write: a write over a newer version is refused.
    updated_at: AwareDatetime


class DestinationIn(DestinationOut):
    """What the admin sends; its own name keeps the public schema of DestinationOut unchanged."""


class Version(Wire):
    updated_at: AwareDatetime


class DestinationUpdate(Version):
    destination: DestinationIn
