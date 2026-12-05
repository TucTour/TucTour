"""OpenStreetMap import from a tiny extract in OPL, the text form of the format."""

from collections.abc import Iterator
from pathlib import Path

import psycopg
import pytest

from app.ingest import osm
from app.ingest.runner import IngestError

# A square municipality (codes 25...) from -35,-8 to -34,-7, features inside and one outside.
EXTRACT = """\
n1 x-35 y-8
n2 x-34 y-8
n3 x-34 y-7
n4 x-35 y-7
n10 x-34.5 y-7.5 Twaterway=waterfall,name=Queda,fee=no
n11 x-34.6 y-7.6 Tnatural=beach
n12 x-40.0 y-7.5 Tnatural=beach,name=Fora
n13 x-34.4 y-7.4 Tamenity=restaurant,name=Fechado,access=private
n20 x-34.2 y-7.2
n21 x-34.1 y-7.2
n22 x-34.1 y-7.1
w1 Nn1,n2,n3,n4,n1
w2 Nn20,n21,n22,n20 Tleisure=park,name=Parque
r1 Mw1@outer Ttype=boundary,boundary=administrative,admin_level=8,IBGE:GEOCODIGO=2507507,name=Cidade
"""


@pytest.fixture
def extract(tmp_path: Path) -> Path:
    path = tmp_path / "tiny.opl"
    path.write_text(EXTRACT, encoding="utf-8")
    return path


@pytest.fixture
def conn(db_url: str) -> Iterator[psycopg.Connection]:
    with psycopg.connect(db_url, autocommit=True) as c:
        c.execute("INSERT INTO municipality VALUES (2507507, 'João Pessoa', 'PB')")
        yield c
        c.execute("DELETE FROM place WHERE source_id = 'osm'")
        c.execute("DELETE FROM ingest_run WHERE source_id = 'osm'")
        c.execute("DELETE FROM source WHERE id = 'osm'")
        c.execute("DELETE FROM municipality")


@pytest.mark.unit
def test_classify() -> None:
    assert osm.classify({"historic": "fort", "tourism": "attraction"}) == "heritage"
    assert osm.classify({"leisure": "park", "access": "private"}) is None
    assert osm.classify({"shop": "bakery"}) is None
    assert osm.classify({"leisure": "park", "name": "Praça da Paz"}) == "square"
    assert osm.classify({"highway": "path", "name": "Rua do Sol"}) is None
    assert osm.classify({"highway": "path", "name": "Trilha do Sol"}) == "trail"
    assert osm.classify({"highway": "path", "sac_scale": "hiking", "name": "Serra"}) == "trail"


@pytest.mark.integration
def test_imports_named_public_places_inside_the_pilot(
    db_url: str, conn: psycopg.Connection, extract: Path
) -> None:
    counts = osm.import_osm(db_url, str(extract))
    assert (counts.inserted, counts.by_category) == (2, {"waterfall": 1, "park": 1})
    rows = conn.execute(
        "SELECT external_id, name, municipality_code, attributes, published "
        "FROM place WHERE source_id = 'osm' ORDER BY external_id"
    ).fetchall()
    assert rows == [
        ("n10", "Queda", 2507507, {"fee": "no"}, False),
        ("w2", "Parque", 2507507, {}, False),
    ]
    details = conn.execute("SELECT details FROM ingest_run WHERE source_id = 'osm'").fetchone()
    assert details == ({"waterfall": 1, "park": 1},)
    areas = conn.execute("SELECT municipality_code, source_id FROM municipality_area").fetchall()
    assert areas == [(2507507, "osm")]


@pytest.mark.integration
def test_requires_municipalities_first(
    db_url: str, conn: psycopg.Connection, extract: Path
) -> None:
    conn.execute("DELETE FROM municipality")
    with pytest.raises(IngestError, match="run ibge first"):
        osm.import_osm(db_url, str(extract))


@pytest.mark.integration
@pytest.mark.parametrize("content", ["n10 x-34.5 y-7.5 Tnatural=beach,name=Praia\n", None])
def test_rejects_a_file_without_the_pilot_or_missing(
    db_url: str, conn: psycopg.Connection, tmp_path: Path, content: str | None
) -> None:
    path = tmp_path / "other.opl"
    if content:
        path.write_text(content, encoding="utf-8")
    with pytest.raises(IngestError):
        osm.import_osm(db_url, str(path))
