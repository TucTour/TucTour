"""`python -m app.ingest <source>`: import one source into the database in DATABASE_URL."""

import sys
from collections.abc import Callable

from app.core.config import settings
from app.ingest.ibge import import_municipalities
from app.ingest.runner import Counts

# source name -> import into the given database. Places use `runner.import_places`.
IMPORTERS: dict[str, Callable[[str], Counts]] = {"ibge": import_municipalities}


def main(argv: list[str]) -> int:
    if len(argv) != 1 or argv[0] not in IMPORTERS:
        names = ", ".join(IMPORTERS)
        print(f"usage: python -m app.ingest <source>\nsources: {names}", file=sys.stderr)
        return 2
    counts = IMPORTERS[argv[0]](settings.database_url)
    print(f"{argv[0]}: seen={counts.seen} inserted={counts.inserted} "
          f"updated={counts.updated} missing={counts.missing}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
