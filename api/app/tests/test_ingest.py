"""Import framework against a simulated source (see app/ingest)."""

from collections.abc import Iterator
from dataclasses import dataclass, field

import psycopg
import pytest

from app.core.config import settings
from app.ingest import __main__ as cli
from app.ingest.runner import IngestError, Record, Source, import_places

FAKE = Source("fake", "Fake", "https://example.org", "CC0", "Fake")


@dataclass
class FakeImporter:
    items: list[Record] = field(default_factory=list)
    fail_after: int | None = None
    source: Source = FAKE

    def records(self) -> Iterator[Record]:
        for index, item in enumerate(self.items):
            if index == self.fail_after:
                raise OSError("source down")
            yield item


def place(external_id: str, name: str = "Cachoeira") -> Record:
    return Record(external_id, name, "waterfall", -34.85, -7.12, {"fee": "no"}, "community")


@pytest.fixture
def conn(db_url: str) -> Iterator[psycopg.Connection]:
    with psycopg.connect(db_url, autocommit=True) as c:
        yield c
        c.execute("DELETE FROM place WHERE source_id = 'fake'")
        c.execute("DELETE FROM ingest_run WHERE source_id = 'fake'")
        c.execute("DELETE FROM source WHERE id = 'fake'")


def places(conn: psycopg.Connection) -> list[tuple[str, str, bool, bool]]:
    return conn.execute(
        "SELECT external_id, name, missing_since IS NOT NULL, published FROM place "
        "WHERE source_id = 'fake' ORDER BY external_id"
    ).fetchall()


def runs(conn: psycopg.Connection) -> list[tuple[str, int, str | None]]:
    return conn.execute(
        "SELECT status, seen, error FROM ingest_run WHERE source_id = 'fake' ORDER BY id"
    ).fetchall()


@pytest.mark.integration
def test_running_twice_creates_no_rows(db_url: str, conn: psycopg.Connection) -> None:
    importer = FakeImporter([place("1"), place("2")])
    first = import_places(db_url, importer)
    second = import_places(db_url, importer)
    assert (first.inserted, first.updated) == (2, 0)
    assert (second.inserted, second.updated) == (0, 2)
    assert len(places(conn)) == 2
    assert runs(conn) == [("ok", 2, None), ("ok", 2, None)]


@pytest.mark.integration
def test_gone_records_are_marked_and_curation_survives(
    db_url: str, conn: psycopg.Connection
) -> None:
    import_places(db_url, FakeImporter([place("1"), place("2")]))
    conn.execute("UPDATE place SET published = true WHERE source_id = 'fake'")

    result = import_places(db_url, FakeImporter([place("1", "Novo nome")]))
    assert result.missing == 1
    assert places(conn) == [("1", "Novo nome", False, True), ("2", "Cachoeira", True, True)]

    import_places(db_url, FakeImporter([place("1"), place("2")]))
    assert [row[2] for row in places(conn)] == [False, False]  # it came back


@pytest.mark.integration
@pytest.mark.parametrize(
    ("broken", "error"),
    [
        (FakeImporter([place("3"), place("4")], fail_after=1), "OSError"),
        (FakeImporter([]), "IngestError: source returned no records"),
    ],
)
def test_failure_is_recorded_and_keeps_previous_data(
    db_url: str, conn: psycopg.Connection, broken: FakeImporter, error: str
) -> None:
    import_places(db_url, FakeImporter([place("1")]))
    with pytest.raises((OSError, IngestError)):
        import_places(db_url, broken)
    assert places(conn) == [("1", "Cachoeira", False, False)]
    assert runs(conn)[-1] == ("failed", 0, error)


@pytest.mark.integration
def test_cli_runs_a_registered_source(
    db_url: str,
    conn: psycopg.Connection,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    monkeypatch.setattr(settings, "database_url", db_url)
    importer = FakeImporter([place("1")])
    monkeypatch.setitem(cli.IMPORTERS, "fake", ((), lambda url: import_places(url, importer)))
    assert cli.main(["fake"]) == 0
    assert "inserted=1" in capsys.readouterr().out


@pytest.mark.unit
def test_cli_lists_sources_when_the_name_is_unknown(capsys: pytest.CaptureFixture[str]) -> None:
    assert cli.main(["nope"]) == 2
    assert "sources:" in capsys.readouterr().err
