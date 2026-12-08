from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from app.recommend import budgets as engine
from app.schemas.budget import BudgetOut, Comfort
from app.services import destinations

router = APIRouter()


# ponytail: no rate limit: cheap, pure and bounded by the query parameters.
@router.get("", response_model=BudgetOut)
def get_budget(
    destination: str,
    origin: str,
    days: Annotated[int, Query(ge=1, le=60)],
    people: Annotated[int, Query(ge=1, le=20)],
    comfort: Comfort,
    budget: Annotated[int, Query(ge=1, le=1_000_000)],  # reais per person
) -> BudgetOut:
    found = destinations.destination(destination)
    if found is None:
        raise HTTPException(404, "Destino desconhecido")
    start = next((o for o in destinations.origins() if o.id == origin), None)
    if start is None:
        raise HTTPException(422, "Cidade de saída desconhecida")
    return engine.budget(
        found, start, days=days, people=people, comfort=comfort, budget_each=budget
    )
