from pydantic import BaseModel


class FieldError(BaseModel):
    field: str
    message: str


class ErrorOut(BaseModel):
    code: str
    message: str
    requestId: str
    errors: list[FieldError] | None = None
