"""LGPD operations.

poetry run python -m app.lgpd_cli purge                      # delete leads past retention (cron)
poetry run python -m app.lgpd_cli delete --whatsapp 8399... --executor ana@x  # delete one person
"""

import argparse

import psycopg

from app.core.config import settings
from app.schemas.lead import normalizar_whatsapp
from app.services.lgpd import excluir_por_whatsapp, purgar_expirados


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="lgpd")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("purge")
    delete = sub.add_parser("delete")
    delete.add_argument("--whatsapp", required=True)
    delete.add_argument(
        "--executor", required=True, help="who is running it (goes to the audit log)"
    )
    args = parser.parse_args(argv)

    with psycopg.connect(settings.database_url) as conn:
        if args.cmd == "purge":
            removed = purgar_expirados(conn, settings.lead_retention_days)
        else:
            removed = excluir_por_whatsapp(conn, normalizar_whatsapp(args.whatsapp), args.executor)
    print(f"{args.cmd}: {removed} lead(s) removed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
