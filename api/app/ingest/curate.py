"""Curation of the imported places: `python -m app.ingest.curate <command>`.

`check` flags problems, links duplicates and scores confidence. It never publishes and never edits
what a source said (ADR 0003): everything it writes is in curation columns that imports keep.

Flags (any of them blocks publishing):
- outside_brazil, outside_municipality (beyond TOLERANCE_M of the boundary)
- vague_name: the name is only the kind of place ("Museu", "Reserva Legal")
- stale: not seen by an import for STALE_DAYS
- possible_duplicate: waiting for `same` or `different`

Confidence (0-100) = base by kind of source (BASE) + 5 per filled attribute (up to 20)
+ 10 when another source has the same place - 20 when stale.
"""

import re
import sys
import unicodedata
from collections import Counter
from dataclasses import dataclass
from difflib import SequenceMatcher

import psycopg
from psycopg.types.json import Jsonb

from app.core.config import settings

TOLERANCE_M = 200
STALE_DAYS = 180
BASE = {"official": 70, "community": 50, "estimate": 30, "unknown": 20}
NEAR_M = 500
LARGE_M = 2000  # one beach or park is easily mapped twice, far from each other's middle
LARGE = {"beach", "park", "nature_reserve", "trail"}
AUTO_RATIO = 0.92
REVIEW_RATIO = 0.75
VAGUE = {
    "museu", "praca", "parque", "praia", "mirante", "cachoeira", "trilha", "restaurante",
    "reserva", "reserva legal", "reserva ambiental", "area de lazer", "monumento", "memorial",
    "igreja", "ruinas", "atracao", "ponto turistico", "casa", "pizzaria", "lanchonete",
    "area verde", "equipamento comunitario", "academia da saude", "pracinha da rua",
    "pracinha de rua",
}  # fmt: skip
# Words that say what kind of place it is, not which one: they would make any two beaches alike.
GENERIC = {word for phrase in VAGUE for word in phrase.split()} | {"de", "do", "da", "dos", "das"}


def normalize(name: str) -> str:
    plain = unicodedata.normalize("NFKD", name.casefold()).encode("ascii", "ignore").decode()
    return " ".join(re.findall(r"[a-z0-9]+", plain))


def numbers(name: str) -> list[str]:
    """Numbers and directions: what tells "V Estação" from "VI", north trail from east."""
    return re.findall(r"\b(?:\d+|[ivx]+|norte|sul|leste|oeste)\b", name)


def compare(a: str, b: str) -> str | None:
    """'same', 'maybe' or None for two names of places that are close to each other."""
    a, b = normalize(a), normalize(b)
    if numbers(a) != numbers(b):
        return None  # "Praça 1" and "Praça 2" are two squares
    contained = f" {a} " in f" {b} " or f" {b} " in f" {a} "
    core_a, core_b = (" ".join(w for w in n.split() if w not in GENERIC) or n for n in (a, b))
    core = SequenceMatcher(None, core_a, core_b).ratio()
    if min(core, SequenceMatcher(None, a, b).ratio()) >= AUTO_RATIO:
        return "maybe" if a in VAGUE or b in VAGUE else "same"
    return "maybe" if core >= REVIEW_RATIO or contained else None


@dataclass(frozen=True)
class Place:
    id: int
    source_id: str
    name: str
    category: str
    filled: int


CANDIDATES = """
SELECT a.id, a.source_id, a.name, a.category,
       (SELECT count(*) FROM jsonb_object_keys(a.attributes)),
       b.id, b.source_id, b.name, b.category,
       (SELECT count(*) FROM jsonb_object_keys(b.attributes)),
       ST_Distance(a.geom, b.geom)
FROM place a JOIN place b ON a.id < b.id AND ST_DWithin(a.geom, b.geom, %s)
WHERE a.missing_since IS NULL AND b.missing_since IS NULL
ORDER BY a.id, b.id
"""

PLACE_FLAGS = f"""
UPDATE place p SET flags = array_remove(ARRAY[
  CASE WHEN NOT (ST_Y(p.geom::geometry) BETWEEN -34 AND 5.5
                 AND ST_X(p.geom::geometry) BETWEEN -74 AND -28.5) THEN 'outside_brazil' END,
  CASE WHEN EXISTS (SELECT 1 FROM municipality_area m
                    WHERE m.municipality_code = p.municipality_code
                      AND NOT ST_DWithin(m.geom::geography, p.geom, {TOLERANCE_M}))
       THEN 'outside_municipality' END,
  CASE WHEN p.collected_at < now() - interval '{STALE_DAYS} days' THEN 'stale' END
], NULL)
"""


def find_pairs(conn: psycopg.Connection) -> tuple[list[tuple[Place, Place]], set[int]]:
    """Pairs to link, and the ids waiting for a person (the poorer record of each unsure pair)."""
    decided = {
        (a, b): same
        for a, b, same in conn.execute("SELECT place_id, other_id, same FROM place_pair")
    }
    link: list[tuple[Place, Place]] = []
    waiting: set[int] = set()
    for row in conn.execute(CANDIDATES, (LARGE_M,)):
        a, b, metres = Place(*row[0:5]), Place(*row[5:10]), row[10]
        reach = LARGE_M if a.category in LARGE and b.category in LARGE else NEAR_M
        answer = decided.get((a.id, b.id))
        if answer is None:
            verdict = compare(a.name, b.name) if metres <= reach else None
            if verdict == "same" and a.category != b.category:
                verdict = "maybe"
        else:
            verdict = "same" if answer else None
        if verdict is None:
            continue
        kept, other = sorted((a, b), key=lambda p: (-p.filled, p.id))
        if verdict == "same":
            link.append((kept, other))
        else:
            waiting.add(other.id)
    return link, waiting


def check(url: str) -> Counter[str]:
    with psycopg.connect(url) as conn:
        conn.execute(PLACE_FLAGS)
        rows = conn.execute("SELECT id, name FROM place").fetchall()
        vague = [i for i, name in rows if normalize(name) in VAGUE]
        link, waiting = find_pairs(conn)

        root: dict[int, int] = {}  # duplicate -> the record it stands under

        def top(i: int) -> int:
            while i in root:
                i = root[i]
            return i

        for kept, other in link:
            a, b = top(kept.id), top(other.id)
            if a != b:
                root[b] = a

        conn.execute("UPDATE place SET duplicate_of = NULL")
        for duplicate in root:
            conn.execute(
                "UPDATE place SET duplicate_of = %s WHERE id = %s", (top(duplicate), duplicate)
            )
        for flag, ids in (("vague_name", vague), ("possible_duplicate", list(waiting - set(root)))):
            conn.execute(
                "UPDATE place SET flags = array_append(flags, %s) WHERE id = ANY(%s)", (flag, ids)
            )
        conn.execute(
            """
            UPDATE place p SET confidence = greatest(0, least(100,
              (%s::jsonb ->> p.kind)::int
              + least(20, 5 * (SELECT count(*) FROM jsonb_object_keys(p.attributes)))
              + CASE WHEN EXISTS (SELECT 1 FROM place d WHERE d.duplicate_of = p.id
                                  AND d.source_id <> p.source_id) THEN 10 ELSE 0 END
              - CASE WHEN 'stale' = ANY(p.flags) THEN 20 ELSE 0 END))
            """,
            (Jsonb(BASE),),
        )
        # A place that now has a problem leaves the site until someone solves it.
        conn.execute(
            "UPDATE place SET published = false "
            "WHERE published AND (flags <> '{}' OR duplicate_of IS NOT NULL)"
        )
        counts: Counter[str] = Counter(duplicate=len(root))
        for flag, total in conn.execute(
            "SELECT flag, count(*) FROM place, unnest(flags) AS flag GROUP BY flag"
        ):
            counts[flag] = total
    return counts


def publish(url: str) -> int:
    """Everything `check` found no problem with and nobody is holding."""
    with psycopg.connect(url) as conn:
        return conn.execute(
            "UPDATE place SET published = true WHERE NOT published AND flags = '{}' "
            "AND duplicate_of IS NULL AND missing_since IS NULL AND held_reason IS NULL "
            "AND confidence IS NOT NULL"  # never publish what was not checked
        ).rowcount


def hold(url: str, place_id: int, reason: str | None) -> int:
    """Unpublish and keep out (reason), or release (None). Survives reimports."""
    with psycopg.connect(url) as conn:
        return conn.execute(
            "UPDATE place SET held_reason = %s, published = published AND %s::text IS NULL "
            "WHERE id = %s",
            (reason, reason, place_id),
        ).rowcount


def decide(url: str, a: int, b: int, same: bool) -> None:
    with psycopg.connect(url) as conn:
        conn.execute(
            "INSERT INTO place_pair (place_id, other_id, same) VALUES (%s, %s, %s) "
            "ON CONFLICT (place_id, other_id) DO UPDATE SET same = excluded.same, "
            "decided_at = now()",
            (min(a, b), max(a, b), same),
        )


def review(url: str) -> list[str]:
    """What a person has to look at: flagged places, each with its neighbours of similar name."""
    with psycopg.connect(url) as conn:
        _, waiting = find_pairs(conn)
        lines = []
        for place_id, name, category, flags, lat, lng in conn.execute(
            "SELECT id, name, category, flags, ST_Y(geom::geometry), ST_X(geom::geometry) "
            "FROM place WHERE flags <> '{}' ORDER BY id"
        ):
            line = f"{place_id} {name} [{category}] {','.join(flags)} {lat:.5f},{lng:.5f}"
            if place_id in waiting:
                near = conn.execute(
                    "SELECT o.id, o.name FROM place p JOIN place o ON o.id <> p.id "
                    "AND ST_DWithin(o.geom, p.geom, %s) WHERE p.id = %s ORDER BY o.id",
                    (LARGE_M, place_id),
                ).fetchall()
                alike = [f"{i} {other}" for i, other in near if compare(name, other)]
                line += f" ~ {'; '.join(alike)}"
            lines.append(line)
    return lines


USAGE = """usage: python -m app.ingest.curate <command>
  check | review | publish
  hold <id> <reason> | release <id>
  same <id> <id> | different <id> <id>
(run `check` again after `same` or `different`)"""


def main(argv: list[str]) -> int:
    url = settings.database_url
    match argv:
        case ["check"]:
            for name, total in sorted(check(url).items()):
                print(f"{name}: {total}")
        case ["review"]:
            print("\n".join(review(url)))
        case ["publish"]:
            print(f"published: {publish(url)}")
        case ["hold", place_id, reason] if place_id.isdigit():
            return 0 if hold(url, int(place_id), reason) else 1
        case ["release", place_id] if place_id.isdigit():
            return 0 if hold(url, int(place_id), None) else 1
        case [("same" | "different") as verdict, a, b] if a.isdigit() and b.isdigit() and a != b:
            decide(url, int(a), int(b), verdict == "same")
        case _:
            print(USAGE, file=sys.stderr)
            return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
