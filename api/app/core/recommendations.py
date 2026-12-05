"""Candidates from the database, order from app/recommend."""

from app.core import places
from app.recommend.ranking import VIBE_CATEGORIES, Candidate, rank
from app.schemas.place import ReasonOut, RecommendedOut, RecommendIn, RecommendOut

# ponytail: only the nearest CANDIDATES are ranked; a confirmed match farther than that is missed.
CANDIDATES = 300


def recommend(query: RecommendIn) -> RecommendOut:
    wanted = query.preferences
    # Fetch by what was asked: the nearest of everything would be mostly squares and restaurants.
    by_vibe = {c for vibe in wanted.vibes or [] for c in VIBE_CATEGORIES.get(vibe, set())}
    categories = [str(c) for c in wanted.categories or []] or sorted(str(c) for c in by_vibe)
    radius = wanted.radius_km or query.radius_km
    found = places.search(
        query.model_copy(
            update={"categories": categories or query.categories, "radius_km": radius, "offset": 0}
        ),
        limit=CANDIDATES,
    )
    by_id = {item.id: item for item in found.items}
    ranking = rank(
        (
            Candidate(i.id, i.category, i.distance_km, True, i.attributes, i.confidence)
            for i in found.items  # the query only returns published places
        ),
        wanted,
        radius,
    )
    return RecommendOut(
        items=[
            RecommendedOut(
                **by_id[r.candidate.id].model_dump(),
                score=r.score,
                coverage=r.coverage,
                reasons=[
                    ReasonOut(key=c.key, note=c.note, known=c.score is not None) for c in r.criteria
                ],
            )
            for r in ranking.items[query.offset : query.offset + query.limit]
        ],
        total=found.total,
        origin=found.origin,
        suggested_radius_km=found.suggested_radius_km,
        message=ranking.message,
    )
