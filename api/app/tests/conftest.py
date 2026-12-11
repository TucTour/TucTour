"""Shared fixture: a fresh migrated Postgres (compose `db`; skipped if unreachable)."""

import json
import os
import subprocess
import sys
from collections.abc import Generator, Iterator

import psycopg
import pytest
from fastapi.routing import APIRoute
from psycopg import sql
from starlette.types import Receive, Scope, Send

from app.services import destinations
from app.tests import route_inventory

ADMIN_URL = os.environ.get("TEST_ADMIN_URL", "postgresql://tuctour:tuctour@localhost:5432/postgres")
TEST_DB = "tuctour_test"
DB_URL = ADMIN_URL.rsplit("/", 1)[0] + f"/{TEST_DB}"


@pytest.fixture(scope="session")
def db_url() -> Iterator[str]:
    try:
        admin = psycopg.connect(ADMIN_URL, autocommit=True, connect_timeout=2)
    except psycopg.OperationalError:
        pytest.skip("Postgres not reachable")
    with admin:
        admin.execute(
            sql.SQL("DROP DATABASE IF EXISTS {} WITH (FORCE)").format(sql.Identifier(TEST_DB))
        )
        admin.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(TEST_DB)))
    subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        check=True,
        env={**os.environ, "DATABASE_URL": DB_URL},
    )
    yield DB_URL


# Most tests need the catalogue, not Postgres: the table's initial load stands in for it, including
# for modules that read it while being collected. DATABASE_ROWS is for the table's own tests.
DATABASE_ROWS = destinations._rows
FILE_ROWS = json.loads(destinations.PATH.read_text("utf-8"))["destinations"]
destinations._rows = lambda: FILE_ROWS


@pytest.fixture(autouse=True)
def _fresh_catalogue() -> Iterator[None]:
    destinations.forget()
    yield
    destinations.forget()


reached: set[route_inventory.Route] = set()
_during_test: set[route_inventory.Route] = set()


@pytest.fixture(autouse=True)
def _record_routes(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    original = APIRoute.handle

    async def handle(self: APIRoute, scope: Scope, receive: Receive, send: Send) -> None:
        _during_test.add((scope["method"], self.path))
        await original(self, scope, receive, send)

    monkeypatch.setattr(APIRoute, "handle", handle)
    _during_test.clear()
    yield


@pytest.hookimpl(wrapper=True)
def pytest_runtest_makereport(
    item: pytest.Item, call: pytest.CallInfo[None]
) -> Generator[None, pytest.TestReport, pytest.TestReport]:
    report = yield
    if report.when == "call" and report.passed:
        reached.update(_during_test)
    return report


def pytest_sessionfinish(session: pytest.Session, exitstatus: int) -> None:
    if not route_inventory.enforced() or session.config.option.markexpr or exitstatus != 0:
        return  # a partial run (-m unit) or a run that already failed says nothing about coverage
    left = route_inventory.missing(reached)
    if left:
        writer = session.config.get_terminal_writer()
        writer.line("Routes without a passing test:", red=True)
        for method, path in left:
            writer.line(f"  {method} {path}")
        session.exitstatus = pytest.ExitCode.TESTS_FAILED
