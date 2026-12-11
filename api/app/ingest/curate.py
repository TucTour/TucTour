"""Command line of app/services/curation.py: `python -m app.ingest.curate <command>`."""

import sys

from app.core.config import settings
from app.services.curation import check, compare, decide, hold, normalize, publish, review

__all__ = ["check", "compare", "decide", "hold", "main", "normalize", "publish", "review"]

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
