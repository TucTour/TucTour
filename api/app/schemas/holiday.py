from datetime import date

from pydantic import BaseModel


class HolidayOut(BaseModel):
    name: str
    date: date
