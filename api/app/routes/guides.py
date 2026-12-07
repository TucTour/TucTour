import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.core.auth import User, require_role
from app.core.logging import get_logger
from app.schemas.guide import GuideOut
from app.services.db import DatabaseError
from app.services.guides import load_guide

router = APIRouter()
log = get_logger("guides")
GuideUser = Annotated[User, Depends(require_role("guia", "admin"))]


@router.get("/{guide_id}", response_model=GuideOut)
def get_guide(guide_id: uuid.UUID, user: GuideUser) -> GuideOut:
    try:
        guide = load_guide(guide_id, user)
    except DatabaseError:
        log.exception("guide read failed")
        raise HTTPException(503, "Não foi possível carregar agora.") from None
    if guide is None:
        # Same answer for "not yours" and "does not exist": ids cannot be probed.
        raise HTTPException(403, "Sem permissão.")
    return guide
