import uuid

import psycopg
from fastapi import APIRouter, Depends, HTTPException, Request

from app.core.config import settings
from app.core.logging import get_logger
from app.core.ratelimit import RateLimiter, client_ip
from app.schemas.lead import LeadIn, LeadOut

router = APIRouter(prefix="/v1")
log = get_logger("leads")
MAX_BODY_BYTES = 8 * 1024  # enforced by BodyLimitMiddleware (see main.py)
limiter = RateLimiter(settings.leads_per_minute, name="leads", redis_url=settings.redis_url)


def salvar_lead(lead: LeadIn) -> uuid.UUID:
    # ponytail: one connection per request; add a pool if latency matters.
    with psycopg.connect(settings.database_url, connect_timeout=5) as conn, conn.transaction():
        row = conn.execute(
            "INSERT INTO leads (nome, whatsapp, cidade_slug, data_checkin, data_checkout, "
            "score_medio, origem_aeroporto, viajantes, categoria_hotel) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s) RETURNING id",
            (lead.nome, lead.whatsapp, lead.cidade_slug, lead.data_checkin, lead.data_checkout,
             lead.score_medio, lead.origem_aeroporto, lead.viajantes, lead.categoria_hotel),
        ).fetchone()  # fmt: skip
        assert row is not None
        conn.execute(
            "INSERT INTO consentimentos (lead_id, versao_texto, origem) VALUES (%s, %s, %s)",
            (row[0], settings.consent_text_version, "viajometro_pdf"),
        )
    return uuid.UUID(str(row[0]))


def rate_limit(request: Request) -> None:
    if not limiter.allow(client_ip(request)):
        raise HTTPException(429, "Muitas tentativas. Tente de novo em instantes.")


@router.post("/leads", response_model=LeadOut, dependencies=[Depends(rate_limit)])
def post_lead(lead: LeadIn) -> LeadOut:
    if lead.website:  # honeypot hit: pretend success, store nothing
        return LeadOut(id=str(uuid.uuid4()))
    try:
        lead_id = salvar_lead(lead)
    except psycopg.Error:
        log.exception("lead insert failed", extra={"ctx": {"cidade_slug": lead.cidade_slug}})
        raise HTTPException(503, "Não foi possível salvar agora. Tente novamente.") from None
    return LeadOut(id=str(lead_id))
