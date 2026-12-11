"""Supabase JWT validation. The role comes from `app_metadata`, which users cannot edit."""

import uuid
from collections.abc import Callable
from dataclasses import dataclass, replace
from functools import lru_cache
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import settings
from app.core.logging import get_logger

log = get_logger("auth")
bearer = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class User:
    id: uuid.UUID
    role: str | None  # "guia", "admin" or nothing (signed in, not invited)
    name: str = "Equipe TucTour"  # shown as the reviewer of what an admin publishes


@lru_cache
def _jwks(supabase_url: str) -> jwt.PyJWKClient:
    return jwt.PyJWKClient(f"{supabase_url}/auth/v1/.well-known/jwks.json", timeout=5)


def decode(token: str) -> User:
    """Raises jwt.PyJWTError or ValueError for anything that is not a valid session token."""
    base = settings.supabase_url.rstrip("/")
    algorithm = jwt.get_unverified_header(token).get("alg")
    key: str | jwt.PyJWK
    # Each key type is tied to its own algorithms, so a token cannot pick how a key is used.
    if algorithm == "HS256" and settings.supabase_jwt_secret:
        key, algorithms = settings.supabase_jwt_secret, ["HS256"]
    elif algorithm in ("ES256", "RS256") and base:
        key, algorithms = _jwks(base).get_signing_key_from_jwt(token), ["ES256", "RS256"]
    else:
        raise jwt.InvalidAlgorithmError("algorithm not accepted")
    claims = jwt.decode(
        token,
        key,
        algorithms=algorithms,
        audience="authenticated",
        issuer=f"{base}/auth/v1" if base else None,
        options={"require": ["exp", "sub", "aud"]},
    )
    metadata = claims.get("app_metadata")
    role = metadata.get("role") if isinstance(metadata, dict) else None
    name = metadata.get("name") if isinstance(metadata, dict) else None
    user = User(uuid.UUID(claims["sub"]), role if isinstance(role, str) else None)
    return replace(user, name=name.strip()) if isinstance(name, str) and name.strip() else user


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> User:
    unauthorized = HTTPException(401, "Faça login para continuar.", {"WWW-Authenticate": "Bearer"})
    if credentials is None:
        raise unauthorized
    try:
        return decode(credentials.credentials)
    except jwt.PyJWKClientConnectionError:
        log.exception("jwks unavailable")
        raise HTTPException(503, "Não foi possível validar o login agora.") from None
    except (jwt.PyJWTError, ValueError):
        raise unauthorized from None


def require_role(*roles: str) -> Callable[[User], User]:
    def check(user: Annotated[User, Depends(current_user)]) -> User:
        if user.role not in roles:
            raise HTTPException(403, "Sem permissão.")
        return user

    return check
