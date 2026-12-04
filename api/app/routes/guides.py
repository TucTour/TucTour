import uuid
from typing import Annotated

import psycopg
from fastapi import APIRouter, Depends, HTTPException
from psycopg.rows import class_row

from app.core.auth import User, require_role
from app.core.config import settings
from app.core.logging import get_logger
from app.schemas.guide import GuideOut

router = APIRouter(prefix="/v1/guias")
log = get_logger("guides")
GuideUser = Annotated[User, Depends(require_role("guia", "admin"))]


def load_guide(guide_id: uuid.UUID, user: User) -> GuideOut | None:
    """The guide's private profile, or None when it is not this user's to read."""
    with psycopg.connect(settings.database_url, connect_timeout=5) as conn, conn.transaction():
        # Guides read as the `authenticated` role, so RLS is a second wall behind the WHERE.
        if user.role != "admin":
            conn.execute("SET LOCAL ROLE authenticated")
            conn.execute("SELECT set_config('request.jwt.claim.sub', %s, true)", (str(user.id),))
        with conn.cursor(row_factory=class_row(GuideOut)) as cursor:
            cursor.execute(
                "SELECT id, handle, nome, whatsapp, publicado FROM guias "
                "WHERE id = %s AND (user_id = %s OR %s)",
                (guide_id, user.id, user.role == "admin"),
            )
            return cursor.fetchone()


@router.get("/{guide_id}", response_model=GuideOut)
def get_guide(guide_id: uuid.UUID, user: GuideUser) -> GuideOut:
    try:
        guide = load_guide(guide_id, user)
    except psycopg.Error:
        log.exception("guide read failed")
        raise HTTPException(503, "Não foi possível carregar agora.") from None
    if guide is None:
        # Same answer for "not yours" and "does not exist": ids cannot be probed.
        raise HTTPException(403, "Sem permissão.")
    return guide
