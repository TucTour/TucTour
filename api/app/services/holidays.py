"""Brazilian long weekends, enough for the pilot's horizon.

ponytail: a hand-kept list; compute it (Easter rules) or use a table when the horizon grows.
"""

from datetime import date, timedelta

from app.schemas.holiday import HolidayOut

HOLIDAYS = [
    HolidayOut(name=name, date=date.fromisoformat(day))
    for day, name in [
        ("2026-12-25", "Natal"),
        ("2027-01-01", "Ano-Novo"),
        ("2027-02-09", "Carnaval"),
        ("2027-03-26", "Sexta-feira Santa"),
        ("2027-04-21", "Tiradentes"),
        ("2027-05-27", "Corpus Christi"),
        ("2027-09-07", "Independência"),
        ("2027-10-12", "Nossa Senhora Aparecida"),
        ("2027-11-02", "Finados"),
        ("2027-11-15", "Proclamação da República"),
        ("2027-12-25", "Natal"),
    ]
]
MIN_NOTICE = timedelta(days=14)  # closer than this is too late to organise a trip


def next_holiday(today: date) -> HolidayOut:
    """First holiday two weeks or more away; else the next at all; else the first listed."""
    soon = today + MIN_NOTICE
    return next(
        (h for h in HOLIDAYS if h.date >= soon),
        next((h for h in HOLIDAYS if h.date >= today), HOLIDAYS[0]),
    )
