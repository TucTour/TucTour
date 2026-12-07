import psycopg

from app.core.config import settings
from app.schemas.event import EventIn


def save_event(event: EventIn) -> None:
    with psycopg.connect(settings.database_url, connect_timeout=5) as conn:
        conn.execute(
            "INSERT INTO eventos (sessao, nome, destino, valor) VALUES (%s, %s, %s, %s)",
            (event.sessao, event.nome, event.destino, event.valor),
        )
