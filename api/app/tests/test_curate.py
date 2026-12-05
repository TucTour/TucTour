"""Duplicates, validation, confidence and publishing (see app/ingest/curate.py)."""

from collections.abc import Iterator

import psycopg
import pytest

from app.core.config import settings
from app.ingest import curate
from app.ingest.runner import Record, Source, import_places

SOURCES = {name: Source(name, name, "https://example.org", "CC0", name) for name in ("cur", "cur2")}


class Importer:
    def __init__(self, items: list[Record], source: str = "cur") -> None:
        self.items, self.source = items, SOURCES[source]

    def records(self) -> list[Record]:
        return self.items


def place(
    external_id: str,
    name: str,
    lat: float = -7.12,
    category: str = "waterfall",
    attributes: dict[str, object] | None = None,
    municipality: int | None = None,
) -> Record:
    return Record(
        external_id, name, category, -34.85, lat, attributes or {}, "community", municipality
    )


@pytest.fixture
def conn(db_url: str) -> Iterator[psycopg.Connection]:
    with psycopg.connect(db_url, autocommit=True) as c:
        c.execute("INSERT INTO municipality VALUES (2507507, 'João Pessoa', 'PB')")
        yield c
        c.execute("DELETE FROM place WHERE source_id IN ('cur', 'cur2')")
        c.execute("DELETE FROM ingest_run WHERE source_id IN ('cur', 'cur2')")
        c.execute("DELETE FROM source WHERE id IN ('cur', 'cur2')")
        c.execute("DELETE FROM municipality")


def column(conn: psycopg.Connection, name: str) -> dict[str, object]:
    return dict(conn.execute(f"SELECT external_id, {name} FROM place").fetchall())


def ids(conn: psycopg.Connection) -> dict[str, int]:
    return dict(conn.execute("SELECT external_id, id FROM place").fetchall())


@pytest.mark.unit
@pytest.mark.parametrize(
    ("a", "b", "verdict"),
    [
        ("Cachoeira do Roncador", "cachoeira do roncador", "same"),
        ("Praia de Tambaú", "Praia de Tambau", "same"),
        ("Forte de Santa Catarina", "Forte de Santa Catarina do Cabedelo", "maybe"),
        ("Museu", "Museu", "maybe"),
        ("Praça 1", "Praça 2", None),
        ("Via-Sacra - V Estação", "Via-Sacra - VI Estação", None),
        ("Área verde", "ÁREA VERDE", "maybe"),
        ("Trilha Norte para o Mirante", "Trilha Leste para o Mirante", None),
        ("Pracinha de Rua", "Pracinha de Rua", "maybe"),
        ("Praia do Bessa", "Praia do Seixas", None),
        ("Museu de Santa Rita", "Igreja de Santa Rita", "maybe"),
        ("Bar do Zé", "Museu da Cidade", None),
    ],
)
def test_compare_names(a: str, b: str, verdict: str | None) -> None:
    assert curate.compare(a, b) == verdict


@pytest.mark.integration
def test_duplicates_are_linked_not_deleted(db_url: str, conn: psycopg.Connection) -> None:
    import_places(
        db_url,
        Importer(
            [
                place("1", "Queda do Sol"),
                place("2", "Queda do Sol", -7.1201, attributes={"fee": "no"}),
                place("3", "Queda do Sol", -7.20),  # same name, 9 km away
                place("4", "Mercado", -7.30, "restaurant"),
                place("5", "Mercado", -7.3001, "museum"),  # same name, other kind: ask
            ]
        ),
    )
    import_places(db_url, Importer([place("9", "Queda do Sol")], "cur2"))
    counts = curate.check(db_url)
    assert (counts["duplicate"], counts["possible_duplicate"]) == (2, 1)
    kept = ids(conn)["2"]  # the record with more data stands for the three
    assert column(conn, "duplicate_of") == {
        "1": kept,
        "2": None,
        "3": None,
        "4": None,
        "5": None,
        "9": kept,
    }
    assert column(conn, "confidence")["2"] == 65  # community 50 + one field 5 + second source 10
    assert curate.publish(db_url) == 3  # 2, 3 and 4
    assert column(conn, "published") == {
        "1": False,
        "2": True,
        "3": True,
        "4": True,
        "5": False,
        "9": False,
    }


@pytest.mark.integration
def test_a_decision_is_remembered(db_url: str, conn: psycopg.Connection) -> None:
    items = [place("1", "Museu", category="museum"), place("2", "Museu", -7.1201, "museum")]
    import_places(db_url, Importer(items))
    curate.check(db_url)
    assert any("possible_duplicate" in line and " ~ " in line for line in curate.review(db_url))
    curate.decide(db_url, ids(conn)["2"], ids(conn)["1"], same=False)
    assert "possible_duplicate" not in curate.check(db_url)
    curate.decide(db_url, ids(conn)["1"], ids(conn)["2"], same=True)
    assert curate.check(db_url)["duplicate"] == 1


@pytest.mark.integration
def test_flags_block_publishing(db_url: str, conn: psycopg.Connection) -> None:
    conn.execute("INSERT INTO source VALUES ('cur', 'cur', 'https://example.org', 'CC0', 'cur')")
    conn.execute(
        "INSERT INTO municipality_area VALUES (2507507, 'cur', ST_Multi(ST_MakeEnvelope("
        "-34.9, -7.2, -34.8, -7.1, 4326)))"
    )
    import_places(
        db_url,
        Importer(
            [
                place("in", "Queda Um", municipality=2507507),
                place("out", "Queda Dois", -7.5, municipality=2507507),
                place("sea", "Queda Três", 40.0),
                place("vague", "Reserva Legal", -7.9, "nature_reserve"),
                place("old", "Queda Quatro", -8.5),
            ]
        ),
    )
    conn.execute("UPDATE place SET published = true")
    conn.execute(
        "UPDATE place SET collected_at = now() - interval '200 days' WHERE external_id = 'old'"
    )
    curate.check(db_url)
    assert column(conn, "flags") == {
        "in": [],
        "out": ["outside_municipality"],
        "sea": ["outside_brazil"],
        "vague": ["vague_name"],
        "old": ["stale"],
    }
    assert column(conn, "published") == {k: k == "in" for k in ("in", "out", "sea", "vague", "old")}


@pytest.mark.integration
def test_a_hold_survives_the_reimport(db_url: str, conn: psycopg.Connection) -> None:
    importer = Importer([place("1", "Queda do Sol")])
    import_places(db_url, importer)
    assert curate.publish(db_url) == 0  # not checked yet
    curate.check(db_url)
    assert curate.publish(db_url) == 1
    assert curate.hold(db_url, ids(conn)["1"], "closed for works") == 1
    import_places(db_url, importer)
    curate.check(db_url)
    assert curate.publish(db_url) == 0
    assert column(conn, "published") == {"1": False}
    curate.hold(db_url, ids(conn)["1"], None)
    assert curate.publish(db_url) == 1


@pytest.mark.integration
def test_command_line(
    db_url: str,
    conn: psycopg.Connection,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    monkeypatch.setattr(settings, "database_url", db_url)
    import_places(db_url, Importer([place("1", "Parque", category="park")]))
    place_id = str(ids(conn)["1"])
    for command in (["check"], ["review"], ["publish"]):
        assert curate.main(command) == 0
    out = capsys.readouterr().out
    assert "vague_name: 1" in out and "Parque [park]" in out and "published: 0" in out
    assert curate.main(["hold", place_id, "x"]) == 0
    assert curate.main(["release", place_id]) == 0
    assert curate.main(["release", "999999"]) == 1
    assert curate.main(["different", place_id, place_id]) == 2
    assert curate.main([]) == 2
