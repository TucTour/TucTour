"""Admin routes. The router requires the role, so a new route here is protected by default."""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.auth import User, require_role
from app.schemas.admin import AdminOut

require_admin = require_role("admin")
AdminUser = Annotated[User, Depends(require_admin)]
router = APIRouter(dependencies=[Depends(require_admin)])


@router.get("/me", response_model=AdminOut)
def get_me(user: AdminUser) -> AdminOut:
    return AdminOut(id=user.id)
