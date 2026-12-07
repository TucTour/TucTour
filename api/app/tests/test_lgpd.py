import psycopg
import pytest

from app.lgpd_cli import main
from app.services.lgpd import excluir_por_whatsapp, hash_whatsapp, purgar_expirados


def _lead(conn: psycopg.Connection, whatsapp: str, age_days: int = 0) -> None:
    row = conn.execute(
        "INSERT INTO leads (nome, whatsapp, cidade_slug, created_at) "
        "VALUES ('X', %s, 'salvador-ba', now() - make_interval(days => %s)) RETURNING id",
        (whatsapp, age_days),
    ).fetchone()
    assert row
    conn.execute(
        "INSERT INTO consentimentos (lead_id, versao_texto) VALUES (%s, 'v-test')", (row[0],)
    )


def _count(conn: psycopg.Connection, table: str) -> int:
    row = conn.execute(f"SELECT count(*) FROM {table}").fetchone()  # noqa: S608
    assert row
    return int(row[0])


@pytest.fixture
def conn(db_url: str):  # type: ignore[no-untyped-def]
    with psycopg.connect(db_url, autocommit=True) as c:
        c.execute("TRUNCATE leads, auditoria_lgpd CASCADE")
        yield c


@pytest.mark.unit
def test_hash_is_stable_and_not_the_number() -> None:
    h = hash_whatsapp("5583999991234")
    assert h == hash_whatsapp("5583999991234")
    assert "5583999991234" not in h


@pytest.mark.integration
def test_delete_removes_lead_consent_and_logs_without_pii(conn: psycopg.Connection) -> None:
    _lead(conn, "5583999991234")
    _lead(conn, "5583999991234")
    _lead(conn, "5511988887777")
    assert excluir_por_whatsapp(conn, "5583999991234", "tester") == 2
    assert _count(conn, "leads") == 1
    assert _count(conn, "consentimentos") == 1
    row = conn.execute("SELECT acao, registros, executor, alvo_hash FROM auditoria_lgpd").fetchone()
    assert row == ("exclusao_por_pedido", 2, "tester", hash_whatsapp("5583999991234"))


@pytest.mark.integration
def test_purge_removes_only_expired(conn: psycopg.Connection) -> None:
    _lead(conn, "5583111111111", age_days=400)
    _lead(conn, "5583222222222", age_days=10)
    assert purgar_expirados(conn, 365) == 1
    assert _count(conn, "leads") == 1
    assert _count(conn, "consentimentos") == 1
    row = conn.execute("SELECT acao, registros FROM auditoria_lgpd").fetchone()
    assert row == ("retencao_expirada", 1)


@pytest.mark.integration
def test_cli_delete_and_purge(
    conn: psycopg.Connection,
    db_url: str,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    from app.core.config import settings

    monkeypatch.setattr(settings, "database_url", db_url)
    _lead(conn, "5583999991234")
    assert main(["delete", "--whatsapp", "(83) 99999-1234", "--executor", "tester"]) == 0
    assert "1 lead(s) removed" in capsys.readouterr().out
    assert main(["purge"]) == 0
    assert _count(conn, "auditoria_lgpd") == 2
