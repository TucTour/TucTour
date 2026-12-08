from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from app.core.config import settings
from app.recommend import products as engine
from app.schemas.product import ProductsOut
from app.services import destinations

router = APIRouter()


@router.get("", response_model=ProductsOut)
def list_products(
    destination: str,
    month: Annotated[int, Query(ge=0, le=11)],  # 0 = January
) -> ProductsOut:
    found = destinations.destination(destination)
    if found is None:
        raise HTTPException(404, "Destino desconhecido")
    return engine.products(
        found,
        month,
        tool=settings.afiliado_ml_tool.strip(),
        word=settings.afiliado_ml_word.strip(),
    )
