"""Orders places by what can be checked, and says what it does not know.

Hard filters (a place is out): not published, beyond the radius, not of an asked category.

Weighted criteria, each scoring 0-100 or unknown. A criterion only counts when it applies to the
request; distance and confidence always apply.

| criterion  | applies when        | evidence                                   |
|------------|---------------------|--------------------------------------------|
| preference | category or vibe    | the place category                         |
| distance   | always              | straight line, relative to the radius      |
| cost       | price asked         | `fee` tag ("yes" says nothing about cheap) |
| access     | accessibility asked | `wheelchair` tag                           |
| children   | children going      | none yet                                   |
| season     | date or month asked | none yet (#132)                            |
| duration   | time asked          | none yet (#132)                            |
| confidence | always              | curator's 0-100                            |

An unknown criterion leaves the score and lowers the coverage (known weight / applicable weight).
Under MIN_COVERAGE there is no score at all. Nothing commercial is ever an input (REQ-5).
"""

from collections.abc import Iterable, Mapping
from dataclasses import dataclass, field

from app.schemas.preferences import Preferences

WEIGHTS = {
    "preference": 4.0,
    "distance": 3.0,
    "access": 3.0,
    "cost": 2.0,
    "children": 2.0,
    "season": 2.0,
    "duration": 1.0,
    "confidence": 1.0,
}
MIN_COVERAGE = 0.6
NOT_ENOUGH = "Não sei o bastante para recomendar: faltam dados sobre o que você pediu."

CATEGORY_NAMES = {
    "waterfall": "cachoeira",
    "beach": "praia",
    "nature_reserve": "reserva natural",
    "park": "parque",
    "square": "praça",
    "viewpoint": "mirante",
    "museum": "museu",
    "heritage": "patrimônio histórico",
    "attraction": "atração",
    "restaurant": "restaurante",
    "trail": "trilha",
}
# Only vibes a category can prove. "romance" or "descanso" would be our opinion, so stay unknown.
VIBE_CATEGORIES = {
    "praia": {"beach"},
    "natureza": {"waterfall", "trail", "park", "nature_reserve"},
    "aventura": {"waterfall", "trail"},
    "cultura": {"museum", "heritage"},
    "gastronomia": {"restaurant"},
}
ACCESS = {
    "yes": (100, "Acessível para cadeira de rodas"),
    "limited": (50, "Acesso limitado para cadeira de rodas"),
    "no": (0, "Sem acesso para cadeira de rodas"),
}


@dataclass(frozen=True)
class Candidate:
    id: int
    category: str
    distance_km: float
    published: bool
    attributes: Mapping[str, str] = field(default_factory=dict)
    confidence: int | None = None


@dataclass(frozen=True)
class Criterion:
    key: str
    weight: float
    score: int | None  # None: we do not know
    note: str


@dataclass(frozen=True)
class Ranked:
    candidate: Candidate
    score: int | None  # None: too little is known to score it
    coverage: float
    unmet: bool  # something asked for is known to be missing
    unconfirmed: bool  # price or access asked and we do not know
    criteria: tuple[Criterion, ...]


@dataclass(frozen=True)
class Ranking:
    items: tuple[Ranked, ...]
    message: str | None  # set when no place could be recommended with confidence


def criterion(key: str, score: int | None, note: str) -> Criterion:
    return Criterion(key, WEIGHTS[key], score, note)


def preference(place: Candidate, wanted: Preferences) -> Criterion | None:
    name = CATEGORY_NAMES.get(place.category, place.category)
    if wanted.categories:  # already a hard filter, so what is left matches
        return criterion("preference", 100, f"É {name}, como você pediu")
    if not wanted.vibes:
        return None
    provable = [vibe for vibe in wanted.vibes if vibe in VIBE_CATEGORIES]
    if not provable:
        return criterion("preference", None, "Não sei se combina com o clima que você quer")
    hits = [vibe for vibe in provable if place.category in VIBE_CATEGORIES[vibe]]
    if hits:
        return criterion("preference", 100, f"É {name}, bom para {' e '.join(hits)}")
    return criterion("preference", 0, f"É {name}, fora do que você procura")


def distance(place: Candidate, radius_km: float) -> Criterion:
    score = round(100 * max(0.0, 1 - place.distance_km / radius_km))
    km = f"{place.distance_km:.1f}".replace(".", ",")
    return criterion("distance", score, f"{km} km em linha reta")


def cost(place: Candidate, wanted: Preferences) -> Criterion | None:
    if not wanted.price:
        return None
    fee = place.attributes.get("fee")
    if fee == "no":
        return criterion("cost", 100, "Entrada gratuita")
    if fee == "yes" and wanted.price == "free":
        return criterion("cost", 0, "Cobra entrada")
    note = "Cobra entrada, mas não sei quanto" if fee == "yes" else "Não sei quanto custa"
    return criterion("cost", None, note)


def access(place: Candidate, wanted: Preferences) -> Criterion | None:
    if not wanted.accessible:
        return None
    score, note = ACCESS.get(
        place.attributes.get("wheelchair", ""), (None, "Não sei se é acessível")
    )
    return criterion("access", score, note)


def confidence(place: Candidate) -> Criterion:
    if place.confidence is None:
        return criterion("confidence", None, "Dados ainda sem conferência")
    return criterion("confidence", place.confidence, f"Confiança nos dados: {place.confidence}/100")


def evaluate(place: Candidate, wanted: Preferences, radius_km: float) -> Ranked:
    found = [
        preference(place, wanted),
        distance(place, radius_km),
        cost(place, wanted),
        access(place, wanted),
        criterion("children", None, "Não sei se é bom com crianças") if wanted.children else None,
        criterion("season", None, "Não sei como é nessa data")
        if wanted.when or wanted.month is not None
        else None,
        criterion("duration", None, "Não sei quanto tempo leva") if wanted.hours else None,
        confidence(place),
    ]
    criteria = tuple(item for item in found if item)
    known = [(item.weight, item.score) for item in criteria if item.score is not None]
    known_weight = sum(weight for weight, _ in known)
    coverage = known_weight / sum(item.weight for item in criteria)
    score = None
    if coverage >= MIN_COVERAGE:
        score = round(sum(weight * value for weight, value in known) / known_weight)
    unmet = any(i.score == 0 and i.key in ("preference", "cost", "access") for i in criteria)
    unconfirmed = any(i.score is None and i.key in ("cost", "access") for i in criteria)
    return Ranked(place, score, round(coverage, 2), unmet, unconfirmed, criteria)


def eligible(place: Candidate, wanted: Preferences, radius_km: float) -> bool:
    return (
        place.published
        and place.distance_km <= radius_km
        and (not wanted.categories or place.category in wanted.categories)
    )


def rank(places: Iterable[Candidate], wanted: Preferences, radius_km: float) -> Ranking:
    """Confirmed before unknown, known failures last; ties fall to distance and id (stable)."""
    ranked = [evaluate(p, wanted, radius_km) for p in places if eligible(p, wanted, radius_km)]
    ranked.sort(
        key=lambda r: (
            r.unmet,
            r.score is None,
            r.unconfirmed,
            -(r.score or 0),
            -r.coverage,
            r.candidate.distance_km,
            r.candidate.id,
        )
    )
    sure = any(r.score is not None and not (r.unmet or r.unconfirmed) for r in ranked)
    return Ranking(tuple(ranked), None if sure or not ranked else NOT_ENOUGH)
