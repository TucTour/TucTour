"""IBGE municipality import against a simulated answer (see app/ingest/ibge.py)."""

import json
from collections.abc import Iterator

import psycopg
import pytest

from app.ingest import ibge
from app.ingest.runner import IngestError


def answer(*rows: tuple[int, str, str], old_style: bool = False) -> bytes:
    def item(code: int, name: str, uf: str) -> dict[str, object]:
        state = {"UF": {"sigla": uf}}
        if old_style:
            return {"id": code, "nome": name, "microrregiao": {"mesorregiao": state}}
        return {"id": code, "nome": name, "regiao-imediata": {"regiao-intermediaria": state}}

    return json.dumps([item(*row) for row in rows]).encode()


@pytest.fixture
def conn(db_url: str) -> Iterator[psycopg.Connection]:
    with psycopg.connect(db_url, autocommit=True) as c:
        yield c
        c.execute("DELETE FROM municipality")
        c.execute("DELETE FROM ingest_run WHERE source_id = 'ibge'")
        c.execute("DELETE FROM source WHERE id = 'ibge'")


def stored(conn: psycopg.Connection) -> list[tuple[int, str, str]]:
    return conn.execute(
        "SELECT ibge_code, name, uf FROM municipality ORDER BY ibge_code"
    ).fetchall()


@pytest.mark.unit
@pytest.mark.parametrize("old_style", [False, True])
def test_parse_reads_both_shapes(old_style: bool) -> None:
    body = answer((2507507, "João Pessoa", "PB"), old_style=old_style)
    assert ibge.parse(body) == [(2507507, "João Pessoa", "PB")]


@pytest.mark.unit
@pytest.mark.parametrize("body", [b"<html>", b'[{"id": 1}]', b'{"id": 1}'])
def test_parse_rejects_an_unexpected_answer(body: bytes) -> None:
    with pytest.raises(IngestError):
        ibge.parse(body)


@pytest.mark.integration
def test_import_is_idempotent_and_follows_renames(db_url: str, conn: psycopg.Connection) -> None:
    first = ibge.import_municipalities(
        db_url, lambda _: answer((1100015, "Alta", "RO")), minimum=1, required={1100015}
    )
    second = ibge.import_municipalities(
        db_url, lambda _: answer((1100015, "Alta Floresta", "RO")), minimum=1, required=set()
    )
    assert (first.inserted, second.inserted, second.updated) == (1, 0, 1)
    assert stored(conn) == [(1100015, "Alta Floresta", "RO")]


@pytest.mark.integration
@pytest.mark.parametrize(
    ("minimum", "required"), [(2, set[int]()), (1, {2507507})], ids=["truncated", "missing-code"]
)
def test_bad_answer_changes_nothing(
    db_url: str, conn: psycopg.Connection, minimum: int, required: set[int]
) -> None:
    with pytest.raises(IngestError):
        ibge.import_municipalities(
            db_url, lambda _: answer((1100015, "Alta", "RO")), minimum, required
        )
    assert stored(conn) == []


@pytest.mark.unit
def test_every_destination_has_a_seven_digit_code() -> None:
    codes = ibge.destination_codes()
    assert codes
    assert all(1_000_000 <= code <= 5_999_999 for code in codes)
