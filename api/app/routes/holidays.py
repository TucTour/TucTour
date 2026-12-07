from datetime import date
from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas.holiday import HolidayOut
from app.services import holidays

router = APIRouter()


@router.get("/next", response_model=HolidayOut)
def get_next_holiday(on: Annotated[date | None, Query(alias="date")] = None) -> HolidayOut:
    """The next holiday worth planning a trip around, as of `date` (default: today)."""
    return holidays.next_holiday(on or date.today())
