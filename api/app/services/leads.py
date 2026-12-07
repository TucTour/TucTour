import uuid

import psycopg

from app.core.config import settings
from app.schemas.lead import LeadIn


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
