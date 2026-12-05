"""`python -m app.ingest <source> [file]`: import one source into the database in DATABASE_URL."""

import sys
from collections.abc import Callable

from app.core.config import settings
from app.ingest.ibge import import_municipalities
from app.ingest.runner import Counts


def osm(url: str, *args: str) -> Counts:
    from app.ingest.osm import import_osm  # pyosmium is only in the `ingest` dependency group

    return import_osm(url, *args)


# source name -> (arguments it takes, import into the given database)
IMPORTERS: dict[str, tuple[tuple[str, ...], Callable[..., Counts]]] = {
    "ibge": ((), import_municipalities),
    "osm": (("extract.osm.pbf",), osm),
}


def main(argv: list[str]) -> int:
    name, args = (argv[0], argv[1:]) if argv else ("", [])
    if name not in IMPORTERS or len(args) != len(IMPORTERS[name][0]):
        usage = "\n".join(
            "  " + " ".join([source, *(f"<{a}>" for a in IMPORTERS[source][0])])
            for source in IMPORTERS
        )
        print(f"usage: python -m app.ingest <source>\nsources:\n{usage}", file=sys.stderr)
        return 2
    counts = IMPORTERS[name][1](settings.database_url, *args)
    print(f"{name}: seen={counts.seen} inserted={counts.inserted} "
          f"updated={counts.updated} missing={counts.missing}")
    for category, total in sorted(counts.by_category.items()):
        print(f"  {category}: {total}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
