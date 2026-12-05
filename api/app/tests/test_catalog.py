"""Place catalog: schema, RLS and spatial index (migration 0004)."""

import os
import subprocess
import sys
from collections.abc import Iterator

import psycopg
import pytest
from psycopg import sql

from app.tests.conftest import ADMIN_URL

pytestmark = pytest.mark.integration

JOAO_PESSOA = (-34.8450, -7.1195)  # lng, lat

INSERT_PLACE = """
INSERT INTO place (source_id, external_id, name, category, geom, kind, collected_at, published)
VALUES ('test', %s, %s, 'waterfall',
        ST_SetSRID(ST_MakePoint(%s, %s), 4326)::geography,
        'community', now(), %s)
RETURNING id
"""

NEARBY = """
SELECT name FROM place
WHERE ST_DWithin(geom, ST_SetSRID(ST_MakePoint(%s, %s), 4326)::geography, %s)
ORDER BY name
"""


@pytest.fixture(scope="module")
def conn(db_url: str) -> Iterator[psycopg.Connection]:
    with psycopg.connect(db_url, autocommit=True) as c:
        c.execute(
            "INSERT INTO source (id, name, url, license, attribution) "
            "VALUES ('test', 'Test', 'https://example.org', 'CC0', 'Test')"
        )
        near = c.execute(INSERT_PLACE, ("1", "Perto", -34.85, -7.12, True)).fetchone()
        draft = c.execute(INSERT_PLACE, ("2", "Rascunho", -34.86, -7.13, False)).fetchone()
        c.execute(INSERT_PLACE, ("3", "Longe", -46.63, -23.55, True))
        assert near and draft
        for place_id in (near[0], draft[0]):
            c.execute(
                "INSERT INTO media (place_id, url, author, license, source_url) "
                "VALUES (%s, 'https://example.org/a.jpg', 'A', 'CC0', 'https://example.org')",
                (place_id,),
            )
        yield c
        c.execute("DELETE FROM place WHERE source_id = 'test'")
        c.execute("DELETE FROM source WHERE id = 'test'")


@pytest.mark.parametrize("role", ["anon", "authenticated"])
def test_clients_read_only_published(conn: psycopg.Connection, role: str) -> None:
    with conn.transaction(force_rollback=True):
        conn.execute(sql.SQL("SET LOCAL ROLE {}").format(sql.Identifier(role)))
        places = conn.execute("SELECT name FROM place ORDER BY name").fetchall()
        media = conn.execute("SELECT count(*) FROM media").fetchone()
    assert places == [("Longe",), ("Perto",)]
    assert media == (1,)


@pytest.mark.parametrize(
    "table", ["source", "municipality", "place", "media", "municipality_area", "place_pair"]
)
def test_clients_cannot_write(conn: psycopg.Connection, table: str) -> None:
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        with conn.transaction(force_rollback=True):
            conn.execute("SET LOCAL ROLE authenticated")
            conn.execute(sql.SQL("DELETE FROM {}").format(sql.Identifier(table)))


def test_same_external_id_is_rejected(conn: psycopg.Connection) -> None:
    with pytest.raises(psycopg.errors.UniqueViolation):
        conn.execute(INSERT_PLACE, ("1", "Outro", -34.85, -7.12, False))


def test_radius_query_uses_the_spatial_index(conn: psycopg.Connection) -> None:
    params = (*JOAO_PESSOA, 5000)
    assert conn.execute(NEARBY, params).fetchall() == [("Perto",), ("Rascunho",)]
    with conn.transaction(force_rollback=True):
        conn.execute("SET LOCAL enable_seqscan = off")  # the table is too small to pick it alone
        plan = conn.execute("EXPLAIN " + NEARBY, params).fetchall()
    assert "idx_place_geom" in "\n".join(row[0] for row in plan)


@pytest.mark.parametrize("preinstalled", [False, True])
def test_downgrade_and_upgrade_on_an_empty_database(db_url: str, preinstalled: bool) -> None:
    name = "tuctour_migrations"
    drop = sql.SQL("DROP DATABASE IF EXISTS {} WITH (FORCE)").format(sql.Identifier(name))
    with psycopg.connect(ADMIN_URL, autocommit=True) as admin:
        admin.execute(drop)
        admin.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(name)))
    url = ADMIN_URL.rsplit("/", 1)[0] + f"/{name}"
    if preinstalled:  # what the postgis image does to its default database
        with psycopg.connect(url, autocommit=True) as fresh:
            fresh.execute("CREATE EXTENSION postgis")
    env = {**os.environ, "DATABASE_URL": url}
    for step in (["upgrade", "head"], ["downgrade", "base"], ["upgrade", "head"]):
        subprocess.run([sys.executable, "-m", "alembic", *step], check=True, env=env)
    with psycopg.connect(ADMIN_URL, autocommit=True) as admin:
        admin.execute(drop)
