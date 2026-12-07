import uuid

from fastapi import APIRouter, Depends, HTTPException, Request

from app.core.config import settings
from app.core.logging import get_logger
from app.core.ratelimit import RateLimiter, client_ip
from app.schemas.lead import LeadIn, LeadOut
from app.services.db import DatabaseError
from app.services.leads import salvar_lead

router = APIRouter()
log = get_logger("leads")
MAX_BODY_BYTES = 8 * 1024  # enforced by BodyLimitMiddleware (see main.py)
limiter = RateLimiter(settings.leads_per_minute, name="leads", redis_url=settings.redis_url)


def rate_limit(request: Request) -> None:
    if not limiter.allow(client_ip(request)):
        raise HTTPException(429, "Muitas tentativas. Tente de novo em instantes.")


@router.post("", response_model=LeadOut, dependencies=[Depends(rate_limit)])
def post_lead(lead: LeadIn) -> LeadOut:
    if lead.website:  # honeypot hit: pretend success, store nothing
        return LeadOut(id=str(uuid.uuid4()))
    try:
        lead_id = salvar_lead(lead)
    except DatabaseError:
        log.exception("lead insert failed", extra={"ctx": {"cidade_slug": lead.cidade_slug}})
        raise HTTPException(503, "Não foi possível salvar agora. Tente novamente.") from None
    return LeadOut(id=str(lead_id))
