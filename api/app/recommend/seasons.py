"""How crowded a month is: school breaks and long weekends. Pure, by month (0 = January).

ponytail: the school breaks are the pattern most Brazilian states follow (summer from mid-December
to early February, winter in July). Each state and city sets its own calendar, so this is an
approximation until we read the state calendars. The holiday names per month repeat
`services/holidays.py` (a test keeps them equal; the engine may not import services).
Movable holidays (Carnaval, Easter, Corpus Christi) sit in the month of the 2027 list.
"""

SCHOOL_BREAKS = {
    0: "férias escolares de verão",
    6: "férias escolares de inverno",
    11: "férias escolares de fim de ano",
}
HOLIDAY_MONTHS = {
    0: ["Ano-Novo"],
    1: ["Carnaval"],
    2: ["Sexta-feira Santa"],
    3: ["Tiradentes"],
    4: ["Corpus Christi"],
    8: ["Independência"],
    9: ["Nossa Senhora Aparecida"],
    10: ["Finados", "Proclamação da República"],
    11: ["Natal"],
}
PEAK_POINTS = 10  # a month that takes this much or more off the season is a peak
SCHOOL_POINTS = 15
HOLIDAY_POINTS = {"Carnaval": 10}  # the busiest long weekend of the year
DEFAULT_HOLIDAY_POINTS = 5


CROWD_CAP = 10  # at most this many points for a full airport
CROWD_STEP = 3  # one point for each 3 of index above the average month


def crowding_points(index: list[int] | None, month: int) -> int | None:
    """Points for the destination's own demand; None when there is no reliable index.

    ponytail: linear above the average month, hypothesis; calibrate when #200/#129 bring more data.
    """
    if index is None:
        return None
    return min(CROWD_CAP, max(0, int((index[month] - 100) / CROWD_STEP + 0.5)))


def pressure(month: int) -> tuple[int, str]:
    """Points to take off the season score and why; (0, "") for a month with neither."""
    points = 0
    reasons: list[str] = []
    if month in SCHOOL_BREAKS:
        points += SCHOOL_POINTS
        reasons.append(SCHOOL_BREAKS[month])
    names = HOLIDAY_MONTHS.get(month, [])
    if names:
        points += max(HOLIDAY_POINTS.get(n, DEFAULT_HOLIDAY_POINTS) for n in names)
        reasons.append(" e ".join(names))
    return points, " e ".join(reasons)
