"""`python -m app.ingest <source>`: import one source into the database in DATABASE_URL."""

import sys
from collections.abc import Callable

from app.core.config import settings
from app.ingest.runner import Importer, import_places

# Each source module registers here (#115 IBGE, #116 OpenStreetMap, ...).
IMPORTERS: dict[str, Callable[[], Importer]] = {}


def main(argv: list[str]) -> int:
    if len(argv) != 1 or argv[0] not in IMPORTERS:
        names = ", ".join(IMPORTERS) or "none yet"
        print(f"usage: python -m app.ingest <source>\nsources: {names}", file=sys.stderr)
        return 2
    counts = import_places(settings.database_url, IMPORTERS[argv[0]]())
    print(f"{argv[0]}: seen={counts.seen} inserted={counts.inserted} "
          f"updated={counts.updated} missing={counts.missing}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
