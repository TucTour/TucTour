from fastapi import APIRouter, HTTPException

from app.recommend import destinations as engine
from app.schemas.ranking import MatchOut, PeakOut, RankingIn, RankingOut
from app.services import destinations

router = APIRouter()


# ponytail: no rate limit or body limit: it is cheap, pure and bounded by the schema.
@router.post("", response_model=RankingOut)
def create_ranking(query: RankingIn) -> RankingOut:
    catalog = destinations.destinations()
    origins = {o.id: o for o in destinations.origins()}
    if query.similar_to is not None and destinations.destination(query.similar_to) is None:
        raise HTTPException(404, "Destino desconhecido")
    try:
        matches = engine.run(catalog, origins, query)
    except engine.UnknownOrigin:
        raise HTTPException(422, "Cidade de saída desconhecida") from None
    origin = origins[query.prefs.origin]
    out: list[MatchOut] = []
    for m in matches:
        months = (
            engine.score_by_month(m.destination, origin, query.prefs) if query.with_months else None
        )
        peak = None
        if months is not None:
            why, better = engine.peak_of(months, query.prefs.month)
            if why:
                peak = PeakOut(
                    reason=why,
                    better_month=better,
                    better_score=None if better is None else months[better],
                )
        out.append(
            MatchOut(
                destination_id=m.destination.id,
                score=m.score,
                cost=m.cost,
                headline=m.headline,
                criteria=m.criteria,
                score_by_month=months,
                peak=peak,
            )
        )
    return RankingOut(matches=out)
