import psycopg
from fastapi import APIRouter, Depends, HTTPException, Request

from app.core.config import settings
from app.core.logging import get_logger
from app.core.ratelimit import RateLimiter, client_ip
from app.schemas.event import EventIn

router = APIRouter(prefix="/v1")
log = get_logger("events")
MAX_BODY_BYTES = 1024  # enforced by BodyLimitMiddleware (see main.py)
limiter = RateLimiter(settings.events_per_minute, name="events", redis_url=settings.redis_url)


def save_event(event: EventIn) -> None:
    with psycopg.connect(settings.database_url, connect_timeout=5) as conn:
        conn.execute(
            "INSERT INTO eventos (sessao, nome, destino, valor) VALUES (%s, %s, %s, %s)",
            (event.sessao, event.nome, event.destino, event.valor),
        )


def rate_limit(request: Request) -> None:
    if not limiter.allow(client_ip(request)):
        raise HTTPException(429, "Muitas tentativas. Tente de novo em instantes.")


@router.post("/events", status_code=204, dependencies=[Depends(rate_limit)])
def post_event(event: EventIn) -> None:
    try:
        save_event(event)
    except psycopg.Error:
        log.exception("event insert failed", extra={"ctx": {"nome": event.nome}})
        raise HTTPException(503, "Não foi possível registrar.") from None
