import hashlib

import psycopg


def hash_whatsapp(whatsapp: str) -> str:
    return hashlib.sha256(whatsapp.encode()).hexdigest()


def excluir_por_whatsapp(conn: psycopg.Connection, whatsapp: str, executor: str) -> int:
    """Deletes every lead of this WhatsApp (consents cascade) and logs it without the number."""
    with conn.transaction():
        cur = conn.execute("DELETE FROM leads WHERE whatsapp = %s", (whatsapp,))
        removed = cur.rowcount
        conn.execute(
            "INSERT INTO auditoria_lgpd (acao, alvo_hash, registros, executor) "
            "VALUES ('exclusao_por_pedido', %s, %s, %s)",
            (hash_whatsapp(whatsapp), removed, executor),
        )
    return removed


def purgar_expirados(conn: psycopg.Connection, retencao_dias: int, executor: str = "job") -> int:
    """Deletes leads older than the retention window (consents cascade) and logs the count."""
    with conn.transaction():
        cur = conn.execute(
            "DELETE FROM leads WHERE created_at < now() - make_interval(days => %s)",
            (retencao_dias,),
        )
        removed = cur.rowcount
        conn.execute(
            "INSERT INTO auditoria_lgpd (acao, registros, executor) "
            "VALUES ('retencao_expirada', %s, %s)",
            (removed, executor),
        )
    return removed
