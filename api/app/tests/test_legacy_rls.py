"""RLS of the six legacy tables in supabase/schema.sql, as they would exist on Supabase."""

from collections.abc import Iterator
from pathlib import Path

import psycopg
import pytest
from psycopg import sql

pytestmark = pytest.mark.integration

SCHEMA = Path(__file__).resolve().parents[3] / "supabase" / "schema.sql"
PRIVATE = (
    "guias_cadastur",
    "passeios_guia",
    "esquadrao_parceiros_confianca",
    "cofre_nano_viajantes",
    "reservas_e_pacotes",
)
PUBLIC = "planejador_seo_keywords"


@pytest.fixture(scope="module")
def legacy(db_url: str) -> Iterator[psycopg.Connection]:
    admin_url = db_url.rsplit("/", 1)[0] + "/postgres"
    name = "tuctour_legacy_test"
    drop = sql.SQL("DROP DATABASE IF EXISTS {} WITH (FORCE)").format(sql.Identifier(name))
    with psycopg.connect(admin_url, autocommit=True) as admin:
        admin.execute(drop)
        admin.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(name)))
    with psycopg.connect(db_url.rsplit("/", 1)[0] + f"/{name}", autocommit=True) as c:
        # Supabase grants everything on new tables to the client roles; RLS is the only wall.
        c.execute("GRANT USAGE ON SCHEMA public TO anon, authenticated")
        c.execute(
            "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated"
        )
        schema = SCHEMA.read_text(encoding="utf-8")
        c.execute(schema)
        c.execute(schema)  # the file promises it can run twice
        c.execute(
            "INSERT INTO guias_cadastur (id_unico_cadastur, tipo_cadastro, uf, municipio_base, "
            "nome_profissional_limpo, telefone_padronizado) "
            "VALUES ('1', 'PF - Guia Autônomo', 'PB', 'João Pessoa', 'Guia', '5583999999999')"
        )
        c.execute(
            "INSERT INTO planejador_seo_keywords (id_keyword, palavra_chave_google) "
            "VALUES ('KW-1', 'guia')"
        )
        yield c


def run_as(conn: psycopg.Connection, role: str, query: str) -> int:
    with conn.transaction(force_rollback=True):
        conn.execute(sql.SQL("SET LOCAL ROLE {}").format(sql.Identifier(role)))
        return len(conn.execute(query.encode()).fetchall())


@pytest.mark.parametrize("role", ["anon", "authenticated"])
@pytest.mark.parametrize("table", PRIVATE)
def test_clients_cannot_touch_private_tables(
    legacy: psycopg.Connection, role: str, table: str
) -> None:
    for query in (f"SELECT * FROM {table}", f"DELETE FROM {table} RETURNING *"):
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            run_as(legacy, role, query)
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        run_as(legacy, role, f"TRUNCATE {table} CASCADE")  # RLS does not cover TRUNCATE


@pytest.mark.parametrize("role", ["anon", "authenticated"])
def test_keywords_are_read_only_for_clients(legacy: psycopg.Connection, role: str) -> None:
    assert run_as(legacy, role, f"SELECT * FROM {PUBLIC}") == 1
    for query in (f"DELETE FROM {PUBLIC} RETURNING *", f"TRUNCATE {PUBLIC}"):
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            run_as(legacy, role, query)


def test_every_legacy_table_has_rls_on(legacy: psycopg.Connection) -> None:
    rows = legacy.execute(
        "SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace "
        "AND relkind = 'r' AND relrowsecurity"
    ).fetchall()
    assert {r[0] for r in rows} == {*PRIVATE, PUBLIC}
