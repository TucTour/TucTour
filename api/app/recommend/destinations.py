"""Scores, filters and orders destinations for a traveller's preferences. Pure: no I/O.

Eight weighted criteria, each 0-100. A criterion the traveller did not ask for (climate,
experience) has weight 0: it is explained but never scored. Cost is a straight-line
estimate, not a fare.

This began as a port of the web's former engine (`lib/tuc/engine.ts`, `facts.ts`). The golden file
`tests/data/ranking_golden.json` was first written by that code and is regenerated from this one
when a rule changes on purpose (see `docs/adr/0006-recalibracao-da-nota.md`).
"""

import math
import unicodedata
from collections.abc import Mapping, Sequence
from dataclasses import dataclass

from app.recommend.seasons import PEAK_POINTS, crowding_points, pressure
from app.schemas.destination import DestinationOut, OriginOut, Profile
from app.schemas.ranking import CriterionOut, PrefsIn, RankingIn

MONTHS = [
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
]  # fmt: skip
PROFILES = {
    "casal": "Casal",
    "familia": "Família com crianças",
    "amigos": "Amigos",
    "solo": "Só eu",
}
VIBES = {
    "praia": "Praia",
    "natureza": "Natureza",
    "serra": "Serra e friozinho",
    "romance": "Romance",
    "descanso": "Descanso",
    "aventura": "Aventura",
    "cultura": "História e cultura",
    "gastronomia": "Boa mesa",
}
CLIMATE_RANGE = {"calor": (23, 40), "ameno": (17, 23), "frio": (0, 17)}
FIT_NOTES = ["Pouco indicado", "Funciona bem", "Excelente"]


class UnknownOrigin(Exception):
    pass


@dataclass(frozen=True)
class Match:
    destination: DestinationOut
    score: int
    cost: int
    criteria: list[CriterionOut]

    @property
    def headline(self) -> str:
        """The strongest reasons for the position, in one line."""
        good = [c for c in self.criteria if c.weight > 0 and c.score >= 75]
        good.sort(key=lambda c: -c.weight)  # stable, like the web's sort
        return " · ".join(c.note for c in good[:2]) if good else self.destination.tagline


def js_round(value: float) -> int:
    """Math.round: halves go up. Python's round() sends them to the even number."""
    return math.floor(value + 0.5)


def clamp(value: float) -> int:
    return max(0, min(100, js_round(value)))


def brl(value: float) -> str:
    return f"R$ {js_round(value):,}".replace(",", ".")


def thousands(value: int) -> str:
    return f"{value:,}".replace(",", ".")


def distance_km(d: DestinationOut, origin: OriginOut) -> int:
    rad = math.pi / 180
    a = (
        math.sin((d.lat - origin.lat) * rad / 2) ** 2
        + math.cos(origin.lat * rad)
        * math.cos(d.lat * rad)
        * math.sin((d.lng - origin.lng) * rad / 2) ** 2
    )
    return js_round(12742 * math.asin(math.sqrt(a)))


SAME_CITY_KM = 10  # a destination this close to the origin is the origin: not a trip


def is_home(d: DestinationOut, origin: OriginOut) -> bool:
    return distance_km(d, origin) <= SAME_CITY_KM


def trip_cost(d: DestinationOut, origin: OriginOut, days: int) -> int:
    km = distance_km(d, origin)
    transport = js_round(km * 0.55) if km < 600 else js_round(450 + km * 0.45)
    return transport + d.daily * days


CHILD_SHARE = 0.6  # ponytail: one flat share of an adult's cost; per-age fares if it matters


def profile_of(p: PrefsIn) -> Profile:
    """The suitability profile: the one asked for, or derived from who travels."""
    g = p.group
    if g is None:
        return p.profile
    if g.children:
        return "familia"
    if g.adults + g.teens == 1:
        return "solo"
    return "casal" if g.adults == 2 and not g.teens else "amigos"


def group_weight(p: PrefsIn) -> float:
    """How many full fares the traveller pays for: 1 without a group."""
    g = p.group
    return 1 if g is None else g.adults + g.teens + g.children * CHILD_SHARE


def group_cost(d: DestinationOut, origin: OriginOut, p: PrefsIn) -> int:
    """Per person, or the whole group's cost when `group` is given (budget is then the total)."""
    cost = trip_cost(d, origin, p.days)
    return js_round(cost * group_weight(p))


# How far over the budget, as a share of it (ADR 0006, step 6). Hypotheses, calibrated by #240/#241.
OVER_TOLERANCE = 0.15  # a stretch the traveller may well accept
OVER_UNVIABLE = 0.50  # past this the trip is out of the budget
UNVIABLE_FROM = 0.35  # where the whole grade starts to drop, so there is no step at the edge
UNVIABLE_FACTOR = 0.7  # what is left of the grade of an unviable trip


def budget_score(cost: int, budget: int) -> float:
    """65-100 when it fits, then gently down to 55 at the tolerance, then fast to 0."""
    over = (cost - budget) / budget
    if over <= 0:
        return 65 + 35 * -over
    if over <= OVER_TOLERANCE:
        return 65 - 10 * over / OVER_TOLERANCE
    return max(0.0, 55 * (OVER_UNVIABLE - over) / (OVER_UNVIABLE - OVER_TOLERANCE))


def viability(cost: int, budget: int) -> float:
    """Multiplies the grade: one criterion out of seven cannot sink a trip nobody can pay for."""
    over = (cost - budget) / budget
    ramp = clamp(100 * (over - UNVIABLE_FROM) / (OVER_UNVIABLE - UNVIABLE_FROM)) / 100
    return 1 - (1 - UNVIABLE_FACTOR) * ramp


# The average lets other criteria make up for the opposite of the asked climate (ADR 0008).
CLIMATE_FLOOR = 60  # an asked Clima graded under this starts to cost the whole grade
CLIMATE_FACTOR = 0.7  # what is left of the grade when Clima is zero


def climate_factor(listed: list[CriterionOut]) -> float:
    """Multiplies the grade; 1 when no climate was asked or it is close enough."""
    asked = next((c for c in listed if c.key == "clima" and c.weight), None)
    if asked is None or asked.score >= CLIMATE_FLOOR:
        return 1.0
    return CLIMATE_FACTOR + (1 - CLIMATE_FACTOR) * asked.score / CLIMATE_FLOOR


def budget_note(cost: int, budget: int) -> str:
    over = cost - budget
    if over <= 0:
        return f"Cabe com {brl(-over)} de folga"
    if over <= budget * OVER_TOLERANCE:
        return f"Passa um pouco: {brl(over)} acima do que você quer gastar"
    if over <= budget * OVER_UNVIABLE:
        return f"Passa {brl(over)} do que você quer gastar"
    return f"Fora do orçamento: passa {brl(over)}"


# Hypotheses (ADR 0006, step 8). Reanalysis drizzles, so a rain day is one with 5 mm or more.
FREE_RAIN_DAYS = 5  # a month with up to this many costs nothing
ALL_RAIN_DAYS = 20  # from here the days score is zero
MUGGY_DEW_POINT = 20.0  # °C; above it the air feels heavy
MUGGY_POINTS = 3  # per degree of dew point above that
MUGGY_CAP = 15


def rain_score(mm: int, days: float | None) -> float:
    """Volume, and half and half with how many days it takes up when that is known."""
    volume = max(0.0, min(100.0, 100 - (mm - 100) / 2))
    if days is None:
        return volume
    spread = 100 * (ALL_RAIN_DAYS - days) / (ALL_RAIN_DAYS - FREE_RAIN_DAYS)
    return (volume + max(0.0, min(100.0, spread))) / 2


def muggy_points(dew_point: float | None) -> float:
    if dew_point is None:
        return 0
    return min(MUGGY_CAP, max(0.0, (dew_point - MUGGY_DEW_POINT) * MUGGY_POINTS))


def criteria(d: DestinationOut, origin: OriginOut, p: PrefsIn) -> list[CriterionOut]:
    cost = group_cost(d, origin, p)
    km = distance_km(d, origin)
    temp = d.temps[p.month]
    rain = d.rain[p.month]
    days = d.rain_days[p.month] if d.rain_days else None
    month = MONTHS[p.month]
    out: list[CriterionOut] = []

    def add(
        key: str, label: str, weight: float, score: float, note: str, season: object = None
    ) -> None:
        out.append(
            CriterionOut.model_validate(
                {
                    "key": key,
                    "label": label,
                    "weight": weight,
                    "score": clamp(score),
                    "note": note,
                    "season": season,
                }
            )
        )

    add("orcamento", "Orçamento", 3, budget_score(cost, p.budget), budget_note(cost, p.budget))

    best = p.month in d.best_months
    near = any(abs(m - p.month) in (1, 11) for m in d.best_months)
    if best:
        note = f"{month} é uma das melhores épocas"
    elif rain > 200:
        note = f"{month} costuma ser bem chuvoso"
    elif near:
        note = f"{month} fica na beirada da melhor época"
    else:
        note = f"{month} não é a época mais forte"
    crowd, why = pressure(p.month)
    if crowd:
        note += f", mas costuma estar mais cheio ({why})"
    own = crowding_points(d.crowding, p.month)
    if own:
        note += "; o aeroporto fica mais cheio que a média"
    condition = 100 if best else 70 if near else 40
    add(
        "epoca", "Época", 2, condition - crowd - (own or 0), note,
        {"condition": condition, "calendar": crowd, "crowding": own},
    )  # fmt: skip

    # Rain is its own criterion: full marks up to 100 mm, zero from 300 mm, no step in between.
    add(
        "chuva", "Chuva", 1.5, rain_score(rain, days),
        f"{rain} mm em {month}: "
        + ("pouca chuva" if rain < 120 else "chuva média" if rain < 180 else "muita chuva")
        + (f", cerca de {js_round(days)} dias com chuva forte" if days is not None else ""),
    )  # fmt: skip

    if p.climate == "qualquer":
        add("clima", "Clima", 0, 0, f"Média de {temp} °C; você não pediu um clima")
    else:
        low, high = CLIMATE_RANGE[p.climate]
        gap = low - temp if temp < low else temp - high if temp > high else 0
        muggy = muggy_points(d.dew_point[p.month] if d.dew_point else None)
        add(
            "clima", "Clima", 2, 100 - gap * 14 - muggy,
            (
                f"Média de {temp} °C, como você pediu"
                if gap == 0
                else f"Média de {temp} °C, fora do que você pediu"
            )
            + (", mas o ar é abafado" if muggy else ""),
        )  # fmt: skip

    short = d.min_days - p.days
    add(
        "duracao", "Duração", 1, 100 if short <= 0 else 100 - short * 30,
        f"{p.days} dias rendem bem aqui" if short <= 0 else f"Peça pelo menos {d.min_days} dias",
    )  # fmt: skip

    add(
        "distancia", "Distância", 6 if p.nearby else 2.5, 100 - km / 12,
        f"{thousands(km)} km de {origin.name}",
    )  # fmt: skip

    total = sum(d.vibes.get(v, 0) for v in p.vibes)
    hits = [VIBES[v].lower() for v in p.vibes if d.vibes.get(v, 0) >= 2]
    if not p.vibes:
        note = "Você não escolheu um tipo de experiência"
    elif hits:
        note = f"Forte em {' e '.join(hits)}"
    else:
        note = "Não é o ponto forte daqui"
    add(
        "experiencia", "Experiência", 4 if p.vibes else 0,
        (total / (len(p.vibes) * 3)) * 100 if p.vibes else 0, note,
    )  # fmt: skip

    profile = profile_of(p)
    level = d.fit[profile]
    add(
        "perfil", "Perfil", 1.5, level / 3 * 100,
        f"{FIT_NOTES[level - 1]} para {PROFILES[profile].lower()}",
    )  # fmt: skip
    return out


def evaluate(d: DestinationOut, origin: OriginOut, p: PrefsIn) -> Match:
    listed = criteria(d, origin, p)
    weight = 0.0
    weighted = 0.0
    for c in listed:  # a plain loop: sum() adds floats more exactly than the web does
        weight += c.weight
        weighted += c.score * c.weight
    score = weighted / weight
    if p.novelty:
        score += 4 if d.hidden else -6
    cost = group_cost(d, origin, p)
    return Match(d, clamp(score * viability(cost, p.budget) * climate_factor(listed)), cost, listed)


def _plain(text: str) -> str:
    # ponytail: accent-blind comparison, like pt-BR collation for names; no ICU needed.
    return "".join(
        c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c)
    ).casefold()


def _shares_strong_vibe(a: DestinationOut, b: DestinationOut) -> bool:
    return any(a.vibes.get(v, 0) >= 2 for v in b.vibes)


def run(
    destinations: Sequence[DestinationOut], origins: Mapping[str, OriginOut], query: RankingIn
) -> list[Match]:
    """Evaluate, order by grade, filter, then order as asked.

    The sort is stable, so ties keep the grade order.
    """
    p = query.prefs
    origin = origins.get(p.origin)
    if origin is None:
        raise UnknownOrigin(p.origin)
    anchor = next((d for d in destinations if d.id == query.similar_to), None)
    pool = [
        d
        for d in destinations
        if (query.ids is None or d.id in query.ids)
        and d.id not in query.exclude
        and (query.ids is not None or not is_home(d, origin))  # asking for one by id still works
        and (anchor is None or (d.id != anchor.id and _shares_strong_vibe(anchor, d)))
    ]
    matches = sorted((evaluate(d, origin, p) for d in pool), key=lambda m: (-m.score, m.cost))
    matches = [
        m
        for m in matches
        if (query.region is None or m.destination.region == query.region)
        and (
            not query.match_vibes
            or not p.vibes
            or any(m.destination.vibes.get(v, 0) >= 2 for v in p.vibes)
        )
        and (not query.only_fits or m.cost <= p.budget)
    ]
    if query.sort == "custo":
        matches.sort(key=lambda m: m.cost)
    elif query.sort == "nome":
        matches.sort(key=lambda m: _plain(m.destination.name))
    return matches[: query.limit]


def peak_of(by_month: Sequence[int], month: int) -> tuple[str, int | None]:
    """(reason, calmer month that scores higher) when `month` is a peak, else ("", None)."""
    points, why = pressure(month)
    if points < PEAK_POINTS:
        return "", None
    calmer = [
        m for m in range(12) if pressure(m)[0] < PEAK_POINTS and by_month[m] > by_month[month]
    ]
    return why, max(calmer, key=lambda m: (by_month[m], -m), default=None)


def score_by_month(d: DestinationOut, origin: OriginOut, p: PrefsIn) -> list[int]:
    return [evaluate(d, origin, p.model_copy(update={"month": m})).score for m in range(12)]
