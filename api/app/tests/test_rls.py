"""RLS checks against a real Postgres (needs the compose `db` service; skipped otherwise)."""

import os
import subprocess
import sys
import uuid
from collections.abc import Iterator

import psycopg
import pytest
from psycopg import sql

pytestmark = pytest.mark.integration

ADMIN_URL = os.environ.get("TEST_ADMIN_URL", "postgresql://tuctour:tuctour@localhost:5432/postgres")
TEST_DB = "tuctour_rls_test"
DB_URL = ADMIN_URL.rsplit("/", 1)[0] + f"/{TEST_DB}"

OWNER, STRANGER = str(uuid.uuid4()), str(uuid.uuid4())


@pytest.fixture(scope="module")
def conn() -> Iterator[psycopg.Connection]:
    try:
        admin = psycopg.connect(ADMIN_URL, autocommit=True, connect_timeout=2)
    except psycopg.OperationalError:
        pytest.skip("Postgres not reachable")
    with admin:
        admin.execute(sql.SQL("DROP DATABASE IF EXISTS {}").format(sql.Identifier(TEST_DB)))
        admin.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(TEST_DB)))
    subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        check=True,
        env={**os.environ, "DATABASE_URL": DB_URL},
    )
    with psycopg.connect(DB_URL, autocommit=True) as c:
        owner_guia = c.execute(
            "INSERT INTO guias (user_id, handle, nome, publicado) "
            "VALUES (%s, 'dono', 'Dono', true) RETURNING id",
            (OWNER,),
        ).fetchone()
        draft_guia = c.execute(
            "INSERT INTO guias (user_id, handle, nome) VALUES (%s, 'rascunho', 'R') RETURNING id",
            (str(uuid.uuid4()),),
        ).fetchone()
        assert owner_guia and draft_guia
        passeio = c.execute(
            "INSERT INTO passeios (guia_id, titulo, preco_centavos, publicado) "
            "VALUES (%s, 'Tour', 10000, true) RETURNING id",
            (owner_guia[0],),
        ).fetchone()
        assert passeio
        c.execute(
            "INSERT INTO passeios (guia_id, titulo, preco_centavos) VALUES (%s, 'Oculto', 1)",
            (owner_guia[0],),
        )
        c.execute(
            "INSERT INTO reservas (passeio_id, guia_id, turista_nome, turista_whatsapp, "
            "data_passeio, pessoas, valor_centavos) VALUES (%s, %s, 'T', '5583999999999', "
            "'2026-12-20', 2, 10000)",
            (passeio[0], owner_guia[0]),
        )
        c.execute("INSERT INTO leads (nome, whatsapp, cidade_slug) VALUES ('L', '5583', 'jp')")
        yield c


def count_as(conn: psycopg.Connection, role: str, user: str | None, table: str) -> int:
    with conn.transaction(force_rollback=True):
        conn.execute(sql.SQL("SET LOCAL ROLE {}").format(sql.Identifier(role)))
        if user:
            conn.execute("SELECT set_config('request.jwt.claim.sub', %s, true)", (user,))
        row = conn.execute(
            sql.SQL("SELECT count(*) FROM {}").format(sql.Identifier(table))
        ).fetchone()
    assert row
    return int(row[0])


def test_anon_sees_only_published_catalog(conn: psycopg.Connection) -> None:
    assert count_as(conn, "anon", None, "guias") == 1
    assert count_as(conn, "anon", None, "passeios") == 1


def test_owner_sees_own_rows(conn: psycopg.Connection) -> None:
    assert count_as(conn, "authenticated", OWNER, "passeios") == 2
    assert count_as(conn, "authenticated", OWNER, "reservas") == 1


def test_stranger_cannot_see_others_private_data(conn: psycopg.Connection) -> None:
    assert count_as(conn, "authenticated", STRANGER, "reservas") == 0
    assert count_as(conn, "authenticated", STRANGER, "passeios") == 1  # only the published one


def test_leads_are_closed_to_clients(conn: psycopg.Connection) -> None:
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        count_as(conn, "authenticated", OWNER, "leads")


def test_stranger_cannot_edit_owner_tour(conn: psycopg.Connection) -> None:
    with conn.transaction(force_rollback=True):
        conn.execute("SET LOCAL ROLE authenticated")
        conn.execute("SELECT set_config('request.jwt.claim.sub', %s, true)", (STRANGER,))
        cur = conn.execute("UPDATE passeios SET titulo = 'hack'")
        assert cur.rowcount == 0
