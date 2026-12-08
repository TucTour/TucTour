from fastapi import APIRouter, Depends, HTTPException, Request

from app.core.config import settings
from app.core.ratelimit import RateLimiter, client_ip
from app.recommend.conversation import Talk
from app.schemas.conversation import ReplyIn, ReplyOut
from app.services import destinations

router = APIRouter()
MAX_BODY_BYTES = 4 * 1024  # enforced by BodyLimitMiddleware (see main.py)
limiter = RateLimiter(
    settings.conversations_per_minute, name="conversations", redis_url=settings.redis_url
)


def rate_limit(request: Request) -> None:
    if not limiter.allow(client_ip(request)):
        raise HTTPException(429, "Muitas mensagens. Espere um instante.")


# The traveller's text is never logged or stored, and no model reads it.
@router.post(
    "/replies",
    response_model=ReplyOut,
    response_model_exclude_none=True,
    dependencies=[Depends(rate_limit)],
)
def create_reply(body: ReplyIn) -> ReplyOut:
    origins = {o.id: o for o in destinations.origins()}
    if body.context.prefs.origin not in origins:
        raise HTTPException(422, "Cidade de saída desconhecida")
    talk = Talk(
        body.context,
        {d.id: d for d in destinations.destinations()},
        origins,
        destinations.worlds(),
    )
    if body.text is not None:
        return talk.say(body.text)
    assert body.about is not None  # the schema requires one of the two
    if body.about.destination not in talk.worlds:
        raise HTTPException(404, "Destino desconhecido")
    return talk.ask_about(body.about.destination, body.about.scene)
